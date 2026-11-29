import { pool } from '../config/db.js';
import { OFFICER_QUEUE_STATUSES, HEAD_QUEUE_STATUSES } from '../config/clearanceRules.js';
import { ClearanceError } from './clearance.js';

const money = (v) => (v == null ? null : Number(v));
const iso = (v) => (v == null ? null : v instanceof Date ? v.toISOString() : String(v).replace(' ', 'T'));

// ---------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------
const TASK_COLUMNS = `t.id, t.clearance_application_id, t.office, t.status, t.finding, t.due_amount,
       t.due_reason, t.officer_remark, t.head_remark, t.officer_acted_at, t.head_acted_at`;

function taskView(t) {
    return {
        id: t.id,
        office: t.office,
        status: t.status,
        finding: t.finding,
        dueAmount: money(t.due_amount),
        dueReason: t.due_reason,
        officerRemark: t.officer_remark,
        headRemark: t.head_remark,
        officerActedAt: iso(t.officer_acted_at),
        headActedAt: iso(t.head_acted_at),
    };
}

// GET /clearance/mine: all of the student's clearance applications, newest first.
export async function listMine(user) {
    const [apps] = await pool.execute(
        `SELECT id, clearance_no, status, submitted_at, updated_at
           FROM clearance_applications WHERE student_id = ? ORDER BY id DESC`,
        [user.id]
    );
    if (apps.length === 0) return [];
    const [tasks] = await pool.query(
        `SELECT ${TASK_COLUMNS} FROM clearance_tasks t
          WHERE t.clearance_application_id IN (?) ORDER BY t.id`,
        [apps.map((a) => a.id)]
    );
    return apps.map((a) => {
        const mine = tasks.filter((t) => t.clearance_application_id === a.id);
        return {
            id: a.id,
            clearanceNo: a.clearance_no,
            status: a.status,
            submittedAt: iso(a.submitted_at),
            updatedAt: iso(a.updated_at),
            // No DEPARTMENT task yet means the department phase is still locked.
            departmentUnlocked: mine.some((t) => t.office === 'DEPARTMENT'),
            tasks: mine.map(taskView),
        };
    });
}

// GET /clearance/:id: details, tasks and timeline.
// Student: only their own. Office staff: only applications that include their office.
// Department staff: only their department's students, once the department phase is unlocked.
// Anyone else sees "not found".
export async function getClearance(clearanceId, user) {
    const [apps] = await pool.execute(
        `SELECT ca.id, ca.clearance_no, ca.status, ca.submitted_at, ca.updated_at, ca.student_id,
                u.login_id, u.name, s.is_residential, s.department_id, d.code AS department_code
           FROM clearance_applications ca
           JOIN users u ON u.id = ca.student_id
           JOIN students s ON s.user_id = ca.student_id
           JOIN departments d ON d.id = s.department_id
          WHERE ca.id = ?`,
        [clearanceId]
    );
    const a = apps[0];
    if (!a) throw new ClearanceError(404, 'Clearance application not found');

    const [tasks] = await pool.execute(
        `SELECT ${TASK_COLUMNS} FROM clearance_tasks t WHERE t.clearance_application_id = ? ORDER BY t.id`,
        [a.id]
    );

    const hasDeptTask = tasks.some((t) => t.office === 'DEPARTMENT');
    let fullDetail = false; // student and super admin see every task's remarks and dues
    let visibleOffice = null; // staff see their own task in full
    let allowed = false;
    if (user.role === 'STUDENT') {
        allowed = a.student_id === user.id;
        fullDetail = allowed;
    } else if (user.role === 'SUPER_ADMIN') {
        allowed = true;
        fullDetail = true;
    } else if (user.role === 'CLEARANCE_OFFICER' || user.role === 'CLEARANCE_HEAD') {
        allowed = tasks.some((t) => t.office === user.clearance_office);
        visibleOffice = user.clearance_office;
    } else if (user.role === 'DEPT_CLEARANCE_OFFICER' || user.role === 'DEPT_HEAD') {
        allowed = hasDeptTask && user.department_id === a.department_id;
        visibleOffice = 'DEPARTMENT';
    }
    if (!allowed) throw new ClearanceError(404, 'Clearance application not found');

    const [logs] = await pool.execute(
        `SELECT l.id, l.type, l.remark, l.created_at, l.clearance_task_id, t.office,
                u.name AS actor_name
           FROM activity_logs l
           JOIN users u ON u.id = l.actor_id
           LEFT JOIN clearance_tasks t ON t.id = l.clearance_task_id
          WHERE l.clearance_application_id = ?
          ORDER BY l.created_at, l.id`,
        [a.id]
    );

    return {
        id: a.id,
        clearanceNo: a.clearance_no,
        status: a.status,
        submittedAt: iso(a.submitted_at),
        updatedAt: iso(a.updated_at),
        departmentUnlocked: hasDeptTask,
        student: {
            loginId: a.login_id,
            name: a.name,
            departmentCode: a.department_code,
            isResidential: Boolean(a.is_residential),
        },
        tasks: tasks.map((t) =>
            fullDetail || t.office === visibleOffice
                ? taskView(t)
                : { id: t.id, office: t.office, status: t.status } // other offices: status only
        ),
        timeline: logs
            .filter((l) => fullDetail || !l.office || l.office === visibleOffice)
            .map((l) => ({
                id: l.id,
                type: l.type,
                office: l.office,
                // The system logs automatic events under the student's id; show them as "System".
                actorName: l.type === 'STAGE_CHANGED' ? 'System' : l.actor_name,
                remark: l.remark,
                createdAt: iso(l.created_at),
            })),
    };
}

