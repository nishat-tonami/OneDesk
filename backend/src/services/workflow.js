import { pool } from '../config/db.js';
import { getStageRule, REMARK_REQUIRED } from '../config/stageRules.js';
import { logActivity } from './activityLog.js';

export class WorkflowError extends Error {
    constructor(httpStatus, message) {
        super(message);
        this.httpStatus = httpStatus;
    }
}

const ACTION_TYPES = ['APPROVE', 'REJECT', 'SEND_BACK', 'EDIT_REQUEST'];

// The ONLY place that decides "may this user act here?".
// Super admin later = one extra condition at the top of this function.
function canActAt(user, rule, studentDepartmentId) {
    if (user.role !== rule.role) return false;
    if (rule.scope === 'DEPARTMENT' && user.department_id !== studentDepartmentId) return false;
    return true;
}

export async function transition(applicationId, user, { type, remark } = {}) {
    // Cheap checks first, before taking a connection.
    if (!ACTION_TYPES.includes(type)) {
        throw new WorkflowError(400, 'Invalid action type');
    }

    const cleanRemark = typeof remark === 'string' ? remark.trim() : '';

    if (REMARK_REQUIRED.has(type) && !cleanRemark) {
        throw new WorkflowError(400, 'A remark is required for this action');
    }

    if (cleanRemark.length > 1000) {
        throw new WorkflowError(400, 'Remark is too long (max 1000 characters)');
    }

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        // Lock the row. A second officer clicking at the same moment waits here,
        // then re-reads the NEW stage and fails the checks below.
        const [rows] = await conn.execute(
            `SELECT id, student_id, status, current_stage
             FROM applications WHERE id = ? FOR UPDATE`,
            [applicationId]
        );

        const app = rows[0];

        if (!app) throw new WorkflowError(404, 'Application not found');

        const [stuRows] = await conn.execute(
            'SELECT department_id FROM students WHERE user_id = ?',
            [app.student_id]
        );

        const studentDepartmentId = stuRows[0]?.department_id;

        const rule = getStageRule(app.current_stage);

        if (!rule || !canActAt(user, rule, studentDepartmentId)) {
            throw new WorkflowError(403, 'You cannot act on this application at its current stage');
        }

        if (app.status !== rule.requiredStatus) {
            throw new WorkflowError(409, `Application is ${app.status}, no action is possible right now`);
        }

        if (!rule.actions.includes(type)) {
            throw new WorkflowError(400, `${type} is not available at this stage`);
        }

        if (type === 'APPROVE' && rule.approveRequires === 'ISSUED_DOCUMENT') {
            const [docs] = await conn.execute(
                'SELECT 1 FROM issued_documents WHERE application_id = ? AND generated_at IS NOT NULL',
                [applicationId]
            );

            if (!docs[0]) {
                throw new WorkflowError(409, 'Generate the document before approving');
            }
        }

        // Work out the result from the rules table.
        const fromStage = app.current_stage;
        let toStage = fromStage;
        let newStatus = app.status;
        let logType = type;

        if (type === 'APPROVE') {
            toStage = rule.approveTo ?? fromStage;
            newStatus = rule.approveStatus ?? app.status;
            logType = rule.approveLog ?? 'APPROVE';
        } else if (type === 'REJECT') {
            newStatus = 'REJECTED';
        } else if (type === 'EDIT_REQUEST') {
            newStatus = 'EDIT_REQUESTED'; // stage stays: resubmit resumes here
        } else if (type === 'SEND_BACK') {
            toStage = rule.sendBackTo; // server decides, never the client
        }

        await conn.execute(
            'UPDATE applications SET status = ?, current_stage = ? WHERE id = ?',
            [newStatus, toStage, applicationId]
        );

        // A draft is valid for one pass through Generation only.
        if (
            (toStage === 'DOC_GENERATION' && fromStage !== toStage) ||
            (type === 'SEND_BACK' && fromStage === 'DOC_GENERATION')
        ) {
            await conn.execute(
                `UPDATE issued_documents
                 SET generated_at = NULL, verified_by = NULL, verified_at = NULL,
                     verification_notes = NULL, signed_by = NULL, signed_at = NULL
                 WHERE application_id = ?`,
                [applicationId]
            );
        }

        // Approving at the Front Queue means the officer accepted the payment.
        // Record it, so the student no longer sees Timeout / Mismatch / Manual Review.
        if (type === 'APPROVE' && fromStage === 'SCRUTINY_FRONT') {
            const [pay] = await conn.execute(
                `SELECT id, verification_status FROM payments
                 WHERE application_id = ? ORDER BY id DESC LIMIT 1`,
                [applicationId]
            );

            if (pay[0] && pay[0].verification_status !== 'VERIFIED') {
                await conn.execute(
                    `UPDATE payments
                     SET verification_status = 'VERIFIED', verified_at = NOW()
                     WHERE id = ?`,
                    [pay[0].id]
                );

                await logActivity(conn, {
                    applicationId,
                    actorId: user.id,
                    type: 'PAYMENT_VERIFIED',
                    remark: `Payment confirmed manually by Scrutiny (was ${pay[0].verification_status})`,
                });
            }
        }

        await logActivity(conn, {
            applicationId,
            actorId: user.id,
            type: logType,
            fromStage,
            toStage,
            remark: cleanRemark || null,
        });

        await conn.commit();

        return { id: applicationId, status: newStatus, currentStage: toStage };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}