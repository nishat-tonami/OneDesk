export const mockStudent = {
  id: '2022831052',
  name: 'Nishat Anjum Tonami',
  fatherName: 'Kays Ahmed',
  motherName: 'Jesmin Sultana',
  email: 'nishat.tonami121@gmail.com',
  password: 'student123',
  role: 'student',
  department: 'Software Engineering',
  departmentCode: 'SWE',
  school: 'Institute of Information and Communication Technology',
  session: '2022-23',
  semester: '7th Semester',
  phone: '+880 1XXXXXXXXX',
  nationality: 'Bangladeshi',
  presentAddress: 'Antorongo 41/2, North Kazitula, Sylhet',
  permanentAddress: 'Antorongo 41/2, North Kazitula, Sylhet',
  degree: 'Bachelor of Science (Engineering)',
}

export const notices = [
  {
    id: 1,
    title: 'Document collection hours',
    message: 'Academic documents marked Ready for Collection can be collected from the responsible office between 10:00 AM and 3:00 PM.',
    date: '10 Aug 2026',
    type: 'notice',
  },
  {
    id: 2,
    title: 'Transcript request update',
    message: 'Transcript applications pass through application scrutiny, document preparation, verification, authorization and delivery before collection.',
    date: '09 Aug 2026',
    type: 'notice',
  },
  {
    id: 3,
    title: 'Keep your profile information updated',
    message: 'Please make sure your email and contact information are correct before submitting a new request.',
    date: '07 Aug 2026',
    type: 'notice',
  },
]

// Professional processing stages used for Certificate, Transcript and Grade Sheet.
export const documentProcessingStages = [
  {
    key: 'submitted',
    name: 'Submitted',
    role: 'Student',
    description: 'The application has been submitted successfully.',
  },
  {
    key: 'application-scrutiny',
    name: 'Application Scrutiny',
    role: 'Application Scrutiny Officer',
    office: 'Controller of Examinations Office',
    description: 'The application, supporting documents and required attachments are checked for completeness and correctness.',
  },
  {
    key: 'document-preparation',
    name: 'Document Preparation',
    role: 'Academic Document Preparation Officer',
    description: 'The official academic document is prepared and generated from the approved student information.',
  },
  {
    key: 'document-verification',
    name: 'Document Verification',
    role: 'Document Verification Officer',
    description: 'The prepared document is compared against the application and official academic records for discrepancies.',
  },
  {
    key: 'authorization-signing',
    name: 'Authorization & Signing',
    role: 'Authorized Signatory',
    description: 'The verified document is authorized and signed by the designated university authority.',
  },
  {
    key: 'delivery-collection',
    name: 'Delivery & Collection',
    role: 'Document Delivery Officer',
    description: 'The completed document is transferred to the delivery counter and prepared for collection.',
  },
  {
    key: 'collected',
    name: 'Collected',
    role: 'Student',
    description: 'The student or authorized nominee has collected the document.',
  },
]

// Clearance is a parallel workflow: all required offices can process the same request simultaneously.
export const clearanceAuthorities = [
  {
    key: 'library',
    name: 'Library',
    role: 'Library Clearance Officer',
  },
  {
    key: 'store',
    name: 'Central Store',
    role: 'Store Clearance Officer',
  },
  {
    key: 'student-guidance',
    name: 'Student Counseling & Guidance',
    role: 'Authorized Clearance Officer',
  },
  {
    key: 'student-affairs',
    name: 'Student Affairs / Student Union',
    role: 'Treasurer / Authorized Officer',
  },
  {
    key: 'medical-centre',
    name: 'Medical Centre',
    role: 'Medical Officer',
  },
  {
    key: 'proctor-hall',
    name: 'Proctor / Hall Administration',
    role: 'Proctor / Provost',
  },
  {
    key: 'department',
    name: 'Department',
    role: 'Department Head / Authorized Officer',
  },
]

function buildStages(currentKey, completedThrough = []) {
  return documentProcessingStages.map((stage) => ({
    ...stage,
    status:
      completedThrough.includes(stage.key)
        ? 'completed'
        : stage.key === currentKey
          ? 'current'
          : 'pending',
  }))
}

function clearedAuthority(authority, updatedAt) {
  return {
    ...authority,
    status: 'cleared',
    updatedAt,
  }
}

