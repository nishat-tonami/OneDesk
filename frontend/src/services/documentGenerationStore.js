import { getGeneratedDocuments } from './mockGeneratedDocuments.js'
import { applySuperAdminOverride } from './superAdminOverrides.js'

const STORAGE_KEY = 'onedesk_demo_document_generation'

const SEED_REQUESTS = [
    {
        id: 'OD-2026-0210',
        studentName: 'Nusrat Jahan Rahman',
        studentId: '2022831056',
        department: 'Software Engineering',
        program: 'B.Sc. in Software Engineering',
        document: 'Transcript',
        deliveryType: 'Express',
        submitted: '16 Aug 2026',
        email: 'nusrat.rahman@student.edu',
        phone: '+880 1XXX-XXXXXX',
        session: '2022–2023',
        graduation: '2026',
        remarks: 'Final transcript requested for official academic use.',
        genStatus: 'Pending',
        genRemarks: '',
    },
    {
        id: 'OD-2026-0209',
        studentName: 'Fahim Ahmed Rifat',
        studentId: '2022831042',
        department: 'Computer Science',
        program: 'B.Sc. in Computer Science',
        document: 'Certificate',
        deliveryType: 'Normal',
        submitted: '15 Aug 2026',
        email: 'fahim.rifat@student.edu',
        phone: '+880 1XXX-XXXXXX',
        session: '2022–2023',
        graduation: '2026',
        remarks: 'Graduation certificate generation request.',
        genStatus: 'Pending',
        genRemarks: '',
    },
    {
        id: 'OD-2026-0208',
        studentName: 'Sarah Mahzabin Ivy',
        studentId: '2022831093',
        department: 'Software Engineering',
        program: 'B.Sc. in Software Engineering',
        document: 'Grade Sheet',
        deliveryType: 'Express',
        submitted: '15 Aug 2026',
        email: 'sarah.ivy@student.edu',
        phone: '+880 1XXX-XXXXXX',
        session: '2022–2023',
        graduation: '2026',
        remarks: 'Official grade sheet requested.',
        genStatus: 'Pending',
        genRemarks: '',
    },
    {
        id: 'OD-2026-0207',
        studentName: 'Tanvir Islam Shuvo',
        studentId: '2022831031',
        department: 'Computer Science',
        program: 'B.Sc. in Computer Science',
        document: 'Transcript',
        deliveryType: 'Normal',
        submitted: '14 Aug 2026',
        email: 'tanvir.shuvo@student.edu',
        phone: '+880 1XXX-XXXXXX',
        session: '2022–2023',
        graduation: '2026',
        remarks: 'Transcript generated and ready for verification.',
        // Already generated in mockGeneratedDocuments -> assumed it was Accepted first.
        genStatus: 'Completed',
        genRemarks: '',
    },
    {
        id: 'OD-2026-0206',
        studentName: 'Sadia Afrin Mim',
        studentId: '2022831012',
        department: 'Software Engineering',
        program: 'B.Sc. in Software Engineering',
        document: 'Certificate',
        deliveryType: 'Express',
        submitted: '13 Aug 2026',
        email: 'sadia.mim@student.edu',
        phone: '+880 1XXX-XXXXXX',
        session: '2022–2023',
        graduation: '2026',
        remarks: 'Certificate generated and ready for verification.',
        genStatus: 'Completed',
        genRemarks: '',
    },
]

const ACTION_TO_STATUS = {
    accept: 'Completed',
    reject: 'Rejected',
    sendBack: 'Sent Back',
    editRequest: 'Edit Requested',
}

function loadOverrides() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        return raw ? JSON.parse(raw) : {}
    } catch {
        return {}
    }
}

function saveOverrides(overrides) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
}

function mergeRequest(seed, overrides) {
    const override = overrides[seed.id]
    return override ? { ...seed, ...override } : seed
}

export function getDocumentGenerationRequests() {
    const overrides = loadOverrides()
    const generatedDocuments = getGeneratedDocuments()

    return SEED_REQUESTS.map((seed) => {
        const request = mergeRequest(seed, overrides)
        const generated = generatedDocuments.find((doc) => doc.requestId === request.id)

        return applySuperAdminOverride({
            ...request,
            isGenerated: Boolean(generated),
            generatedDocumentId: generated?.id || null,
        })
    })
}

export function getDocumentGenerationRequestById(requestId) {
    return getDocumentGenerationRequests().find((request) => request.id === requestId) || null
}

export function updateDocumentGenerationRequest(requestId, action, note) {
    const status = ACTION_TO_STATUS[action]
    if (!status) return

    const overrides = loadOverrides()
    overrides[requestId] = {
        ...overrides[requestId],
        genStatus: status,
        genRemarks: note || '',
    }
    saveOverrides(overrides)
}