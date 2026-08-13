const STUDENT_STORAGE_KEY = 'onedesk_demo_user'
const STAFF_STORAGE_KEY = 'onedesk_demo_staff_user'

const STAFF_ROLES = {
  officer: 'Clearance Officer',
  authority: 'Department Authority',
  registrar: 'Registrar Staff',
}

const STAFF_USERS = {
  officer: [
    {
      id: 'CO001',
      name: 'Clearance Officer',
      password: 'demo123',
      role: 'officer',
    },
  ],

  authority: [
    {
      id: 'DH001',
      name: 'Software Engineering Department Head',
      password: 'demo123',
      role: 'authority',
      authorityType: 'department_head',
      department: 'Software Engineering',
    },
    {
      id: 'DH002',
      name: 'Computer Science Department Head',
      password: 'demo123',
      role: 'authority',
      authorityType: 'department_head',
      department: 'Computer Science',
    },
    {
      id: 'DH003',
      name: 'Electrical Engineering Department Head',
      password: 'demo123',
      role: 'authority',
      authorityType: 'department_head',
      department: 'Electrical Engineering',
    },
    {
      id: 'HO001',
      name: 'Hall Officer',
      password: 'demo123',
      role: 'authority',
      authorityType: 'hall_officer',
    },
    {
      id: 'LO001',
      name: 'Library Officer',
      password: 'demo123',
      role: 'authority',
      authorityType: 'library_officer',
    },
  ],

  registrar: [
    {
      id: 'RS001',
      name: 'Registrar Staff',
      password: 'demo123',
      role: 'registrar',
    },
  ],
}

export function loginAsStaff(staffRole, identifier, password) {
  const users = STAFF_USERS[staffRole] || []

  const user = users.find(
    (staff) =>
      staff.id.toLowerCase() === identifier.trim().toLowerCase() &&
      staff.password === password
  )

  if (!user) {
    return {
      success: false,
      message: 'Invalid staff ID or password.',
    }
  }

  const sessionUser = {
    id: user.id,
    name: user.name,
    role: user.role,
    authorityType: user.authorityType || null,
    department: user.department || null,
    loginTime: new Date().toISOString(),
  }

  localStorage.setItem(
    STAFF_STORAGE_KEY,
    JSON.stringify(sessionUser)
  )

  return {
    success: true,
    user: sessionUser,
  }
}

export function getCurrentStaffUser() {
  const storedUser = localStorage.getItem(STAFF_STORAGE_KEY)

  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(storedUser)
  } catch (error) {
    console.error('Failed to parse staff session:', error)
    localStorage.removeItem(STAFF_STORAGE_KEY)
    return null
  }
}

export function logoutStaff() {
  localStorage.removeItem(STAFF_STORAGE_KEY)
}

export function getStaffRoles() {
  return STAFF_ROLES
}

export function getStaffUsers() {
  return STAFF_USERS
}