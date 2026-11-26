import {
    applicationVerificationDemoRequests,
    deptHeadDemoRequests,
    documentProcessingStages,
    mockStudent,
} from '../data/mockData.js'
import {
    createRequestActivityEntry,
    getCurrentStaffActor,
} from './requestActivity.js'
import { applySuperAdminOverride } from './superAdminOverrides.js'
import { buildReturnInfo, isActionRequiredFor } from './returnInfo.js'

const STUDENT_REQUESTS_KEY = 'onedesk_demo_requests'
const DEPT_HEAD_ACTIONS_KEY = 'onedesk_dept_head_request_actions'
const DEPT_HEAD_OFFICE = 'Department of Software Engineering'
const DEPT_HEAD_STAGE = 'Department Review'
const DEPARTMENT_CODE = 'SWE'

const DOC_TYPES_HANDLED = ['Transcript', 'Certificate', 'Grade Sheet']

function readArray(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || '[]')
        return Array.isArray(value) ? value : []
    } catch {
        return []
    }
}

function readObject(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || '{}')
        return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
    } catch {
        return {}
    }
}

function deptHeadActor() {
    return getCurrentStaffActor({
        officerName: 'Department Head - SWE',
        officerId: 'DH-SWE-01',
        designation: 'Department Head',
    })
}

function normalizeStudentRequest(request) {
    const data = request.applicationData || {}

    return {
        ...request,
        studentName: data.name || mockStudent.name,
        studentId: request.studentId || data.registrationNumber || mockStudent.id,
        departmentCode: data.departmentCode || mockStudent.departmentCode,
        verificationStatus: request.verificationStatus || 'Pending',
        deptHeadStatus: request.deptHeadStatus || 'Pending',
        submittedAtISO: request.submittedAtISO || new Date().toISOString(),
    }
}

function applyOverride(request, overrides) {
    return overrides[request.id] ? { ...request, ...overrides[request.id] } : request
}

function sortNewestFirst(a, b) {
    const aTime = Date.parse(a.submittedAtISO || a.submittedAt || '') || 0
    const bTime = Date.parse(b.submittedAtISO || b.submittedAt || '') || 0
    return bTime - aTime
}

// Pending queue: AVO-approved, same department, not yet acted on by Dept Head.
export function getDeptHeadRequests(documentType) {
    const overrides = readObject(DEPT_HEAD_ACTIONS_KEY)

    const combined = [
        ...readArray(STUDENT_REQUESTS_KEY),
        ...applicationVerificationDemoRequests,
        ...deptHeadDemoRequests,
    ]
        .filter((request) => DOC_TYPES_HANDLED.includes(request.documentType))
        .map(normalizeStudentRequest)
        .map((request) => applyOverride(request, overrides))
        .map(applySuperAdminOverride)

    const deduped = Array.from(new Map(combined.map((request) => [request.id, request])).values())

    return deduped
        .filter((request) => request.verificationStatus === 'Approved')
        .filter((request) => request.deptHeadStatus === 'Pending')
        .filter((request) => request.departmentCode === DEPARTMENT_CODE)
        .filter((request) => !documentType || request.documentType === documentType)
        .sort(sortNewestFirst)
}

// Action Required queue: items Controller sent back to Dept Head.
export function getDeptHeadActionRequiredRequests(documentType) {
    const overrides = readObject(DEPT_HEAD_ACTIONS_KEY)

    const combined = [
        ...readArray(STUDENT_REQUESTS_KEY),
        ...applicationVerificationDemoRequests,
    ]
        .filter((request) => DOC_TYPES_HANDLED.includes(request.documentType))
        .map(normalizeStudentRequest)
        .map((request) => applyOverride(request, overrides))
        .map(applySuperAdminOverride)

    const deduped = Array.from(new Map(combined.map((request) => [request.id, request])).values())

    return deduped
        .filter((request) => request.departmentCode === DEPARTMENT_CODE)
        .filter((request) => isActionRequiredFor(request, 'dept-head'))
        .filter((request) => !documentType || request.documentType === documentType)
        .sort(sortNewestFirst)
}

export function getDeptHeadRequestById(requestId) {
    const overrides = readObject(DEPT_HEAD_ACTIONS_KEY)

    const combined = [
        ...readArray(STUDENT_REQUESTS_KEY),
        ...applicationVerificationDemoRequests,
        ...deptHeadDemoRequests,
    ]
        .filter((request) => DOC_TYPES_HANDLED.includes(request.documentType))
        .map(normalizeStudentRequest)
        .map((request) => applyOverride(request, overrides))
        .map(applySuperAdminOverride)

    const deduped = Array.from(new Map(combined.map((request) => [request.id, request])).values())

    return (
        deduped.find(
            (request) => request.id === requestId && request.departmentCode === DEPARTMENT_CODE,
        ) || null
    )
}

