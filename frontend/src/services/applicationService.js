const APPLICATIONS_STORAGE_KEY = 'onedesk_applications'
const NOTIFICATIONS_STORAGE_KEY = 'onedesk_notifications'

const INITIAL_APPLICATIONS = [
  {
    id: 'APP-1001',
    studentName: 'Nishat Tonami',
    studentId: '2022331001',
    department: 'Software Engineering',
    documentType: 'Certificate',
    submittedDate: '12 Aug 2026',

    status: 'Pending Department Approval',
    currentStage: 'Department',
    nextStage: 'Department',

    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',

    departmentApprovalBy: null,
    departmentApprovalAt: null,

    hallApprovalBy: null,
    hallApprovalAt: null,

    libraryApprovalBy: null,
    libraryApprovalAt: null,

    rejectReason: null,
    sendBackReason: null,

    approvalHistory: [],
  },

  {
    id: 'APP-1002',
    studentName: 'Sadia Rahman',
    studentId: '2022331015',
    department: 'Software Engineering',
    documentType: 'Transcript',
    submittedDate: '12 Aug 2026',

    status: 'Pending Department Approval',
    currentStage: 'Department',
    nextStage: 'Department',

    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',

    departmentApprovalBy: null,
    departmentApprovalAt: null,

    hallApprovalBy: null,
    hallApprovalAt: null,

    libraryApprovalBy: null,
    libraryApprovalAt: null,

    rejectReason: null,
    sendBackReason: null,

    approvalHistory: [],
  },

  {
    id: 'APP-1003',
    studentName: 'Sabbir Ahmed',
    studentId: '2022331022',
    department: 'Computer Science & Engineering',
    documentType: 'Grade Sheet',
    submittedDate: '13 Aug 2026',

    status: 'Pending Department Approval',
    currentStage: 'Department',
    nextStage: 'Department',

    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',

    departmentApprovalBy: null,
    departmentApprovalAt: null,

    hallApprovalBy: null,
    hallApprovalAt: null,

    libraryApprovalBy: null,
    libraryApprovalAt: null,

    rejectReason: null,
    sendBackReason: null,

    approvalHistory: [],
  },

  {
    id: 'APP-1004',
    studentName: 'Mim Akter',
    studentId: '2022331030',
    department: 'Software Engineering',
    documentType: 'Transcript',
    submittedDate: '11 Aug 2026',

    status: 'Pending Department Approval',
    currentStage: 'Department',
    nextStage: 'Department',

    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',

    departmentApprovalBy: null,
    departmentApprovalAt: null,

    hallApprovalBy: null,
    hallApprovalAt: null,

    libraryApprovalBy: null,
    libraryApprovalAt: null,

    rejectReason: null,
    sendBackReason: null,

    approvalHistory: [],
  },

  {
    id: 'APP-1005',
    studentName: 'Arif Hossain',
    studentId: '2022331042',
    department: 'Computer Science & Engineering',
    documentType: 'Grade Sheet',
    submittedDate: '14 Aug 2026',

    status: 'Pending Department Approval',
    currentStage: 'Department',
    nextStage: 'Department',

    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',

    departmentApprovalBy: null,
    departmentApprovalAt: null,

    hallApprovalBy: null,
    hallApprovalAt: null,

    libraryApprovalBy: null,
    libraryApprovalAt: null,

    rejectReason: null,
    sendBackReason: null,

    approvalHistory: [],
  },

  {
    id: 'APP-1006',
    studentName: 'Tanjim Ahmed',
    studentId: '2022331051',
    department: 'Software Engineering',
    documentType: 'Grade Sheet',
    submittedDate: '14 Aug 2026',

    status: 'Pending Department Approval',
    currentStage: 'Department',
    nextStage: 'Department',

    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',

    departmentApprovalBy: null,
    departmentApprovalAt: null,

    hallApprovalBy: null,
    hallApprovalAt: null,

    libraryApprovalBy: null,
    libraryApprovalAt: null,

    rejectReason: null,
    sendBackReason: null,

    approvalHistory: [],
  },
]