// GET /clearance/queue: the logged-in staff member's work, scoped from req.user.
//   view = pending (default): tasks waiting for them
//   view = history: tasks they have already acted on
// Office staff: tasks of their clearance_office.
// Department staff: DEPARTMENT tasks of students in their department.
export async function listQueue(user, view = 'pending') {
    const isOfficer = user.role === 'CLEARANCE_OFFICER' || user.role === 'DEPT_CLEARANCE_OFFICER';
    const isDepartment = user.role === 'DEPT_CLEARANCE_OFFICER' || user.role === 'DEPT_HEAD';
    const queueStatuses = isOfficer ? OFFICER_QUEUE_STATUSES : HEAD_QUEUE_STATUSES;

    const where = [];
    const params = [];
    if (isDepartment) {
        where.push("t.office = 'DEPARTMENT'", 's.department_id = ?');
        params.push(user.department_id);
    } else {
        where.push('t.office = ?');
        params.push(user.clearance_office);
    }

    if (view === 'history') {
        where.push(isOfficer ? 't.officer_id = ?' : 't.head_id = ?', 't.status NOT IN (?)');
        params.push(user.id, queueStatuses);
    } else {
        where.push('t.status IN (?)', "ca.status IN ('IN_PROGRESS', 'EDIT_REQUESTED')");
        params.push(queueStatuses);
    }

    const [rows] = await pool.query(
        `SELECT ${TASK_COLUMNS}, ca.clearance_no, ca.status AS clearance_status, ca.submitted_at,
                u.login_id, u.name AS student_name, s.is_residential, d.code AS department_code
           FROM clearance_tasks t
           JOIN clearance_applications ca ON ca.id = t.clearance_application_id
           JOIN users u ON u.id = ca.student_id
           JOIN students s ON s.user_id = ca.student_id
           JOIN departments d ON d.id = s.department_id
          WHERE ${where.join(' AND ')}
          ORDER BY ca.submitted_at, t.id`,
        params
    );

    return rows.map((r) => ({
        ...taskView(r),
        clearanceId: r.clearance_application_id,
        clearanceNo: r.clearance_no,
        clearanceStatus: r.clearance_status,
        submittedAt: iso(r.submitted_at),
        student: {
            loginId: r.login_id,
            name: r.student_name,
            departmentCode: r.department_code,
            isResidential: Boolean(r.is_residential),
        },
    }));
}
