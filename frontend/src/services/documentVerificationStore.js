import { getGeneratedDocuments } from './mockGeneratedDocuments.js'
import { applySuperAdminOverride } from './superAdminOverrides.js'

const STORAGE_KEY = 'onedesk_demo_document_verification'

const VERIFICATION_ACTION_TO_STATUS = {
    approve: 'Completed',
    reject: 'Rejected',
    sendBack: 'Sent Back',
    requestCorrection: 'Edit Requested',
}

const SIGNING_ACTION_TO_STATUS = {
    signApprove: 'Signed',
    sendBack: 'Sent Back',
    reject: 'Rejected',
}

const DELIVERY_ACTION_TO_STATUS = {
    markCollected: 'Collected',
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

// Mock "official record" fields for the side-by-side comparison view.
// Assumption: there's no real student-records source to pull from, so both
// sides are seeded identically by default — the officer is visually
// confirming the generated PDF matches, not hunting a pre-planted mismatch.
// Swap buildComparison() out once a real records source exists.
function buildComparison(doc) {
    const official = {
        name: doc.studentName,
        studentId: doc.studentId,
        documentType: doc.document,
        session: '2022–2023',
    }

    return { official, generated: { ...official } }
}

export function getDocumentVerificationRequests() {
    const overrides = loadOverrides()

    return getGeneratedDocuments().map((doc) => {
        const override = overrides[doc.requestId] || {}

        return applySuperAdminOverride({
            id: doc.requestId,
            generatedDocumentId: doc.id,
            studentName: doc.studentName,
            studentId: doc.studentId,
            document: doc.document,
            documentType: doc.document,
            deliveryType: doc.mode,
            generatedAt: doc.generatedAt,
            generatedBy: doc.generatedBy,

            verifyStatus: override.verifyStatus || 'Pending',
            verifyRemarks: override.verifyRemarks || '',

            signingStatus: override.signingStatus || 'Pending',
            signingRemarks: override.signingRemarks || '',
            signedAt: override.signedAt || '',
            signedBy: override.signedBy || '',

            readyForCollectionAt: override.readyForCollectionAt || '',

            deliveryStatus: override.deliveryStatus || '',
            collectedAt: override.collectedAt || '',
            collectedBy: override.collectedBy || '',
            collectionRemarks: override.collectionRemarks || '',

            comparison: buildComparison(doc),
        })
    })
}

export function getDocumentVerificationRequestById(requestId) {
    return (
        getDocumentVerificationRequests().find(
            (request) => request.id === requestId,
        ) || null
    )
}

export function updateDocumentVerificationRequest(
    requestId,
    action,
    note,
) {
    const status = VERIFICATION_ACTION_TO_STATUS[action]

    if (!status) return

    const overrides = loadOverrides()

    const existing = overrides[requestId] || {}

    overrides[requestId] = {
        ...existing,
        verifyStatus: status,
        verifyRemarks: note || '',
    }

    saveOverrides(overrides)
}

export function updateDocumentSigningRequest(
    requestId,
    action,
    note = '',
) {
    const status = SIGNING_ACTION_TO_STATUS[action]

    if (!status) return

    const overrides = loadOverrides()
    const existing = overrides[requestId] || {}

    const now = new Date().toISOString()

    overrides[requestId] = {
        ...existing,

        signingStatus: status,
        signingRemarks: note,

        ...(action === 'signApprove'
            ? {
                signedAt: now,
                signedBy: 'Document Signing Officer',
                readyForCollectionAt: now,
            }
            : {}),
    }

    saveOverrides(overrides)
}

export function updateDocumentDeliveryRequest(
    requestId,
    action,
    note = '',
) {
    const status = DELIVERY_ACTION_TO_STATUS[action]

    if (!status) return

    const overrides = loadOverrides()
    const existing = overrides[requestId] || {}

    const now = new Date().toISOString()

    overrides[requestId] = {
        ...existing,

        deliveryStatus: status,
        collectionRemarks: note,

        ...(action === 'markCollected'
            ? {
                collectedAt: now,
                collectedBy: 'Delivery & Collection Officer',
            }
            : {}),
    }

    saveOverrides(overrides)
}