function buildForwardedStages() {
    return documentProcessingStages.map((stage) => ({
        ...stage,
        status:
            ['submitted', 'application-verification', 'department-review'].includes(stage.key)
                ? 'completed'
                : stage.key === 'application-scrutiny'
                    ? 'current'
                    : 'pending',
    }))
}

function actionPatch(action, note) {
    const actionDate = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })

    if (action === 'approve') {
        return {
            deptHeadStatus: 'Approved',
            status: 'In Progress',
            currentStage: 'Application Scrutiny',
            currentRole: 'Application Scrutiny Officer',
            deptHeadActionAt: actionDate,
            deptHeadRemarks: note || 'Departmental dues verified and endorsed for the Controller of Examinations Office.',
            returnInfo: null,
            stages: buildForwardedStages(),
        }
    }

    if (action === 'reject') {
        return {
            deptHeadStatus: 'Rejected',
            status: 'Rejected',
            currentStage: 'Rejected',
            currentRole: 'Department Head',
            deptHeadActionAt: actionDate,
            deptHeadRemarks: note || 'Application rejected at Department Review.',
            returnInfo: null,
        }
    }

    if (action === 'sendBack') {
        return {
            deptHeadStatus: 'Pending',
            verificationStatus: 'Pending',
            status: 'In Progress',
            currentStage: 'Application Verification',
            currentRole: 'Application Verification Officer',
            deptHeadActionAt: actionDate,
            deptHeadRemarks: note || 'Sent back to Application Verification for a basic detail mismatch.',
            returnInfo: buildReturnInfo({
                type: 'sendBack',
                fromStage: 'dept-head',
                toStage: 'intake',
                reason: note || 'Sent back to Application Verification for a basic detail mismatch.',
            }),
        }
    }

    return {
        deptHeadStatus: 'Correction Requested',
        status: 'Action Required',
        currentStage: 'Student Correction Required',
        currentRole: 'Student',
        deptHeadActionAt: actionDate,
        deptHeadRemarks: note || 'Departmental fee receipt is missing or illegible.',
        returnInfo: buildReturnInfo({
            type: 'correctionRequested',
            fromStage: 'dept-head',
            toStage: 'student',
            reason: note || 'Departmental fee receipt is missing or illegible.',
        }),
    }
}

function deptHeadActionActivity(request, action, note, patch) {
    const actor = deptHeadActor()

    const actionMap = {
        approve: { action: 'Approved', toOffice: 'Controller of Examinations Office' },
        reject: { action: 'Rejected', toOffice: 'Application Closed' },
        sendBack: { action: 'Sent Back', toOffice: 'Application Verification Officer' },
        requestCorrection: { action: 'Correction Requested', toOffice: 'Student' },
    }

    const config = actionMap[action] || actionMap.requestCorrection

    return createRequestActivityEntry({
        requestId: request.id,
        stage: DEPT_HEAD_STAGE,
        office: DEPT_HEAD_OFFICE,
        action: config.action,
        ...actor,
        fromOffice: DEPT_HEAD_OFFICE,
        toOffice: config.toOffice,
        remarks: note || patch.deptHeadRemarks,
        timestamp: new Date().toISOString(),
    })
}

export function updateDeptHeadRequest(requestId, action, note = '') {
    const currentRequest = getDeptHeadRequestById(requestId)
    if (!currentRequest) return null

    const patch = actionPatch(action, note)
    const activityEntry = deptHeadActionActivity(currentRequest, action, note, patch)
    const activityLog = [...(currentRequest.activityLog || []), activityEntry]
    const finalPatch = { ...patch, activityLog }

    const overrides = readObject(DEPT_HEAD_ACTIONS_KEY)
    overrides[requestId] = { ...(overrides[requestId] || {}), ...finalPatch }
    localStorage.setItem(DEPT_HEAD_ACTIONS_KEY, JSON.stringify(overrides))

    const localRequests = readArray(STUDENT_REQUESTS_KEY)
    const targetIndex = localRequests.findIndex((request) => request.id === requestId)

    if (targetIndex !== -1) {
        localRequests[targetIndex] = { ...localRequests[targetIndex], ...finalPatch }
        localStorage.setItem(STUDENT_REQUESTS_KEY, JSON.stringify(localRequests))
    }

    return getDeptHeadRequestById(requestId)
}

export function getDeptHeadDashboardStats() {
    const pending = DOC_TYPES_HANDLED.flatMap((type) => getDeptHeadRequests(type))
    const actionRequired = DOC_TYPES_HANDLED.flatMap((type) => getDeptHeadActionRequiredRequests(type))

    return {
        pendingReview: pending.length,
        actionRequired: actionRequired.length,
    }
}