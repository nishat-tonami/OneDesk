import { clearanceAuthorities, mockStudent } from '../data/mockData.js'
import { getCurrentStaffUser } from './mockAuth.js'
import { createRequestActivityEntry } from './requestActivity.js'
import { getMockRequests } from './mockRequestStore.js'
import { applySuperAdminOverride } from './superAdminOverrides.js'
import {
  DEPARTMENT_CLEARANCE_OFFICE,
  PARALLEL_CLEARANCE_OFFICES,
  getClearanceOfficeByKey,
  getClearanceOfficeByRole,
} from './clearanceConfig.js'

const STUDENT_REQUESTS_KEY = 'onedesk_demo_requests'
const CLEARANCE_OVERRIDES_KEY = 'onedesk_clearance_actions'

const KEY_ALIASES = {
  'student-affairs': 'student-union',
  'proctor-hall': 'hall-provost',
}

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

function normalizeUnitStatus(value, fallback = 'pending') {
  const status = String(value || '').trim().toLowerCase()
  if (status === 'cleared' || status === 'approved' || status === 'no due') return 'no-due'
  if (status === 'returned') return 'edit-requested'
  if (['pending', 'locked', 'no-due', 'due', 'edit-requested'].includes(status)) return status
  return fallback
}

function clearanceDefinitions() {
  const byKey = new Map(clearanceAuthorities.map((item) => [item.key, item]))
  return [...PARALLEL_CLEARANCE_OFFICES, DEPARTMENT_CLEARANCE_OFFICE].map((office) => ({
    ...byKey.get(office.key),
    ...office,
    phase: office.key === 'department' ? 'final' : 'parallel',
  }))
}

function normalizeUnits(request) {
  const rawUnits = Array.isArray(request.clearanceUnits) ? request.clearanceUnits : []
  const migrated = rawUnits.map((unit) => ({
    ...unit,
    key: KEY_ALIASES[unit.key] || unit.key,
  }))
  const byKey = new Map(migrated.map((unit) => [unit.key, unit]))

  let units = clearanceDefinitions().map((definition) => {
    const existing = byKey.get(definition.key)
    const fallback = definition.phase === 'final' ? 'locked' : 'pending'
    return {
      ...definition,
      ...existing,
      key: definition.key,
      name: definition.name,
      role: definition.designation || definition.role,
      phase: definition.phase,
      status: normalizeUnitStatus(existing?.status, fallback),
      updatedAt: existing?.updatedAt || '',
      officerName: existing?.officerName || '',
      officerId: existing?.officerId || '',
      remarks: existing?.remarks || '',
      dueReason: existing?.dueReason || '',
    }
  })

  const parallelComplete = units
    .filter((unit) => unit.phase === 'parallel')
    .every((unit) => unit.status === 'no-due')

  units = units.map((unit) => {
    if (unit.phase !== 'final') return unit
    if (unit.status === 'no-due' || unit.status === 'due' || unit.status === 'edit-requested') return unit
    return { ...unit, status: parallelComplete ? 'pending' : 'locked' }
  })

  return units
}

function workflowState(units) {
  const parallel = units.filter((unit) => unit.phase === 'parallel')
  const department = units.find((unit) => unit.phase === 'final')
  const parallelNoDue = parallel.filter((unit) => unit.status === 'no-due').length
  const parallelComplete = parallel.length > 0 && parallelNoDue === parallel.length
  const fullyCleared = parallelComplete && department?.status === 'no-due'
  const hasDue = units.some((unit) => unit.status === 'due')
  const hasEditRequest = units.some((unit) => unit.status === 'edit-requested')

  return {
    parallelNoDue,
    parallelTotal: parallel.length,
    parallelComplete,
    fullyCleared,
    hasDue,
    hasEditRequest,
    department,
  }
}

function buildStages(state) {
  return [
    {
      key: 'submitted',
      name: 'Submitted',
      role: 'Student',
      status: 'completed',
    },
    {
      key: 'parallel-clearance',
      name: 'Parallel Clearance Review',
      role: 'Six University Clearance Offices',
      status: state.parallelComplete ? 'completed' : 'current',
    },
    {
      key: 'department-clearance',
      name: 'Department Final Clearance',
      role: 'Department Head',
      status: state.fullyCleared ? 'completed' : state.parallelComplete ? 'current' : 'pending',
    },
    {
      key: 'clearance-completed',
      name: 'Clearance Completed',
      role: 'University Clearance System',
      status: state.fullyCleared ? 'completed' : 'pending',
    },
  ]
}

function initialActivity(request) {
  return createRequestActivityEntry({
    requestId: request.id,
    stage: 'Clearance Submission',
    office: 'OneDesk Clearance Workflow',
    action: 'Application Submitted',
    designation: 'Student Submission',
    fromOffice: 'Student',
    toOffice: 'Six Parallel Clearance Offices',
    remarks: 'Clearance application submitted and made available to the six initial clearance offices.',
    timestamp: request.submittedAtISO || request.submittedAt || new Date().toISOString(),
  })
}

