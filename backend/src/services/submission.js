import { randomUUID } from 'node:crypto';
import { pool } from '../config/db.js';
import { calculateFee, DELIVERY_DAYS, MAX_COPIES } from '../config/fees.js';
import { logActivity } from './activityLog.js';
import { removeFiles } from '../middleware/upload.js';
import { getClearanceState } from './clearanceGate.js';

export class SubmissionError extends Error {
    constructor(message, httpStatus = 400) {
        super(message);
        this.httpStatus = httpStatus;
    }
}
const bad = (msg) => new SubmissionError(msg, 400);

const DOCUMENT_TYPES = ['TRANSCRIPT', 'CERTIFICATE', 'GRADE_SHEET'];
const SERVICE_TIERS = ['REGULAR', 'URGENT'];
const PAYMENT_METHODS = ['ONLINE_GATEWAY', 'MFS', 'SONALI_CHALLAN'];
export const ACTIVE_STATUSES = ['IN_PROGRESS', 'EDIT_REQUESTED', 'READY_FOR_COLLECTION'];

const PREFIX = { TRANSCRIPT: 'TR', CERTIFICATE: 'CE', GRADE_SHEET: 'GS' };
const TYPE_LABEL = { TRANSCRIPT: 'Transcript', CERTIFICATE: 'Certificate', GRADE_SHEET: 'Grade Sheet' };

// Multipart field name -> attachments.kind / label
const FIELD_KIND = {
    photo: 'PHOTO',
    signature: 'SIGNATURE',
    certificateScan: 'CERTIFICATE_SCAN',
    gradesheetScan: 'GRADESHEET_SCAN',
    nomineePhoto: 'NOMINEE_PHOTO',
    nomineeId: 'NOMINEE_ID',
    paymentReceipt: 'PAYMENT_RECEIPT',
};
const FIELD_LABEL = {
    photo: 'Photo',
    signature: 'Signature',
    certificateScan: 'Certificate scan copy',
    gradesheetScan: 'Gradesheet scan copy',
    nomineePhoto: 'Nominee photo',
    nomineeId: 'Nominee ID document',
    paymentReceipt: 'Payment receipt',
};
const REQUIRED_FIELDS = {
    GRADE_SHEET: ['photo', 'signature'],
    TRANSCRIPT: ['photo', 'signature', 'certificateScan', 'gradesheetScan'],
    CERTIFICATE: ['photo', 'signature'],   // PLACEHOLDER: real Certificate form not seen yet
};

// ---------- input parsing (no DB, throws 400) ----------

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const toArray = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const isTrue = (v) => v === true || v === 'true';
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function required(value, label, max) {
    if (!value) throw bad(`${label} is required`);
    if (value.length > max) throw bad(`${label} is too long`);
    return value;
}
function optional(value, label, max) {
    if (value.length > max) throw bad(`${label} is too long`);
    return value || null;
}

