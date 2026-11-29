import { randomUUID } from 'node:crypto';
import { pool } from '../config/db.js';
import {
    phase1OfficesFor,
    TASK_ROLES,
    OFFICER_QUEUE_STATUSES,
    HEAD_QUEUE_STATUSES,
    OFFICER_ACTIONS,
    HEAD_ACTIONS,
    REMARK_REQUIRED,
} from '../config/clearanceRules.js';
import { logActivity } from './activityLog.js';

// Writes: submit, act on a task, resubmit, and the helper other modules call.
// Reads (lists, details, queue) are in clearanceQueries.js.
export class ClearanceError extends Error {
    constructor(httpStatus, message) {
        super(message);
        this.httpStatus = httpStatus;
    }
}

const ACTION_TYPES = ['APPROVE', 'REJECT', 'SEND_BACK', 'EDIT_REQUEST'];


function cleanRemark(remark) {
    const text = typeof remark === 'string' ? remark.trim() : '';
    if (text.length > 1000) throw new ClearanceError(400, 'Remark is too long (max 1000 characters)');
    return text;
}

// ---------------------------------------------------------------------
// Used by the document flow: "Certificate requires an approved clearance".
// Pass a transaction connection as `db` to read inside a transaction.
// ---------------------------------------------------------------------
export async function hasClearedClearance(studentId, db = pool) {
    const [rows] = await db.execute(
        `SELECT id FROM clearance_applications
          WHERE student_id = ? AND status = 'CLEARED' LIMIT 1`,
        [studentId]
    );
    return rows.length > 0;
}

// ---------------------------------------------------------------------
// POST /clearance: the student applies. One active clearance per student.
// Creates the application and the Phase 1 tasks (6, or 5 if non-residential).
// ---------------------------------------------------------------------
export async function submitClearance(user) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Lock the student's row so two simultaneous submits cannot both pass the check below.
        const [stuRows] = await conn.execute(
            'SELECT user_id, is_residential FROM students WHERE user_id = ? FOR UPDATE',
            [user.id]
        );
        const student = stuRows[0];
        if (!student) throw new ClearanceError(403, 'Only students can apply for clearance');

        const [existing] = await conn.execute(
            `SELECT id, status FROM clearance_applications
              WHERE student_id = ? AND status IN ('IN_PROGRESS', 'EDIT_REQUESTED', 'CLEARED')
              LIMIT 1`,
            [user.id]
        );
        if (existing[0]) {
            throw new ClearanceError(
                409,
                existing[0].status === 'CLEARED'
                    ? 'Your clearance is already approved'
                    : 'You already have an active clearance application'
            );
        }

        // clearance_no is NOT NULL UNIQUE, so insert a temporary value, then set the real one from the id.
        const [ins] = await conn.execute(
            'INSERT INTO clearance_applications (clearance_no, student_id) VALUES (?, ?)',
            [`TMP-${randomUUID().slice(0, 12)}`, user.id]
        );
        const clearanceId = ins.insertId;
        const clearanceNo = `CL-${new Date().getFullYear()}-${String(clearanceId).padStart(4, '0')}`;
        await conn.execute('UPDATE clearance_applications SET clearance_no = ? WHERE id = ?', [
            clearanceNo,
            clearanceId,
        ]);

        const offices = phase1OfficesFor(Boolean(student.is_residential));
        for (const office of offices) {
            await conn.execute(
                'INSERT INTO clearance_tasks (clearance_application_id, office) VALUES (?, ?)',
                [clearanceId, office]
            );
        }

        await logActivity(conn, {
            clearanceApplicationId: clearanceId,
            actorId: user.id,
            type: 'SUBMIT',
        });

        await conn.commit();
        return {
            id: clearanceId,
            clearanceNo,
            status: 'IN_PROGRESS',
            tasks: offices.map((office) => ({ office, status: 'PENDING' })),
        };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

// ---------------------------------------------------------------------
// POST /clearance/tasks/:id/actions
//   Officer (PENDING or SENT_BACK): APPROVE + finding (NO_DUE | DUE with amount and reason)
//       -> task HEAD_PENDING, logged as FINDING_RECORDED
//   Head (HEAD_PENDING): APPROVE (only if NO_DUE) | SEND_BACK | REJECT | EDIT_REQUEST
// When the last central office is CLEARED, the DEPARTMENT task is created in the
// same transaction. When the department head approves, the application is CLEARED.
// ---------------------------------------------------------------------
function parseFinding(body) {
    const { finding } = body;
    if (finding !== 'NO_DUE' && finding !== 'DUE') {
        throw new ClearanceError(400, 'finding must be NO_DUE or DUE');
    }
    if (finding === 'NO_DUE') return { finding, dueAmount: null, dueReason: null };

    const rawAmount = body.dueAmount;
    const amount = Number(rawAmount);
    if (rawAmount === undefined || rawAmount === null || rawAmount === '' ||
        !Number.isFinite(amount) || amount <= 0 || amount > 99999999.99) {
        throw new ClearanceError(400, 'A DUE finding needs a dueAmount greater than 0');
    }
    const reason = typeof body.dueReason === 'string' ? body.dueReason.trim() : '';
    if (!reason) throw new ClearanceError(400, 'A DUE finding needs a dueReason');
    if (reason.length > 1000) throw new ClearanceError(400, 'dueReason is too long (max 1000 characters)');
    return { finding, dueAmount: Math.round(amount * 100) / 100, dueReason: reason };
}

