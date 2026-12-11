import { pool } from '../config/db.js';
import { getStageRule, REMARK_REQUIRED } from '../config/stageRules.js';
import { logActivity } from './activityLog.js';
import { normalizeChecks, withUnticked } from './verificationChecks.js';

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

async function loadDraftContent(conn, applicationId) {
    const [rows] = await conn.execute(
        'SELECT content FROM issued_documents WHERE application_id = ? AND generated_at IS NOT NULL',
        [applicationId]
    );

    if (!rows[0]) return null;

    return typeof rows[0].content === 'string' ? JSON.parse(rows[0].content) : rows[0].content;
}

// The officer's ticks, matched to the fields of the saved draft. null when none were sent.
async function readChecks(conn, applicationId, checks) {
    if (checks === undefined) return null;

    const content = await loadDraftContent(conn, applicationId);

    if (!content) return null;

    const result = normalizeChecks(checks, content);

    if (!result) throw new WorkflowError(400, 'Invalid checklist');

    return result;
}

async function assertApproveRequirement(conn, applicationId, requirement, ticks) {
    if (requirement === 'VERIFICATION_CHECKS') {
        if (!ticks || ticks.unticked.length) {
            throw new WorkflowError(409, 'Tick every field before approving');
        }

        return;
    }

    if (requirement === 'VERIFIED') {
        const [rows] = await conn.execute(
            'SELECT 1 FROM issued_documents WHERE application_id = ? AND generated_at IS NOT NULL AND verified_at IS NOT NULL',
            [applicationId]
        );

        if (!rows[0]) throw new WorkflowError(409, 'This document has not been verified');
    }
}

async function stampIssued(conn, applicationId, stamp, userId, remark) {
    if (stamp === 'VERIFIED') {
        await conn.execute(
            'UPDATE issued_documents SET verified_by = ?, verified_at = NOW(), verification_notes = ? WHERE application_id = ?',
            [userId, remark || null, applicationId]
        );
    } else if (stamp === 'SIGNED') {
        await conn.execute(
            'UPDATE issued_documents SET signed_by = ?, signed_at = NOW() WHERE application_id = ?',
            [userId, applicationId]
        );
    }
}

const OVERRIDE_LABEL = {
    APPROVE: 'Approved',
    REJECT: 'Rejected',
    SEND_BACK: 'Sent back',
    EDIT_REQUEST: 'Edit requested',
};

// asAdmin = Super Admin override: skips the role and scope check, works at any stage that is not
// final, may also REJECT anywhere, needs a remark for EVERY action and is logged as ADMIN_OVERRIDE.
// Only the admin route passes it, and it is double-checked against the user's role here.
export async function transition(applicationId, user, { type, remark, checks } = {}, { asAdmin = false } = {}) {
    // Cheap checks first, before taking a connection.
    if (asAdmin && user.role !== 'SUPER_ADMIN') {
        throw new WorkflowError(403, 'Only a super admin can override');
    }
    if (!ACTION_TYPES.includes(type)) {
        throw new WorkflowError(400, 'Invalid action type');
    }

    const cleanRemark = typeof remark === 'string' ? remark.trim() : '';
    if ((asAdmin || REMARK_REQUIRED.has(type)) && !cleanRemark) {
        throw new WorkflowError(400, asAdmin ? 'A remark is required for an override' : 'A remark is required for this action');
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
        let offered;
        if (asAdmin) {
            if (!rule) throw new WorkflowError(409, 'Application has no active stage');
            if (['REJECTED', 'COLLECTED'].includes(app.status)) {
                throw new WorkflowError(409, `Application is already ${app.status.toLowerCase()}`);
            }
            if (app.status === 'EDIT_REQUESTED') {
                // Waiting for the student. The admin can only end it.
                offered = ['REJECT'];
            } else if (app.status !== rule.requiredStatus) {
                throw new WorkflowError(409, `Application is ${app.status}, no action is possible right now`);
            } else {
                offered = [...new Set([...rule.actions, 'REJECT'])];
            }
        } else {
            if (!rule || !canActAt(user, rule, studentDepartmentId)) {
                throw new WorkflowError(403, 'You cannot act on this application at its current stage');
            }
            if (app.status !== rule.requiredStatus) {
                throw new WorkflowError(409, `Application is ${app.status}, no action is possible right now`);
            }
            offered = rule.actions;
        }
        if (!offered.includes(type)) {
            throw new WorkflowError(
                asAdmin && app.status === 'EDIT_REQUESTED' ? 409 : 400,
                asAdmin && app.status === 'EDIT_REQUESTED'
                    ? 'This application is waiting for the student to correct it. You can only reject it.'
                    : `${type} is not available at this stage`,
            );
        }

        // Verification ticks arrive with every action at a stage that sets collectsChecks.
        const savedChecks = rule.collectsChecks ? await readChecks(conn, applicationId, checks) : null;

        if (type === 'APPROVE' && !asAdmin && rule.approveRequires && rule.approveRequires !== 'ISSUED_DOCUMENT') {
            await assertApproveRequirement(conn, applicationId, rule.approveRequires, savedChecks);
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
        if (asAdmin) logType = 'ADMIN_OVERRIDE';

        await conn.execute(
            'UPDATE applications SET status = ?, current_stage = ? WHERE id = ?',
            [newStatus, toStage, applicationId]
        );

        if (savedChecks) {
            await conn.execute(
                'UPDATE issued_documents SET verification_checks = ? WHERE application_id = ?',
                [JSON.stringify(savedChecks.values), applicationId]
            );
        }

        if (type === 'APPROVE' && rule.approveStamp) {
            await stampIssued(conn, applicationId, rule.approveStamp, user.id, cleanRemark);
        }

        // A draft is valid for one pass through Generation only.
        if (
            (toStage === 'DOC_GENERATION' && fromStage !== toStage) ||
            (type === 'SEND_BACK' && fromStage === 'DOC_GENERATION')
        ) {
            await conn.execute(
                `UPDATE issued_documents
                 SET generated_at = NULL, verified_by = NULL, verified_at = NULL,
                     verification_notes = NULL, verification_checks = NULL, signed_by = NULL, signed_at = NULL
                 WHERE application_id = ?`,
                [applicationId]
            );
        }

        // Back into Verification (from Signing): the check starts again from scratch.
        if (toStage === 'DOC_VERIFICATION' && fromStage !== toStage) {
            await conn.execute(
                'UPDATE issued_documents SET verified_by = NULL, verified_at = NULL, verification_notes = NULL, verification_checks = NULL, signed_by = NULL, signed_at = NULL WHERE application_id = ?',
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
                    remark: `Payment confirmed manually by ${asAdmin ? 'Super Admin override' : 'Scrutiny'} (was ${pay[0].verification_status})`,
                });
            }
        }

        await logActivity(conn, {
            applicationId,
            actorId: user.id,
            type: logType,
            fromStage,
            toStage,
            remark: asAdmin
                ? `${OVERRIDE_LABEL[type]} (Super Admin override): ${cleanRemark}`
                : withUnticked(cleanRemark, type, savedChecks) || null,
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