export function parseSubmission(body, { paymentOptional = false } = {}) {
    const documentType = str(body.documentType);
    if (!DOCUMENT_TYPES.includes(documentType)) throw bad('Invalid document type');
    const serviceTier = str(body.serviceTier);
    if (!SERVICE_TIERS.includes(serviceTier)) throw bad('Select a delivery type');

    let copies = 1;
    let semesterIds = [];
    if (documentType === 'GRADE_SHEET') {
        semesterIds = [...new Set(toArray(body.semesterIds).map(Number))];
        if (semesterIds.length === 0 || semesterIds.some((n) => !Number.isInteger(n) || n < 1)) {
            throw bad('Select at least one semester');
        }
    } else {
        copies = Number(body.copies);
        if (!Number.isInteger(copies) || copies < 1 || copies > MAX_COPIES) {
            throw bad(`Copies must be a whole number from 1 to ${MAX_COPIES}`);
        }
    }

    const email = required(str(body.email), 'Email', 150);
    if (!isEmail(email)) throw bad('Enter a valid email address');
    const contact = {
        email,
        phone: required(str(body.phone), 'Phone', 30),
        nationality: optional(str(body.nationality), 'Nationality', 60),
        presentAddress: optional(str(body.presentAddress), 'Present address', 255),
        permanentAddress: optional(str(body.permanentAddress), 'Permanent address', 255),
    };
    const additionalDetails = optional(str(body.additionalDetails), 'Additional details', 1000);

    const hasNominee = isTrue(body.hasNominee);
    let nominee = null;
    if (hasNominee) {
        const nomineeEmail = required(str(body.nomineeEmail), 'Nominee email', 150);
        if (!isEmail(nomineeEmail)) throw bad('Enter a valid nominee email address');
        nominee = {
            name: required(str(body.nomineeName), 'Nominee name', 150),
            phone: required(str(body.nomineePhone), 'Nominee phone', 30),
            email: nomineeEmail,
            // TODO: validate against the real list once we have the dropdown options
            idDocumentType: required(str(body.nomineeIdType), 'ID document type', 50),
        };
    }

    const method = str(body.paymentMethod);
    let payment = null;
    // On resubmit the payment part is optional: it is sent only when the student pays again.
    if (method || !paymentOptional) {
        if (!PAYMENT_METHODS.includes(method)) throw bad('Select a payment method');
        payment = {
            method,
            txnId: optional(str(body.txnId), 'Transaction ID', 80),
            challanBranch: null,
            challanScrollNo: null,
            challanDepositDate: null,
        };
        if (method === 'SONALI_CHALLAN') {
            payment.challanBranch = required(str(body.challanBranch), 'Challan branch', 120);
            payment.challanScrollNo = required(str(body.challanScrollNo), 'Challan scroll number', 60);
            const d = str(body.challanDepositDate);
            if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw bad('Enter the challan deposit date (YYYY-MM-DD)');
            payment.challanDepositDate = d;
        } else if (!payment.txnId) {
            throw bad('Transaction ID is required');
        }
    }

    const neededFields = [
        ...REQUIRED_FIELDS[documentType],
        ...(hasNominee ? ['nomineePhoto', 'nomineeId'] : []),
        ...(payment?.method === 'SONALI_CHALLAN' ? ['paymentReceipt'] : []),
    ];

    return {
        documentType, serviceTier, copies, semesterIds, contact, additionalDetails,
        nominee, payment, neededFields,
        // keep the "choose from previous submissions" ids with the parsed input
        previousIds: Object.fromEntries(
            Object.keys(FIELD_KIND).map((f) => [f, Number(body[`${f}From`]) || null])
        ),
    };
}

// ---------- payment stub (real gateway/MFS API comes later) ----------
// Demo hook: a txnId starting with FAIL or TIMEOUT forces that outcome.
function verifyPaymentStub({ method, txnId }) {
    if (method === 'SONALI_CHALLAN') return 'MANUAL_REVIEW';
    const t = (txnId ?? '').toUpperCase();
    if (t.startsWith('FAIL')) return 'MISMATCH';
    if (t.startsWith('TIMEOUT')) return 'TIMEOUT';
    return 'VERIFIED';
}

// Every application starts in the Scrutiny Front Queue. The officer checks the photo,
// signature, payment and any scanned documents before the Dept Head sees it.
const FIRST_STAGE = 'SCRUTINY_FRONT';

// ---------- attachments: new upload, or reuse one of the student's own earlier files ----------
async function resolveAttachments(conn, studentId, input, files, { onlyProvided = false } = {}) {
    const out = [];
    for (const field of input.neededFields) {
        const kind = FIELD_KIND[field];
        const uploaded = files[field]?.[0];
        if (uploaded) {
            out.push({
                field, kind, label: FIELD_LABEL[field],
                fileName: uploaded.originalname,
                storagePath: `uploads/${uploaded.filename}`,
                mimeType: uploaded.mimetype,
            });
            continue;
        }
        const fromId = input.previousIds[field];
        if (fromId) {
            // Ownership check: the old attachment must belong to THIS student and match the kind.
            const [rows] = await conn.execute(
                `SELECT att.file_name, att.storage_path, att.mime_type
         FROM attachments att
         JOIN applications a ON a.id = att.application_id
         WHERE att.id = ? AND att.kind = ? AND a.student_id = ?`,
                [fromId, kind, studentId]
            );
            if (!rows[0]) throw bad(`Previous submission for ${FIELD_LABEL[field]} not found`);
            out.push({
                field, kind, label: FIELD_LABEL[field],
                fileName: rows[0].file_name,
                storagePath: rows[0].storage_path,
                mimeType: rows[0].mime_type,
            });
            continue;
        }
        if (!onlyProvided) throw bad(`${FIELD_LABEL[field]} is required`);
    }
    return out;
}

