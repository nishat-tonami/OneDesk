import { mockStudent } from '../data/mockData.js'

const STORAGE_KEY = 'onedesk_demo_user'

export function loginWithMockData(identifier, password) {
  const normalizedIdentifier = identifier.trim().toLowerCase()

  const matchesIdentity =
    normalizedIdentifier === mockStudent.id.toLowerCase() ||
    normalizedIdentifier === mockStudent.email.toLowerCase()

  if (!matchesIdentity || password !== mockStudent.password) {
    return {
      success: false,
      message: 'Invalid Student ID / email or password.',
    }
  }

  const safeUser = {
    id: mockStudent.id,
    name: mockStudent.name,
    email: mockStudent.email,
    role: mockStudent.role,
    department: mockStudent.department,
    session: mockStudent.session,
    semester: mockStudent.semester,
    phone: mockStudent.phone,
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser))

  return {
    success: true,
    user: safeUser,
  }
}

export function getCurrentUser() {
  const stored = localStorage.getItem(STORAGE_KEY)

  if (!stored) {
    return null
  }

  try {
    return JSON.parse(stored)
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function logoutMockUser() {
  localStorage.removeItem(STORAGE_KEY)
}
