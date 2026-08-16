export const CLEARANCE_ROLES = [
  'clearance-library',
  'clearance-store',
  'clearance-counseling',
  'clearance-union',
  'clearance-medical',
  'clearance-hall',
  'clearance-department',
]

export const PARALLEL_CLEARANCE_OFFICES = [
  {
    key: 'library',
    role: 'clearance-library',
    name: 'Library',
    office: 'University Library',
    designation: 'Library Clearance Officer',
    demoId: 'LIB001',
  },
  {
    key: 'store',
    role: 'clearance-store',
    name: 'Central Store & Inventory',
    office: 'Central Store & Inventory Office',
    designation: 'Central Store & Inventory Officer',
    demoId: 'STORE001',
  },
  {
    key: 'student-guidance',
    role: 'clearance-counseling',
    name: 'Student Counseling & Guidance',
    office: 'Student Counseling & Guidance Office',
    designation: 'Student Counseling & Guidance Officer',
    demoId: 'SCG001',
  },
  {
    key: 'student-union',
    role: 'clearance-union',
    name: 'Student Union',
    office: 'Student Union Office',
    designation: 'Student Union Clearance Officer',
    demoId: 'SU001',
  },
  {
    key: 'medical-centre',
    role: 'clearance-medical',
    name: 'Medical Centre',
    office: 'University Medical Centre',
    designation: 'Medical Centre Clearance Officer',
    demoId: 'MED001',
  },
  {
    key: 'hall-provost',
    role: 'clearance-hall',
    name: 'Hall / Provost',
    office: 'Hall Administration / Provost Office',
    designation: 'Hall Clearance Officer',
    demoId: 'HALL001',
  },
]

export const DEPARTMENT_CLEARANCE_OFFICE = {
  key: 'department',
  role: 'clearance-department',
  name: 'Department',
  office: 'Academic Departments',
  designation: 'Department Head',
  demoId: 'DH001',
}

// SUST currently lists 27 academic departments. Software Engineering is kept
// separately below because the OneDesk demo student belongs to the IICT B.Sc.
// in Software Engineering programme rather than a department.
export const SUST_DEPARTMENTS = [
  { code: 'ANP', name: 'Anthropology' },
  { code: 'ARC', name: 'Architecture' },
  { code: 'BMB', name: 'Biochemistry and Molecular Biology' },
  { code: 'BNG', name: 'Bangla' },
  { code: 'BUS', name: 'Business Administration' },
  { code: 'CEE', name: 'Civil & Environmental Engineering' },
  { code: 'CEP', name: 'Chemical Engineering & Polymer Science' },
  { code: 'CHE', name: 'Chemistry' },
  { code: 'CSE', name: 'Computer Science & Engineering' },
  { code: 'ECO', name: 'Economics' },
  { code: 'EEE', name: 'Electrical & Electronic Engineering' },
  { code: 'ENG', name: 'English' },
  { code: 'FES', name: 'Forestry & Environmental Science' },
  { code: 'FET', name: 'Food Engineering & Tea Technology' },
  { code: 'GEB', name: 'Genetic Engineering & Biotechnology' },
  { code: 'GEE', name: 'Geography and Environment' },
  { code: 'IPE', name: 'Industrial & Production Engineering' },
  { code: 'MAT', name: 'Mathematics' },
  { code: 'MEE', name: 'Mechanical Engineering' },
  { code: 'OCG', name: 'Oceanography' },
  { code: 'PAD', name: 'Public Administration' },
  { code: 'PHY', name: 'Physics' },
  { code: 'PME', name: 'Petroleum & Mining Engineering' },
  { code: 'PSS', name: 'Political Studies' },
  { code: 'SCW', name: 'Social Work' },
  { code: 'SOC', name: 'Sociology' },
  { code: 'STA', name: 'Statistics' },
]

export const ADDITIONAL_CLEARANCE_ACADEMIC_UNITS = [
  { code: 'SWE', name: 'Software Engineering (IICT)' },
]

export const ALL_CLEARANCE_OFFICES = [
  ...PARALLEL_CLEARANCE_OFFICES,
  DEPARTMENT_CLEARANCE_OFFICE,
]

export function isClearanceRole(role) {
  return CLEARANCE_ROLES.includes(role)
}

export function getClearanceOfficeByRole(role) {
  return ALL_CLEARANCE_OFFICES.find((item) => item.role === role) || null
}

export function getClearanceOfficeByKey(key) {
  return ALL_CLEARANCE_OFFICES.find((item) => item.key === key) || null
}
