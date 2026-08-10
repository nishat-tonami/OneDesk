export const mockStudent = {
  id: '2022831052',
  name: 'Nishat Anjum Tonami',
  email: 'nishat.tonami121@gmail.com',
  password: 'student123',
  role: 'student',
  department: 'Software Engineering',
  session: '2022-23',
  semester: '7th Semester',
  phone: '+880 1XXXXXXXXX',
}

export const notices = [
  {
    id: 1,
    title: 'Document collection hours',
    message: 'Academic documents marked Ready for Collection can be collected from the responsible office between 10:00 AM and 3:00 PM.',
    date: '10 Aug 2026',
    type: 'info',
  },
  {
    id: 2,
    title: 'Transcript request update',
    message: 'Transcript applications may require department verification before final administrative processing.',
    date: '09 Aug 2026',
    type: 'notice',
  },
  {
    id: 3,
    title: 'Keep your profile information updated',
    message: 'Please make sure your email and contact information are correct before submitting a new request.',
    date: '07 Aug 2026',
    type: 'reminder',
  },
]

export const requests = [
  {
    id: 'OD-2026-0148',
    documentType: 'Transcript',
    submittedAt: '08 Aug 2026',
    status: 'In Progress',
    currentStage: 'Department Review',
    purpose: 'Higher Studies',
    stages: [
      { name: 'Submitted', status: 'completed' },
      { name: 'Clearance Review', status: 'completed' },
      { name: 'Department Review', status: 'current' },
      { name: 'Ready for Collection', status: 'pending' },
    ],
  },
  {
    id: 'OD-2026-0132',
    documentType: 'Certificate',
    submittedAt: '02 Aug 2026',
    status: 'Ready for Collection',
    currentStage: 'Ready for Collection',
    purpose: 'Official Use',
    stages: [
      { name: 'Submitted', status: 'completed' },
      { name: 'Clearance Review', status: 'completed' },
      { name: 'Department Review', status: 'completed' },
      { name: 'Ready for Collection', status: 'current' },
    ],
  },
  {
    id: 'OD-2026-0116',
    documentType: 'Grade Sheet',
    submittedAt: '27 Jul 2026',
    status: 'In Progress',
    currentStage: 'Registrar Processing',
    purpose: 'Personal Record',
    stages: [
      { name: 'Submitted', status: 'completed' },
      { name: 'Verification', status: 'completed' },
      { name: 'Registrar Processing', status: 'current' },
      { name: 'Ready for Collection', status: 'pending' },
    ],
  },
  {
    id: 'OD-2026-0094',
    documentType: 'Grade Sheet',
    submittedAt: '12 Jul 2026',
    status: 'Collected',
    currentStage: 'Completed',
    purpose: 'Scholarship',
    stages: [
      { name: 'Submitted', status: 'completed' },
      { name: 'Verification', status: 'completed' },
      { name: 'Ready for Collection', status: 'completed' },
      { name: 'Collected', status: 'completed' },
    ],
  },
]

export const documentTypes = [
  {
    id: 'certificate',
    title: 'Certificate',
    description: 'Submit a request for an official academic certificate.',
  },
  {
    id: 'transcript',
    title: 'Transcript',
    description: 'Request an official academic transcript.',
  },
  {
    id: 'grade-sheet',
    title: 'Grade Sheet',
    description: 'Request a grade sheet for a completed semester.',
  },
]

export const dashboardStats = {
  activeRequests: requests.filter((request) => request.status === 'In Progress').length,
  readyForCollection: requests.filter((request) => request.status === 'Ready for Collection').length,
  totalRequests: requests.length,
  unreadNotices: notices.length,
}
