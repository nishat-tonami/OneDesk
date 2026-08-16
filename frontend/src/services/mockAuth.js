import { mockStudent } from '../data/mockData.js'

const STUDENT_STORAGE_KEY = 'onedesk_demo_user'
const STAFF_STORAGE_KEY = 'onedesk_demo_staff_user'

const STAFF_ROLES = {
  controller: 'Application Scrutiny Officer',
  officer: 'Clearance Officer',
  authority: 'Department Authority',
  registrar: 'Registrar Staff',
  generator: 'Document Generation Officer',
  verifier: 'Document Verification Officer',
  signing: 'Document Signing & Authorization Officer',
  delivery: 'Delivery & Collection Officer',
}

const STAFF_CREDENTIALS = {
  controller: {
    identifier: 'CTRL001',
    password: 'demo123',
  },
  officer: {
    identifier: 'CO001',
    password: 'demo123',
  },
  authority: {
    identifier: 'DA001',
    password: 'demo123',
  },
  registrar: {
    identifier: 'RS001',
    password: 'demo123',
  },
  generator: {
    identifier: 'DGO001',
    password: 'demo123',
  },
  verifier: {
    identifier: 'DVO001',
    password: 'demo123',
  },
  signing: {
    identifier: 'SO001',
    password: 'demo123',
  },
  delivery: {
    identifier: 'DCO001',
    password: 'demo123',
  },
}

export function loginWithMockCredentials(identifier, password) {
  const normalizedIdentifier = identifier.trim().toLowerCase()

  const matchesStudentIdentity =
    normalizedIdentifier === mockStudent.id.toLowerCase() ||
    normalizedIdentifier === mockStudent.email.toLowerCase()

  if (matchesStudentIdentity && password === mockStudent.password) {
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

    localStorage.removeItem(STAFF_STORAGE_KEY)
    localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(safeUser))

    return {
      success: true,
      userType: 'student',
      user: safeUser,
    }
  }

  const matchingStaffEntry = Object.entries(STAFF_CREDENTIALS).find(
    ([, credentials]) =>
      normalizedIdentifier === credentials.identifier.toLowerCase() &&
      password === credentials.password,
  )

  if (matchingStaffEntry) {
    const [staffRole, credentials] = matchingStaffEntry

    const staffUser = {
      id: credentials.identifier,
      role: staffRole,
      name: STAFF_ROLES[staffRole] || 'Staff User',
      loginTime: new Date().toISOString(),
    }

    localStorage.removeItem(STUDENT_STORAGE_KEY)
    localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staffUser))

    return {
      success: true,
      userType: 'staff',
      user: staffUser,
    }
  }

  return {
    success: false,
    message: 'Invalid ID / email or password.',
  }
}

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

  localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(safeUser))

  return {
    success: true,
    user: safeUser,
  }
}

export function loginAsStaff(staffRole, identifier, password) {
  const credentials = STAFF_CREDENTIALS[staffRole]

  if (
    !credentials ||
    identifier.trim().toLowerCase() !== credentials.identifier.toLowerCase() ||
    password !== credentials.password
  ) {
    return {
      success: false,
      message: 'Invalid staff ID or password.',
    }
  }

  const staffUser = {
    id: credentials.identifier,
    role: staffRole,
    name: STAFF_ROLES[staffRole] || 'Staff User',
    loginTime: new Date().toISOString(),
  }

  localStorage.removeItem(STUDENT_STORAGE_KEY)
  localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staffUser))

  return {
    success: true,
    user: staffUser,
  }
}

export function getCurrentUser() {
  const stored = localStorage.getItem(STUDENT_STORAGE_KEY)

  if (!stored) {
    return null
  }

  try {
    return JSON.parse(stored)
  } catch {
    localStorage.removeItem(STUDENT_STORAGE_KEY)
    return null
  }
}

export function getCurrentStaffUser() {
  const stored = localStorage.getItem(STAFF_STORAGE_KEY)

  if (!stored) {
    return null
  }

  try {
    return JSON.parse(stored)
  } catch {
    localStorage.removeItem(STAFF_STORAGE_KEY)
    return null
  }
}

export function logoutMockUser() {
  localStorage.removeItem(STUDENT_STORAGE_KEY)
  localStorage.removeItem(STAFF_STORAGE_KEY)
}