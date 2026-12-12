// How the counter officer checked the receiver's identity. Same values as backend/src/config/collection.js.
export const ID_METHODS = [
    { value: 'STUDENT_ID_CARD', label: 'Student ID card' },
    { value: 'NATIONAL_ID', label: 'National ID card' },
    { value: 'PASSPORT', label: 'Passport' },
    { value: 'AUTHORIZATION_LETTER', label: 'Authorization letter (other recipient)' },
]

export const idMethodLabel = (value) => ID_METHODS.find((m) => m.value === value)?.label ?? '—'
