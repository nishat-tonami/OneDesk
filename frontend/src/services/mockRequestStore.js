import { requests as seedRequests } from '../data/mockData.js'

const STORAGE_KEY = 'onedesk_demo_requests'

export function getMockRequests() {
  const stored = localStorage.getItem(STORAGE_KEY)

  if (!stored) {
    return seedRequests
  }

  try {
    const extraRequests = JSON.parse(stored)
    return [...extraRequests, ...seedRequests]
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return seedRequests
  }
}

export function createMockRequest(documentType, formData = {}) {
  const stored = localStorage.getItem(STORAGE_KEY)
  let extraRequests = []

  try {
    extraRequests = stored ? JSON.parse(stored) : []
  } catch {
    extraRequests = []
  }

  const now = new Date()
  const requestId = `OD-2026-${String(200 + extraRequests.length + 1).padStart(4, '0')}`

  const request = {
    id: requestId,
    documentType,
    submittedAt: now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    status: 'In Progress',
    currentStage: 'Submitted',
    purpose: formData.purpose || 'General',
    remarks: formData.remarks || '',
    semester: formData.semester || '',
    certificateType: formData.certificateType || '',
    copies: formData.copies || 1,
    deliveryType: formData.deliveryType || '',
    payableAmount: formData.payableAmount || 0,
    stages:
      documentType === 'Grade Sheet'
        ? [
            { name: 'Submitted', status: 'current' },
            { name: 'Verification', status: 'pending' },
            { name: 'Registrar Processing', status: 'pending' },
            { name: 'Ready for Collection', status: 'pending' },
          ]
        : [
            { name: 'Submitted', status: 'current' },
            { name: 'Clearance Review', status: 'pending' },
            { name: 'Department Review', status: 'pending' },
            { name: 'Ready for Collection', status: 'pending' },
          ],
  }

  extraRequests.unshift(request)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(extraRequests))

  return request
}