function normalizeApplication(application) {
  return {
    ...application,

    status:
      application.status === 'Pending'
        ? 'Pending Department Approval'
        : application.status,

    currentStage: application.currentStage || 'Department',
    nextStage: application.nextStage || 'Department',

    departmentApproval:
      application.departmentApproval || 'Pending',

    hallApproval:
      application.hallApproval || 'Pending',

    libraryApproval:
      application.libraryApproval || 'Pending',

    departmentApprovalBy:
      application.departmentApprovalBy || null,

    departmentApprovalAt:
      application.departmentApprovalAt || null,

    hallApprovalBy:
      application.hallApprovalBy || null,

    hallApprovalAt:
      application.hallApprovalAt || null,

    libraryApprovalBy:
      application.libraryApprovalBy || null,

    libraryApprovalAt:
      application.libraryApprovalAt || null,

    rejectReason:
      application.rejectReason || null,

    sendBackReason:
      application.sendBackReason || null,

    approvalHistory:
      Array.isArray(application.approvalHistory)
        ? application.approvalHistory
        : [],
  }
}

export function getApplications() {
  const stored = localStorage.getItem(
    APPLICATIONS_STORAGE_KEY
  )

  if (!stored) {
    const applications =
      INITIAL_APPLICATIONS.map(normalizeApplication)

    localStorage.setItem(
      APPLICATIONS_STORAGE_KEY,
      JSON.stringify(applications)
    )

    return applications
  }

  try {
    const parsed = JSON.parse(stored)

    return Array.isArray(parsed)
      ? parsed.map(normalizeApplication)
      : INITIAL_APPLICATIONS.map(normalizeApplication)
  } catch {
    const applications =
      INITIAL_APPLICATIONS.map(normalizeApplication)

    localStorage.setItem(
      APPLICATIONS_STORAGE_KEY,
      JSON.stringify(applications)
    )

    return applications
  }
}

export function saveApplications(applications) {
  localStorage.setItem(
    APPLICATIONS_STORAGE_KEY,
    JSON.stringify(applications)
  )
}

export function getApplicationById(applicationId) {
  const applications = getApplications()

  return (
    applications.find(
      (application) =>
        application.id === applicationId
    ) || null
  )
}

export function updateApplication(
  applicationId,
  updates
) {
  const applications = getApplications()

  const updatedApplications = applications.map(
    (application) => {
      if (application.id !== applicationId) {
        return application
      }

      return {
        ...application,
        ...updates,
      }
    }
  )

  saveApplications(updatedApplications)

  return updatedApplications.find(
    (application) =>
      application.id === applicationId
  )
}

export function addStudentNotification({
  studentId,
  applicationId,
  title,
  message,
  type = 'info',
}) {
  const stored = localStorage.getItem(
    NOTIFICATIONS_STORAGE_KEY
  )

  let notifications = []

  if (stored) {
    try {
      notifications = JSON.parse(stored)
    } catch {
      notifications = []
    }
  }

  const notification = {
    id: `NOT-${Date.now()}`,
    studentId,
    applicationId,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  }

  notifications.unshift(notification)

  localStorage.setItem(
    NOTIFICATIONS_STORAGE_KEY,
    JSON.stringify(notifications)
  )

  return notification
}

export function getStudentNotifications(studentId) {
  const stored = localStorage.getItem(
    NOTIFICATIONS_STORAGE_KEY
  )

  if (!stored) {
    return []
  }

  try {
    const notifications = JSON.parse(stored)

    return notifications.filter(
      (notification) =>
        notification.studentId === studentId
    )
  } catch {
    return []
  }
}

export function markNotificationAsRead(notificationId) {
  const stored = localStorage.getItem(
    NOTIFICATIONS_STORAGE_KEY
  )

  if (!stored) {
    return
  }

  try {
    const notifications = JSON.parse(stored)

    const updatedNotifications = notifications.map(
      (notification) =>
        notification.id === notificationId
          ? {
              ...notification,
              read: true,
            }
          : notification
    )

    localStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(updatedNotifications)
    )
  } catch {
    return
  }
}