// ---------- main ----------
export async function submitApplication(user, body, files) {
    const uploaded = Object.values(files).flat();
    let conn;
    try {
        const input = parseSubmission(body);
        const { documentType, serviceTier, copies, semesterIds } = input;

        conn = await pool.getConnection();
        await conn.beginTransaction();

        // Serialize this student's submissions so two simultaneous clicks
        // can't both pass the duplicate checks below.
        const [students] = await conn.execute(
            'SELECT user_id FROM students WHERE user_id = ? FOR UPDATE', [user.id]);
        if (!students[0]) throw new SubmissionError('Student record not found', 403);

        if (documentType === 'GRADE_SHEET') {
            // IN (?) with an array needs query(), not execute()
            const [owned] = await conn.query(
                'SELECT semester_id FROM student_semesters WHERE student_id = ? AND semester_id IN (?)',
                [user.id, semesterIds]);
            if (owned.length !== semesterIds.length) {
                throw bad('One or more selected semesters are not valid for your record');
            }
            const [dups] = await conn.query(
                `SELECT sem.name
         FROM application_semesters s
         JOIN applications a ON a.id = s.application_id
         JOIN semesters sem ON sem.id = s.semester_id
         WHERE a.student_id = ? AND a.status <> 'REJECTED' AND s.semester_id IN (?)`,
                [user.id, semesterIds]);
            if (dups.length) {
                const names = dups.map((d) => d.name).join(', ');
                throw new SubmissionError(
                    `You already have a Grade Sheet application for: ${names}. Only one application is allowed per semester.`, 409);
            }
        } else {
            const [active] = await conn.query(
                `SELECT application_no FROM applications
         WHERE student_id = ? AND document_type = ? AND status IN (?) LIMIT 1`,
                [user.id, documentType, ACTIVE_STATUSES]);
            if (active[0]) {
                throw new SubmissionError(
                    `You already have an active ${TYPE_LABEL[documentType]} application (${active[0].application_no}). Wait until it is completed or rejected before applying again.`, 409);
            }
        }

        if (documentType === 'CERTIFICATE') {
            const { state, clearanceNo } = await getClearanceState(conn, user.id);
            if (state !== 'CLEARED') {
                const MESSAGES = {
                    NONE: 'You need an approved clearance before applying for a Certificate. Start your clearance first.',
                    IN_PROGRESS: `Your clearance (${clearanceNo}) is still in progress.`,
                    EDIT_REQUESTED: `Your clearance (${clearanceNo}) needs corrections from you.`,
                    REJECTED: `Your last clearance (${clearanceNo}) was rejected. Start a new clearance to continue.`,
                };
                throw new SubmissionError(MESSAGES[state], 403);
            }
        }

        const attachments = await resolveAttachments(conn, user.id, input, files);

        const fee = calculateFee({ documentType, serviceTier, copies, semesterCount: semesterIds.length });
        const paymentStatus = verifyPaymentStub(input.payment);
        const stage = FIRST_STAGE;

        let expectedDate = null;
        const deliveryDays = DELIVERY_DAYS[documentType]?.[serviceTier];
        if (deliveryDays) {
            const [[row]] = await conn.query('SELECT DATE_ADD(CURDATE(), INTERVAL ? DAY) AS d', [deliveryDays]);
            expectedDate = row.d;
        }

        const formData = {
            contact: input.contact,
            additionalDetails: input.additionalDetails,
            nominee: input.nominee,
        };

        const [appResult] = await conn.execute(
            `INSERT INTO applications
         (application_no, student_id, document_type, service_tier, copies,
          current_stage, form_data, expected_delivery_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [`TMP-${randomUUID().slice(0, 12)}`, user.id, documentType, serviceTier, copies,
                stage, JSON.stringify(formData), expectedDate]);
        const applicationId = appResult.insertId;
        const applicationNo =
            `${PREFIX[documentType]}-${new Date().getFullYear()}-${String(applicationId).padStart(6, '0')}`;
        await conn.execute('UPDATE applications SET application_no = ? WHERE id = ?',
            [applicationNo, applicationId]);

        if (semesterIds.length) {
            await conn.query('INSERT INTO application_semesters (application_id, semester_id) VALUES ?',
                [semesterIds.map((id) => [applicationId, id])]);
        }

        for (const a of attachments) {
            await conn.execute(
                `INSERT INTO attachments (application_id, label, kind, file_name, storage_path, mime_type)
         VALUES (?, ?, ?, ?, ?, ?)`,
                [applicationId, a.label, a.kind, a.fileName, a.storagePath, a.mimeType]);
        }

        const p = input.payment;
        await conn.execute(
            `INSERT INTO payments
         (application_id, method, amount, txn_id, verification_status, verified_at,
          gateway_response, challan_branch, challan_scroll_no, challan_deposit_date)
       VALUES (?, ?, ?, ?, ?, IF(? = 'VERIFIED', NOW(), NULL), ?, ?, ?, ?)`,
            [applicationId, p.method, fee.amount, p.txnId, paymentStatus, paymentStatus,
                p.method === 'SONALI_CHALLAN' ? null : JSON.stringify({ simulated: true, status: paymentStatus }),
                p.challanBranch, p.challanScrollNo, p.challanDepositDate]);

        await logActivity(conn, { applicationId, actorId: user.id, type: 'SUBMIT', toStage: stage });
        if (paymentStatus === 'VERIFIED') {
            await logActivity(conn, { applicationId, actorId: user.id, type: 'PAYMENT_VERIFIED' });
        } else if (paymentStatus === 'MISMATCH' || paymentStatus === 'TIMEOUT') {
            await logActivity(conn, {
                applicationId, actorId: user.id, type: 'PAYMENT_FAILED',
                remark: `Payment check returned ${paymentStatus}`,
            });
        }

        await conn.commit();

        // Uploaded files that ended up unused (e.g. nominee files with the toggle off) are orphans.
        const used = new Set(attachments.map((a) => a.storagePath));
        await removeFiles(uploaded.filter((f) => !used.has(`uploads/${f.filename}`)));

        return {
            id: applicationId,
            applicationNo,
            status: 'IN_PROGRESS',
            currentStage: stage,
            amount: fee.amount,
            paymentStatus,
            expectedDeliveryDate: expectedDate,
        };
    } catch (err) {
        if (conn) await conn.rollback().catch(() => { });
        await removeFiles(uploaded);   // only newly uploaded files; reused ones are not in this list
        throw err;
    } finally {
        conn?.release();
    }
}
// ---------- resubmit after an edit request (FR-1.7) ----------
export async function resubmitApplication(user, id, body, files) {
    const uploaded = Object.values(files).flat();
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.beginTransaction();

        // Locks the row, so a staff action on the same application waits for us (and the reverse).
        const [apps] = await conn.execute(
            `SELECT id, student_id, document_type, service_tier, copies, status, current_stage
       FROM applications WHERE id = ? FOR UPDATE`, [id]);
        const app = apps[0];
        if (!app || app.student_id !== user.id) throw new SubmissionError('Application not found', 404);
        if (app.status !== 'EDIT_REQUESTED') {
            throw new SubmissionError('This application has no pending correction request.', 409);
        }

        const [sems] = await conn.execute(
            'SELECT semester_id FROM application_semesters WHERE application_id = ?', [id]);
        const semesterIds = sems.map((s) => s.semester_id);

        // The fee-defining fields come from the stored application, never from the request.
        const input = parseSubmission({
            ...body,
            documentType: app.document_type,
            serviceTier: app.service_tier,
            copies: String(app.copies),
            semesterIds: semesterIds.map(String),
        }, { paymentOptional: true });

        const attachments = await resolveAttachments(conn, user.id, input, files, { onlyProvided: true });
        if (input.payment?.method === 'SONALI_CHALLAN'
            && !attachments.some((a) => a.kind === 'PAYMENT_RECEIPT')) {
            throw bad('Payment receipt is required');
        }

        // A new file replaces the old one of the same kind. The old file stays on disk
        // because "previous submissions" may still point at it.
        for (const a of attachments) {
            await conn.execute('DELETE FROM attachments WHERE application_id = ? AND kind = ?', [id, a.kind]);
            await conn.execute(
                `INSERT INTO attachments (application_id, label, kind, file_name, storage_path, mime_type)
         VALUES (?, ?, ?, ?, ?, ?)`,
                [id, a.label, a.kind, a.fileName, a.storagePath, a.mimeType]);
        }
        if (!input.nominee) {
            await conn.execute(
                `DELETE FROM attachments WHERE application_id = ? AND kind IN ('NOMINEE_PHOTO','NOMINEE_ID')`, [id]);
        }

        // Every required file must exist after the changes.
        const [have] = await conn.execute('SELECT kind FROM attachments WHERE application_id = ?', [id]);
        const haveKinds = new Set(have.map((r) => r.kind));
        const missing = input.neededFields.find(
            (f) => f !== 'paymentReceipt' && !haveKinds.has(FIELD_KIND[f]));
        if (missing) throw bad(`${FIELD_LABEL[missing]} is required`);

        let paymentStatus = null;
        if (input.payment) {
            const p = input.payment;
            const fee = calculateFee({
                documentType: app.document_type, serviceTier: app.service_tier,
                copies: app.copies, semesterCount: semesterIds.length,
            });
            paymentStatus = verifyPaymentStub(p);
            await conn.execute(
                `INSERT INTO payments
           (application_id, method, amount, txn_id, verification_status, verified_at,
            gateway_response, challan_branch, challan_scroll_no, challan_deposit_date)
         VALUES (?, ?, ?, ?, ?, IF(? = 'VERIFIED', NOW(), NULL), ?, ?, ?, ?)`,
                [id, p.method, fee.amount, p.txnId, paymentStatus, paymentStatus,
                    p.method === 'SONALI_CHALLAN' ? null : JSON.stringify({ simulated: true, status: paymentStatus }),
                    p.challanBranch, p.challanScrollNo, p.challanDepositDate]);
        }

        const formData = {
            contact: input.contact,
            additionalDetails: input.additionalDetails,
            nominee: input.nominee,
        };
        // Same stage as before (locked decision, Option A): only the status changes.
        await conn.execute(
            `UPDATE applications SET form_data = ?, status = 'IN_PROGRESS' WHERE id = ?`,
            [JSON.stringify(formData), id]);

        await logActivity(conn, {
            applicationId: id, actorId: user.id, type: 'RESUBMIT',
            fromStage: app.current_stage, toStage: app.current_stage,
            remark: str(body.remark) || null,
        });
        if (paymentStatus === 'VERIFIED') {
            await logActivity(conn, { applicationId: id, actorId: user.id, type: 'PAYMENT_VERIFIED' });
        } else if (paymentStatus === 'MISMATCH' || paymentStatus === 'TIMEOUT') {
            await logActivity(conn, {
                applicationId: id, actorId: user.id, type: 'PAYMENT_FAILED',
                remark: `Payment check returned ${paymentStatus}`,
            });
        }

        await conn.commit();

        const used = new Set(attachments.map((a) => a.storagePath));
        await removeFiles(uploaded.filter((f) => !used.has(`uploads/${f.filename}`)));

        return { id, status: 'IN_PROGRESS', currentStage: app.current_stage, paymentStatus };
    } catch (err) {
        if (conn) await conn.rollback().catch(() => { });
        await removeFiles(uploaded);
        throw err;
    } finally {
        conn?.release();
    }
}