export async function actOnTask(taskId, user, body = {}) {
    // Cheap checks first, before taking a connection.
    const { type } = body;
    if (!ACTION_TYPES.includes(type)) throw new ClearanceError(400, 'Invalid action type');
    const remark = cleanRemark(body.remark);
    if (REMARK_REQUIRED.has(type) && !remark) {
        throw new ClearanceError(400, 'A remark is required for this action');
    }

    // Find which clearance application this task belongs to. This read runs on its own
    // connection, before the transaction. Inside a transaction MySQL's first plain SELECT fixes
    // a snapshot of the data, and later plain reads would not see rows committed by another
    // staff member in the meantime. Every read that decides something below is a locking read.
    const [peek] = await pool.execute(
        'SELECT clearance_application_id FROM clearance_tasks WHERE id = ?',
        [taskId]
    );
    if (!peek[0]) throw new ClearanceError(404, 'Task not found');

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // 1. Lock the APPLICATION row first. All actions on the same clearance now run one
        //    at a time. This matters for Phase 2: if two heads approve the last two offices
        //    at the same moment, each must see the other's result, otherwise neither would
        //    create the DEPARTMENT task. Always lock application, then task (same order = no deadlock).
        const [appRows] = await conn.execute(
            'SELECT id, student_id, status FROM clearance_applications WHERE id = ? FOR UPDATE',
            [peek[0].clearance_application_id]
        );
        const app = appRows[0];

        // 2. Lock and re-read the task.
        const [taskRows] = await conn.execute(
            'SELECT * FROM clearance_tasks WHERE id = ? FOR UPDATE',
            [taskId]
        );
        const task = taskRows[0];

        const [stuRows] = await conn.execute(
            'SELECT department_id FROM students WHERE user_id = ?',
            [app.student_id]
        );
        const studentDepartmentId = stuRows[0]?.department_id;

        // 3. Role and scope. The office / department comes from the logged-in user, never the request.
        const isDepartmentTask = task.office === 'DEPARTMENT';
        const roles = isDepartmentTask ? TASK_ROLES.department : TASK_ROLES.central;
        const inScope = isDepartmentTask
            ? user.department_id === studentDepartmentId
            : user.clearance_office === task.office;
        let level = null;
        if (inScope && user.role === roles.officer) level = 'OFFICER';
        if (inScope && user.role === roles.head) level = 'HEAD';
        if (!level) throw new ClearanceError(403, 'You cannot act on this clearance task');

        // 4. State checks.
        if (app.status === 'REJECTED' || app.status === 'CLEARED') {
            throw new ClearanceError(409, `This clearance application is ${app.status}`);
        }
        const workStatuses = level === 'OFFICER' ? OFFICER_QUEUE_STATUSES : HEAD_QUEUE_STATUSES;
        if (!workStatuses.includes(task.status)) {
            throw new ClearanceError(409, `Task is ${task.status}, no action is possible right now`);
        }
        const allowed = level === 'OFFICER' ? OFFICER_ACTIONS : HEAD_ACTIONS;
        if (!allowed.includes(type)) {
            throw new ClearanceError(400, `${type} is not available at this step`);
        }

        let newTaskStatus;
        let appStatus = app.status;
        let phase2Unlocked = false;

        if (level === 'OFFICER') {
            // Record the finding and hand the task to the head. Reset any earlier head decision.
            const f = parseFinding(body);
            await conn.execute(
                `UPDATE clearance_tasks
                    SET status = 'HEAD_PENDING', finding = ?, due_amount = ?, due_reason = ?,
                        officer_id = ?, officer_remark = ?, officer_acted_at = NOW(),
                        head_id = NULL, head_remark = NULL, head_acted_at = NULL
                  WHERE id = ?`,
                [f.finding, f.dueAmount, f.dueReason, user.id, remark || null, taskId]
            );
            newTaskStatus = 'HEAD_PENDING';

            const detail = f.finding === 'DUE' ? `DUE (${f.dueAmount}): ${f.dueReason}` : 'NO_DUE';
            await logActivity(conn, {
                clearanceApplicationId: app.id,
                clearanceTaskId: taskId,
                actorId: user.id,
                type: 'FINDING_RECORDED',
                remark: remark ? `${detail} | ${remark}` : detail,
            });
        } else {
            // Head decisions.
            if (type === 'APPROVE') {
                if (task.finding !== 'NO_DUE') {
                    throw new ClearanceError(
                        409,
                        'A task with a DUE finding cannot be approved. Send it back, return it to the student, or reject it.'
                    );
                }
                newTaskStatus = 'CLEARED';
            } else if (type === 'SEND_BACK') {
                newTaskStatus = 'SENT_BACK'; // back to the officer
            } else if (type === 'REJECT') {
                newTaskStatus = 'REJECTED';
                appStatus = 'REJECTED';
            } else {
                newTaskStatus = 'EDIT_REQUESTED'; // returned to the student; only this task resets on resubmit
                appStatus = 'EDIT_REQUESTED';
            }

            await conn.execute(
                `UPDATE clearance_tasks
                    SET status = ?, head_id = ?, head_remark = ?, head_acted_at = NOW()
                  WHERE id = ?`,
                [newTaskStatus, user.id, remark || null, taskId]
            );
            await logActivity(conn, {
                clearanceApplicationId: app.id,
                clearanceTaskId: taskId,
                actorId: user.id,
                type,
                remark: remark || null,
            });

            if (type === 'APPROVE' && !isDepartmentTask) {
                // Phase 2 unlock: every central office CLEARED -> create the DEPARTMENT task.
                // FOR UPDATE makes this a locking read, so it sees the latest committed statuses
                // (a plain SELECT could miss another head's approval committed a moment ago).
                const [central] = await conn.execute(
                    `SELECT status FROM clearance_tasks
                      WHERE clearance_application_id = ? AND office <> 'DEPARTMENT' FOR UPDATE`,
                    [app.id]
                );
                if (central.every((t) => t.status === 'CLEARED')) {
                    const [dept] = await conn.execute(
                        `INSERT INTO clearance_tasks (clearance_application_id, office) VALUES (?, 'DEPARTMENT')`,
                        [app.id]
                    );
                    phase2Unlocked = true;
                    // System event: the student is the actor (same convention as the document flow).
                    await logActivity(conn, {
                        clearanceApplicationId: app.id,
                        clearanceTaskId: dept.insertId,
                        actorId: app.student_id,
                        type: 'STAGE_CHANGED',
                        remark: 'All central offices cleared. Department review unlocked.',
                    });
                }
            }
            if (type === 'APPROVE' && isDepartmentTask) {
                appStatus = 'CLEARED'; // the Department Head's approval is the final sign-off
            }
            if (appStatus !== app.status) {
                await conn.execute('UPDATE clearance_applications SET status = ? WHERE id = ?', [appStatus, app.id]);
            }
        }

        await conn.commit();
        return {
            taskId,
            clearanceId: app.id,
            office: task.office,
            taskStatus: newTaskStatus,
            clearanceStatus: appStatus,
            phase2Unlocked,
        };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

// ---------------------------------------------------------------------
// PATCH /clearance/:id: the student resubmits after an edit request.
// Only the returned task(s) reset to PENDING; everything else stays as it is.
// ---------------------------------------------------------------------
export async function resubmitClearance(clearanceId, user, body = {}) {
    const remark = cleanRemark(body.remark);
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [appRows] = await conn.execute(
            'SELECT id, student_id, status FROM clearance_applications WHERE id = ? FOR UPDATE',
            [clearanceId]
        );
        const app = appRows[0];
        // Someone else's application looks the same as a missing one.
        if (!app || app.student_id !== user.id) {
            throw new ClearanceError(404, 'Clearance application not found');
        }
        if (app.status !== 'EDIT_REQUESTED') {
            throw new ClearanceError(409, 'This clearance application has no pending edit request');
        }

        await conn.execute(
            `UPDATE clearance_tasks
                SET status = 'PENDING', finding = NULL, due_amount = NULL, due_reason = NULL,
                    officer_id = NULL, officer_remark = NULL, officer_acted_at = NULL,
                    head_id = NULL, head_remark = NULL, head_acted_at = NULL
              WHERE clearance_application_id = ? AND status = 'EDIT_REQUESTED'`,
            [app.id]
        );
        await conn.execute("UPDATE clearance_applications SET status = 'IN_PROGRESS' WHERE id = ?", [app.id]);

        await logActivity(conn, {
            clearanceApplicationId: app.id,
            actorId: user.id,
            type: 'RESUBMIT',
            remark: remark || null,
        });

        await conn.commit();
        return { id: app.id, status: 'IN_PROGRESS' };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}
