// Rules for the clearance workflow. The service reads this file; it does not hard-code offices, roles or queue statuses.

// Phase 1: the six central offices, in display order. They work in parallel.
export const PHASE1_OFFICES = [
    'LIBRARY',
    'PROVOST_HALL',
    'STUDENT_WELFARE',
    'TREASURER',
    'MEDICAL',
    'PROCTOR',
];

// Offices that only apply to some students. The Provost office is skipped for non-residential students (5 tasks instead of 6).
const RESIDENTIAL_ONLY = new Set(['PROVOST_HALL']);

export function phase1OfficesFor(isResidential) {
    return PHASE1_OFFICES.filter((office) => isResidential || !RESIDENTIAL_ONLY.has(office));
}

// Who works a task, and how their scope is checked (always from req.user, never the body):
//   central office task -> user.clearance_office must equal task.office
//   DEPARTMENT task     -> user.department_id must equal the student's department
export const TASK_ROLES = {
    central: { officer: 'CLEARANCE_OFFICER', head: 'CLEARANCE_HEAD' },
    department: { officer: 'DEPT_CLEARANCE_OFFICER', head: 'DEPT_HEAD' },
};

// Task statuses each level works on (the staff queues).
export const OFFICER_QUEUE_STATUSES = ['PENDING', 'SENT_BACK'];
export const HEAD_QUEUE_STATUSES = ['HEAD_PENDING'];

// Actions each level may take. The officer's only action is APPROVE with a
// finding (NO_DUE or DUE), which forwards the task to the head.
export const OFFICER_ACTIONS = ['APPROVE'];
export const HEAD_ACTIONS = ['APPROVE', 'REJECT', 'SEND_BACK', 'EDIT_REQUEST'];

// A remark is mandatory for these actions.
export const REMARK_REQUIRED = new Set(['REJECT', 'SEND_BACK', 'EDIT_REQUEST']);

// Clearance application statuses that count as "active" (one per student).
export const ACTIVE_CLEARANCE_STATUSES = ['IN_PROGRESS', 'EDIT_REQUESTED'];