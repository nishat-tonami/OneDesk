// The Verification checklist: one tick per field of the generated draft.
// Pure functions, no database access. workflow.js saves and enforces the ticks.

const STUDENT_FIELDS = [
    ['name', 'Name'],
    ['fatherName', "Father's name"],
    ['motherName', "Mother's name"],
    ['registrationNo', 'Registration no'],
    ['sessionYear', 'Session'],
    ['degree', 'Degree'],
    ['departmentName', 'Department'],
];

const CERTIFICATE_FIELDS = [
    ['examinationName', 'Examination'],
    ['examinationYear', 'Examination year'],
    ['completedCredits', 'Completed credits'],
    ['cgpa', 'CGPA'],
];

const show = (v) => (v === null || v === undefined || v === '' ? '—' : String(v));

// Sections of { title, items: [{ key, label, value }] }, built from the draft snapshot.
// A course row is one tick (code, credits and grade together).
export function buildChecklist(content) {
    const sections = [];
    const student = content?.student ?? {};

    sections.push({
        title: 'Student',
        items: STUDENT_FIELDS.map(([field, label]) => ({
            key: `student:${field}`,
            label,
            value: show(student[field]),
        })),
    });

    if (content?.certificate) {
        sections.push({
            title: 'Certificate',
            items: CERTIFICATE_FIELDS.map(([field, label]) => ({
                key: `certificate:${field}`,
                label,
                value: field === 'cgpa'
                    ? Number(content.certificate.cgpa).toFixed(2)
                    : show(content.certificate[field]),
            })),
        });
    }

    (content?.semesters ?? []).forEach((sem, i) => {
        sections.push({
            title: sem.name,
            items: [
                {
                    key: `sem:${i}:gpa`,
                    label: 'GPA',
                    value: sem.gpa == null ? '—' : Number(sem.gpa).toFixed(2),
                },
                ...sem.courses.map((c, j) => ({
                    key: `sem:${i}:course:${j}`,
                    label: `${c.courseCode} · ${c.courseTitle}`,
                    value: `${c.credits} cr · ${c.grade} · ${Number(c.gradePoint).toFixed(2)}`,
                })),
            ],
        });
    });

    return sections;
}

// raw = { key: true | false } from the client. Only keys of the real checklist are kept,
// and only an explicit true counts as ticked. Returns null when raw is not an object.
export function normalizeChecks(raw, content) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

    const values = {};
    const unticked = [];

    for (const section of buildChecklist(content)) {
        for (const item of section.items) {
            if (raw[item.key] === true) values[item.key] = true;
            else {
                if (raw[item.key] === false) values[item.key] = false;
                unticked.push(`${section.title}: ${item.label}`);
            }
        }
    }

    return { values, unticked };
}

// Send Back, Edit Request and Reject keep a note of what was not ticked in the log.
export function withUnticked(remark, type, ticks) {
    if (type === 'APPROVE' || !ticks || ticks.unticked.length === 0) return remark;

    const shown = ticks.unticked.slice(0, 8).join('; ');
    const more = ticks.unticked.length > 8 ? ` and ${ticks.unticked.length - 8} more` : '';

    return `${remark ? `${remark}\n\n` : ''}Not ticked: ${shown}${more}`;
}

// Adds the checklist and the saved ticks to the generated draft sent to staff.
export function withChecklist(doc) {
    if (!doc) return null;

    const { verificationChecks, ...rest } = doc;
    const stored = typeof verificationChecks === 'string'
        ? JSON.parse(verificationChecks)
        : verificationChecks;

    return {
        ...rest,
        checklist: buildChecklist(doc.content),
        checks: stored ?? {},
    };
}