function normalizeClearanceRequest(request) {
  const units = normalizeUnits(request)
  const state = workflowState(units)
  const data = request.applicationData || {}
  const existingActivities = Array.isArray(request.activityLog) ? request.activityLog : []

  let status = request.status || 'In Progress'
  const superAdminRejected = request.superAdminClearanceStatus === 'Rejected'
  if (superAdminRejected) status = 'Rejected'
  else if (state.fullyCleared) status = 'Cleared'
  else if (state.hasEditRequest) status = 'Action Required'
  else if (state.hasDue) status = 'Due Exists'
  else status = 'In Progress'

  return {
    ...request,
    studentId: request.studentId || data.registrationNumber || mockStudent.id,
    studentName: data.name || request.studentName || mockStudent.name,
    departmentCode: data.departmentCode || request.departmentCode || mockStudent.departmentCode,
    department: data.department || request.department || mockStudent.department,
    school: data.school || request.school || mockStudent.school,
    email: data.email || request.email || mockStudent.email,
    phone: data.phone || request.phone || mockStudent.phone,
    permanentAddress: data.permanentAddress || request.permanentAddress || mockStudent.permanentAddress,
    clearanceUnits: units,
    status,
    currentStage: superAdminRejected
      ? 'Rejected'
      : state.fullyCleared
        ? 'Clearance Completed'
        : state.parallelComplete
          ? 'Department Final Clearance'
          : 'Parallel Clearance Review',
    stages: buildStages(state),
    activityLog: existingActivities.length ? existingActivities : [initialActivity(request)],
    clearanceProgress: state,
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

export function getClearanceRequests() {
  const overrides = readObject(CLEARANCE_OVERRIDES_KEY)
  const currentStaff = getCurrentStaffUser()

  let requests = getMockRequests()
    .filter((request) => request.documentType === 'Clearance')
    .map((request) => applyOverride(request, overrides))
    .map(applySuperAdminOverride)
    .map(normalizeClearanceRequest)
    .sort(sortNewestFirst)

  if (currentStaff?.role === 'clearance-department') {
    // Department Heads are the final stage. Their shared account must only see
    // applications after all six initial clearance offices have recorded No Due.
    requests = requests.filter((request) => request.clearanceProgress?.parallelComplete)
  }

  return requests
}

export function getClearanceRequestById(requestId) {
  return getClearanceRequests().find((request) => request.id === requestId) || null
}

export function getMyClearanceOffice() {
  const staff = getCurrentStaffUser()
  if (!staff) return null

  const definition = getClearanceOfficeByRole(staff.role)
  if (!definition) return null

  return {
    ...definition,
    office: staff.office || definition.office,
    designation: staff.designation || definition.designation,
  }
}

export function canCurrentOfficerAct(request) {
  const office = getMyClearanceOffice()
  if (!request || !office) return { allowed: false, reason: 'Clearance officer account required.' }

  const unit = request.clearanceUnits?.find((item) => item.key === office.key)
  if (!unit) return { allowed: false, reason: 'This clearance office is not part of the request.' }

  if (office.key === 'department' && !request.clearanceProgress?.parallelComplete) {
    return {
      allowed: false,
      reason: `Department clearance becomes available after all ${request.clearanceProgress?.parallelTotal || 6} initial offices record No Due.`,
    }
  }

  if (unit.status === 'no-due') {
    return { allowed: false, reason: 'No Due has already been recorded by this office.' }
  }

  return { allowed: true, reason: '' }
}

function clearanceActor(office, request) {
  const staff = getCurrentStaffUser() || {}
  const isSharedDepartmentAccount = staff.role === 'clearance-department'
  return {
    officerName: isSharedDepartmentAccount
      ? `Department Head - ${request?.departmentCode || request?.department || 'Department'}`
      : staff.name || `Demo ${office.designation}`,
    officerId: staff.id || office.demoId || '',
    designation: staff.designation || office.designation,
  }
}

function actionLabel(action) {
  if (action === 'noDue') return 'No Due'
  if (action === 'due') return 'Due'
  return 'Edit Requested'
}

function actionStatus(action) {
  if (action === 'noDue') return 'no-due'
  if (action === 'due') return 'due'
  return 'edit-requested'
}

function actionRemarks(action, note) {
  if (note) return note
  if (action === 'noDue') return 'No outstanding dues or liabilities were found for this office.'
  if (action === 'due') return 'Outstanding due recorded by the clearance office.'
  return 'Student correction is required before this office can complete clearance.'
}

function savePatch(requestId, patch) {
  const overrides = readObject(CLEARANCE_OVERRIDES_KEY)
  overrides[requestId] = {
    ...(overrides[requestId] || {}),
    ...patch,
  }
  localStorage.setItem(CLEARANCE_OVERRIDES_KEY, JSON.stringify(overrides))

  const localRequests = readArray(STUDENT_REQUESTS_KEY)
  const index = localRequests.findIndex((request) => request.id === requestId)
  if (index !== -1) {
    localRequests[index] = {
      ...localRequests[index],
      ...patch,
    }
    localStorage.setItem(STUDENT_REQUESTS_KEY, JSON.stringify(localRequests))
  }
}

export function updateClearanceRequest(requestId, action, note = '') {
  const request = getClearanceRequestById(requestId)
  const office = getMyClearanceOffice()
  if (!request || !office) return { success: false, message: 'Request or clearance office not found.' }

  const permission = canCurrentOfficerAct(request)
  if (!permission.allowed) return { success: false, message: permission.reason }

  if ((action === 'due' || action === 'editRequest') && !note.trim()) {
    return {
      success: false,
      message: action === 'due' ? 'Please provide the due reason.' : 'Please provide the correction request reason.',
    }
  }

  const beforeState = request.clearanceProgress || workflowState(request.clearanceUnits || [])
  const actor = clearanceActor(office, request)
  const actedAt = new Date().toISOString()
  const updatedUnits = request.clearanceUnits.map((unit) =>
    unit.key === office.key
      ? {
          ...unit,
          status: actionStatus(action),
          updatedAt: actedAt,
          officerName: actor.officerName,
          officerId: actor.officerId,
          designation: actor.designation,
          remarks: actionRemarks(action, note.trim()),
          dueReason: action === 'due' ? note.trim() : '',
        }
      : unit,
  )

  let afterState = workflowState(updatedUnits)
  const unlockedUnits = updatedUnits.map((unit) =>
    unit.key === 'department' && unit.status === 'locked' && afterState.parallelComplete
      ? { ...unit, status: 'pending' }
      : unit,
  )
  afterState = workflowState(unlockedUnits)

  const activity = createRequestActivityEntry({
    requestId: request.id,
    stage: office.key === 'department' ? 'Department Final Clearance' : 'Parallel Clearance Review',
    office: office.office,
    action: actionLabel(action),
    ...actor,
    fromOffice: office.office,
    toOffice:
      action === 'editRequest'
        ? 'Student'
        : office.key === 'department' && action === 'noDue'
          ? 'Clearance Completed'
          : office.office,
    remarks: actionRemarks(action, note.trim()),
    timestamp: actedAt,
  })

  const activityLog = [...(request.activityLog || []), activity]

  if (!beforeState.parallelComplete && afterState.parallelComplete) {
    activityLog.push(
      createRequestActivityEntry({
        requestId: request.id,
        stage: 'Parallel Clearance Review',
        office: 'OneDesk Clearance Workflow',
        action: 'Initial Clearances Completed',
        designation: 'System Workflow',
        fromOffice: 'Six Parallel Clearance Offices',
        toOffice: 'Academic Department',
        remarks: 'All six initial offices recorded No Due. The request is now available for final Department Head clearance.',
        timestamp: actedAt,
      }),
    )
  }

  if (office.key === 'department' && action === 'noDue' && afterState.fullyCleared) {
    activityLog.push(
      createRequestActivityEntry({
        requestId: request.id,
        stage: 'Clearance Completed',
        office: 'OneDesk Clearance Workflow',
        action: 'Clearance Granted',
        designation: 'System Workflow',
        fromOffice: 'Academic Department',
        toOffice: 'Student / Certificate Eligibility',
        remarks: 'All required clearance offices, including the Department Head, have recorded No Due. University clearance is complete.',
        timestamp: actedAt,
      }),
    )
  }

  const status = afterState.fullyCleared
    ? 'Cleared'
    : afterState.hasEditRequest
      ? 'Action Required'
      : afterState.hasDue
        ? 'Due Exists'
        : 'In Progress'

  const patch = {
    clearanceUnits: unlockedUnits,
    activityLog,
    status,
    currentStage: afterState.fullyCleared
      ? 'Clearance Completed'
      : afterState.parallelComplete
        ? 'Department Final Clearance'
        : 'Parallel Clearance Review',
    stages: buildStages(afterState),
    completedAt: afterState.fullyCleared ? actedAt : request.completedAt || '',
  }

  savePatch(requestId, patch)

  return { success: true, request: getClearanceRequestById(requestId) }
}

export function getClearanceOfficeSummary(request) {
  const office = getMyClearanceOffice()
  const unit = request?.clearanceUnits?.find((item) => item.key === office?.key)
  return {
    office,
    unit,
    permission: canCurrentOfficerAct(request),
  }
}

export function resetClearanceDemoActions() {
  localStorage.removeItem(CLEARANCE_OVERRIDES_KEY)
}