export const requests = [
  {
    id: 'OD-2026-0148',
    documentType: 'Transcript',
    submittedAt: '08 Aug 2026',
    status: 'In Progress',
    currentStage: 'Document Verification',
    currentRole: 'Document Verification Officer',
    purpose: 'Higher Studies',
    deliveryType: 'Express',
    copies: 1,
    expectedDeliveryDate: '19 Aug 2026',
    payableAmount: 450,
    applicationData: {
      name: mockStudent.name.toUpperCase(),
      fatherName: mockStudent.fatherName.toUpperCase(),
      motherName: mockStudent.motherName.toUpperCase(),
      email: mockStudent.email,
      phone: mockStudent.phone,
      nationality: mockStudent.nationality,
      permanentAddress: mockStudent.permanentAddress,
      registrationNumber: mockStudent.id,
      session: '2022-2023',
      degree: mockStudent.degree,
      school: mockStudent.school,
      departmentCode: mockStudent.departmentCode,
      rate: 450,
      nomineeEnabled: true,
      nomineeName: 'Kays Ahmed',
      nomineePhone: '+880 17XXXXXXXX',
      nomineeEmail: 'nominee@example.com',
      nomineeIdType: 'nid',
      attachments: {
        photo: 'student-photo.jpg',
        certificate: 'certificate.pdf',
        gradeSheet: 'grade-sheets.pdf',
        signature: 'signature.png',
        nomineePhoto: 'nominee-photo.jpg',
        nomineeId: 'nominee-nid.pdf',
      },
    },
    stages: buildStages('document-verification', [
      'submitted',
      'application-scrutiny',
      'document-preparation',
    ]),
  },
  {
    id: 'OD-2026-0132',
    documentType: 'Certificate',
    submittedAt: '02 Aug 2026',
    status: 'Ready for Collection',
    currentStage: 'Delivery & Collection',
    currentRole: 'Document Delivery Officer',
    purpose: 'Official Use',
    certificateType: 'Provisional',
    deliveryType: 'Normal',
    copies: 1,
    expectedDeliveryDate: '17 Aug 2026',
    payableAmount: 25,
    applicationData: {
      name: mockStudent.name.toUpperCase(),
      fatherName: mockStudent.fatherName.toUpperCase(),
      motherName: mockStudent.motherName.toUpperCase(),
      email: mockStudent.email,
      phone: mockStudent.phone,
      nationality: mockStudent.nationality,
      permanentAddress: mockStudent.permanentAddress,
      registrationNumber: mockStudent.id,
      session: '2022-2023',
      degree: mockStudent.degree,
      school: mockStudent.school,
      discipline: mockStudent.department,
      examinationName: 'B.Sc. (Engineering)',
      examinationYear: '2026',
      completedCredits: '160',
      cgpa: '3.72',
      letterGrade: 'A-',
      rate: 25,
      nomineeEnabled: false,
      attachments: {
        photo: 'student-photo.jpg',
        result: 'final-grade-sheet.pdf',
        universityId: 'student-id.pdf',
        signature: 'signature.png',
      },
    },
    stages: buildStages('delivery-collection', [
      'submitted',
      'application-scrutiny',
      'document-preparation',
      'document-verification',
      'authorization-signing',
    ]),
  },
  {
    id: 'OD-2026-0129',
    documentType: 'Clearance',
    submittedAt: '30 Jul 2026',
    completedAt: '01 Aug 2026',
    status: 'Cleared',
    currentStage: 'Clearance Completed',
    purpose: 'Certificate Eligibility',
    clearanceUnits: clearanceAuthorities.map((authority) =>
      clearedAuthority(authority, '01 Aug 2026'),
    ),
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
        status: 'completed',
      },
      {
        key: 'clearance-completed',
        name: 'Clearance Completed',
        role: 'University Clearance System',
        status: 'completed',
      },
    ],
  },
  {
    id: 'OD-2026-0116',
    documentType: 'Grade Sheet',
    submittedAt: '27 Jul 2026',
    status: 'In Progress',
    currentStage: 'Document Preparation',
    currentRole: 'Academic Document Preparation Officer',
    purpose: 'Personal Record',
    semester: '3rd Semester, 4th Semester',
    deliveryType: 'Normal',
    expectedDeliveryDate: '19 Aug 2026',
    payableAmount: 60,
    applicationData: {
      name: mockStudent.name.toUpperCase(),
      fatherName: mockStudent.fatherName.toUpperCase(),
      motherName: mockStudent.motherName.toUpperCase(),
      email: mockStudent.email,
      phone: mockStudent.phone,
      nationality: mockStudent.nationality,
      permanentAddress: mockStudent.permanentAddress,
      registrationNumber: mockStudent.id,
      session: '2022-2023',
      degree: mockStudent.degree,
      school: mockStudent.school,
      departmentCode: mockStudent.departmentCode,
      selectedSemesters: ['3rd Semester', '4th Semester'],
      rate: 30,
      nomineeEnabled: false,
      attachments: {
        photo: 'student-photo.jpg',
        signature: 'signature.png',
      },
    },
    stages: buildStages('document-preparation', [
      'submitted',
      'application-scrutiny',
    ]),
  },
  {
    id: 'OD-2026-0094',
    documentType: 'Grade Sheet',
    submittedAt: '12 Jul 2026',
    status: 'Collected',
    currentStage: 'Collected',
    currentRole: 'Student',
    purpose: 'Scholarship',
    semester: '1st Semester, 2nd Semester',
    deliveryType: 'Normal',
    payableAmount: 60,
    applicationData: {
      name: mockStudent.name.toUpperCase(),
      fatherName: mockStudent.fatherName.toUpperCase(),
      motherName: mockStudent.motherName.toUpperCase(),
      email: mockStudent.email,
      phone: mockStudent.phone,
      nationality: mockStudent.nationality,
      permanentAddress: mockStudent.permanentAddress,
      registrationNumber: mockStudent.id,
      session: '2022-2023',
      degree: mockStudent.degree,
      school: mockStudent.school,
      departmentCode: mockStudent.departmentCode,
      selectedSemesters: ['1st Semester', '2nd Semester'],
      rate: 30,
      nomineeEnabled: true,
      nomineeName: 'Kays Ahmed',
      nomineePhone: '+880 17XXXXXXXX',
      nomineeEmail: 'nominee@example.com',
      nomineeIdType: 'student-id',
      attachments: {
        photo: 'student-photo.jpg',
        signature: 'signature.png',
        nomineePhoto: 'nominee-photo.jpg',
        nomineeId: 'nominee-student-id.pdf',
      },
    },
    stages: documentProcessingStages.map((stage) => ({
      ...stage,
      status: 'completed',
    })),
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

// Existing staff-dashboard mock data is kept for compatibility until the staff workflow is rebuilt.
export const staffRequests = [
  {
    id: 'OD-2026-0157',
    studentName: 'Nishat Anjum Tonami',
    studentId: '2022831052',
    documentType: 'Certificate',
    currentStage: 'Department Review',
    status: 'In Progress',
    submittedAt: '10 Aug 2026',
  },
  {
    id: 'OD-2026-0156',
    studentName: 'Md. Raihan Khan',
    studentId: '2022831045',
    documentType: 'Transcript',
    currentStage: 'Clearance Review',
    status: 'In Progress',
    submittedAt: '10 Aug 2026',
  },
  {
    id: 'OD-2026-0155',
    studentName: 'Sarah Johnson',
    studentId: '2022831038',
    documentType: 'Grade Sheet',
    currentStage: 'Verification',
    status: 'In Progress',
    submittedAt: '09 Aug 2026',
  },
  {
    id: 'OD-2026-0154',
    studentName: 'Ahmad Hassan',
    studentId: '2022831021',
    documentType: 'Certificate',
    currentStage: 'Ready for Processing',
    status: 'Pending',
    submittedAt: '08 Aug 2026',
  },
  {
    id: 'OD-2026-0148',
    studentName: 'Emily Davis',
    studentId: '2022831009',
    documentType: 'Transcript',
    currentStage: 'Department Review',
    status: 'In Progress',
    submittedAt: '08 Aug 2026',
  },
]

export const staffDashboardStats = {
  pendingRequests: staffRequests.filter((r) => r.status === 'Pending').length,
  pendingClearance: staffRequests.filter((r) => r.currentStage === 'Clearance Review').length,
  pendingVerification: staffRequests.filter((r) => r.currentStage === 'Verification').length,
  readyForProcessing: staffRequests.filter((r) => r.currentStage === 'Ready for Processing').length,
}

export const certificateRequests = staffRequests.filter((r) => r.documentType === 'Certificate')
export const transcriptRequests = staffRequests.filter((r) => r.documentType === 'Transcript')
export const gradeSheetRequests = staffRequests.filter((r) => r.documentType === 'Grade Sheet')
