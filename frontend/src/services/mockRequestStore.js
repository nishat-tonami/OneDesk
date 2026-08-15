import {
  clearanceAuthorities,
  documentProcessingStages,
  requests as seedRequests,
} from '../data/mockData.js'

const STORAGE_KEY = 'onedesk_demo_requests'

function getStoredRequests() {
  const stored = localStorage.getItem(STORAGE_KEY)

  if (!stored) return []

  try {
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return []
  }
}

function createDocumentStages(currentKey = 'application-scrutiny') {
  return documentProcessingStages.map((stage) => ({
    ...stage,
    status:
      stage.key === 'submitted'
        ? 'completed'
        : stage.key === currentKey
          ? 'current'
          : 'pending',
  }))
}

function createClearanceUnits() {
  return clearanceAuthorities.map((authority) => ({
    ...authority,
    status: 'pending',
    updatedAt: '',
  }))
}

function normalizeLegacyDocumentRequest(request) {
  const existingStages = Array.isArray(request.stages) ? request.stages : []
  const alreadyUsesNewWorkflow = existingStages.some((stage) =>
    documentProcessingStages.some((definition) => definition.key === stage.key),
  )

  if (alreadyUsesNewWorkflow) return request

  const currentStage = String(request.currentStage || '').toLowerCase()
  const status = String(request.status || '').toLowerCase()

  let currentKey = 'application-scrutiny'

  if (currentStage.includes('registrar') || currentStage.includes('processing')) {
    currentKey = 'document-preparation'
  } else if (currentStage.includes('verification') || currentStage.includes('department')) {
    currentKey = 'document-verification'
  } else if (currentStage.includes('ready for collection')) {
    currentKey = 'delivery-collection'
  } else if (currentStage.includes('completed') || status === 'collected') {
    currentKey = 'collected'
  }

  const currentIndex = documentProcessingStages.findIndex((stage) => stage.key === currentKey)
  const stages = documentProcessingStages.map((stage, index) => ({
    ...stage,
    status:
      status === 'collected'
        ? 'completed'
        : index < currentIndex
          ? 'completed'
          : index === currentIndex
            ? 'current'
            : 'pending',
  }))

  const currentDefinition = documentProcessingStages.find((stage) => stage.key === currentKey)

  return {
    ...request,
    currentStage:
      status === 'ready for collection'
        ? 'Delivery & Collection'
        : status === 'collected'
          ? 'Collected'
          : currentDefinition?.name || 'Application Scrutiny',
    currentRole: currentDefinition?.role || 'Application Scrutiny Officer',
    stages,
  }
}

function normalizeLegacyClearanceRequest(request) {
  const clearanceUnits = Array.isArray(request.clearanceUnits)
    ? request.clearanceUnits
    : createClearanceUnits()

  return {
    ...request,
    studentId: request.studentId || '2022831052',
    currentStage: request.currentStage || 'Parallel Clearance Review',
    clearanceUnits,
    stages:
      Array.isArray(request.stages) && request.stages.some((stage) => stage.key === 'parallel-clearance')
        ? request.stages
        : [
            {
              key: 'submitted',
              name: 'Submitted',
              role: 'Student',
              status: 'completed',
            },
            {
              key: 'parallel-clearance',
              name: 'Parallel Clearance Review',
              role: 'Required University Offices',
              status: 'current',
            },
            {
              key: 'clearance-completed',
              name: 'Clearance Completed',
              role: 'University Clearance System',
              status: 'pending',
            },
          ],
  }
}

function normalizeStoredRequest(request) {
  if (request.documentType === 'Clearance') {
    return normalizeLegacyClearanceRequest(request)
  }

  return normalizeLegacyDocumentRequest(request)
}

export function getMockRequests() {
  const extraRequests = getStoredRequests().map(normalizeStoredRequest)
  return [...extraRequests, ...seedRequests]
}

export function createMockRequest(documentType, formData = {}) {
  const extraRequests = getStoredRequests()

  const now = new Date()
  const requestId = `OD-2026-${String(200 + extraRequests.length + 1).padStart(4, '0')}`
  const submittedAt = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const commonFields = {
    id: requestId,
    studentId: formData.studentId || '2022831052',
    documentType,
    submittedAt,
    status: 'In Progress',
    purpose: formData.purpose || 'General',
    remarks: formData.remarks || formData.additionalDetails || '',
    semester: formData.semester || formData.selectedSemesters || '',
    certificateType: formData.certificateType || '',
    copies: formData.copies || 1,
    deliveryType: formData.deliveryType || '',
    expectedDeliveryDate: formData.expectedDeliveryDate || '',
    payableAmount: formData.payableAmount || '',
    applicationData: formData.applicationData || {},
  }

  const request =
    documentType === 'Clearance'
      ? {
          ...commonFields,
          currentStage: 'Parallel Clearance Review',
          clearanceUnits: createClearanceUnits(),
          stages: [
            {
              key: 'submitted',
              name: 'Submitted',
              role: 'Student',
              status: 'completed',
            },
            {
              key: 'parallel-clearance',
              name: 'Parallel Clearance Review',
              role: 'Required University Offices',
              status: 'current',
            },
            {
              key: 'clearance-completed',
              name: 'Clearance Completed',
              role: 'University Clearance System',
              status: 'pending',
            },
          ],
        }
      : {
          ...commonFields,
          currentStage: 'Application Scrutiny',
          currentRole: 'Application Scrutiny Officer',
          stages: createDocumentStages('application-scrutiny'),
        }

  extraRequests.unshift(request)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(extraRequests))

  return request
}
