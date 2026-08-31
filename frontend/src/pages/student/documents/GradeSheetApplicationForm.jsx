import { AlertTriangle, ArrowLeft, CheckCircle2, FileText, Send, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentPageShell from '../../../components/student/StudentPageShell.jsx'
import { mockStudent } from '../../../data/mockData.js'
import { createMockRequest } from '../../../services/mockRequestStore.js'

const semesters = [
  { code: '1/1', name: '1st Semester', session: '2022-2023' },
  { code: '1/2', name: '2nd Semester', session: '2022-2023' },
  { code: '2/1', name: '3rd Semester', session: '2022-2023' },
  { code: '2/2', name: '4th Semester', session: '2022-2023' },
  { code: '3/1', name: '5th Semester', session: '2022-2023' },
  { code: '3/2', name: '6th Semester', session: '2022-2023' },
]

const deliveryRates = {
  normal: 30,
  express: 230,
}

const SAVED_PROFILE_PHOTO = { name: 'user.png', url: '/user.png', isProfileAsset: true }
const SAVED_SIGNATURE = { name: 'signature.jpg', url: '/signature.jpg', isProfileAsset: true }

const initialFiles = {
  nomineePhoto: null,
  nomineeId: null,
  nomineeApplicationPdf: null,
}

export default function GradeSheetApplicationForm() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: mockStudent.name.toUpperCase(),
    fatherName: mockStudent.fatherName.toUpperCase(),
    motherName: mockStudent.motherName.toUpperCase(),
    email: mockStudent.email,
    phone: mockStudent.phone,
    nationality: mockStudent.nationality,
    presentAddress: mockStudent.presentAddress,
    permanentAddress: mockStudent.permanentAddress,
    registrationNumber: mockStudent.id,
    session: mockStudent.session.replace('-', '-20'),
    degree: mockStudent.degree,
    school: mockStudent.school,
    departmentCode: mockStudent.departmentCode,
    selectedSemesters: [],
    deliveryType: '',
    additionalDetails: '',
    nomineeEnabled: false,
    nomineeName: '',
    nomineePhone: '',
    nomineeEmail: '',
    nomineeIdType: 'student-id',
  })
  const [files, setFiles] = useState(initialFiles)
  const [semesterError, setSemesterError] = useState('')
  const [previewing, setPreviewing] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentCompleted, setPaymentCompleted] = useState(false)
  const [transactionId, setTransactionId] = useState('')
  const [submitted, setSubmitted] = useState(null)

  const rate = deliveryRates[form.deliveryType] || 0
  const payableAmount = useMemo(
    () => rate * Math.max(1, form.selectedSemesters.length),
    [rate, form.selectedSemesters.length],
  )
  const expectedDeliveryDate = useMemo(() => calculateExpectedDeliveryDate(form.deliveryType), [form.deliveryType])

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function updateFile(key, file) {
    setFiles((current) => ({ ...current, [key]: file || null }))
  }

  function toggleSemester(code) {
    setSemesterError('')
    setForm((current) => {
      const exists = current.selectedSemesters.includes(code)
      return {
        ...current,
        selectedSemesters: exists
          ? current.selectedSemesters.filter((semesterCode) => semesterCode !== code)
          : [...current.selectedSemesters, code],
      }
    })
  }

  function handlePreview(event) {
    event.preventDefault()

    if (form.selectedSemesters.length === 0) {
      setSemesterError('Please select at least one semester.')
      document.getElementById('grade-sheet-semesters')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setPreviewing(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleFinalSubmit() {
    const selectedSemesterNames = semesters
      .filter((semester) => form.selectedSemesters.includes(semester.code))
      .map((semester) => semester.name)

    const request = createMockRequest('Grade Sheet', {
      purpose: 'Official Grade Sheet',
      remarks: form.additionalDetails,
      semester: selectedSemesterNames.join(', '),
      deliveryType: form.deliveryType,
      payableAmount,
      expectedDeliveryDate,
      applicationData: {
        name: form.name,
        fatherName: form.fatherName,
        motherName: form.motherName,
        email: form.email,
        phone: form.phone,
        nationality: form.nationality,
        presentAddress: form.presentAddress,
        permanentAddress: form.permanentAddress,
        registrationNumber: form.registrationNumber,
        session: form.session,
        degree: form.degree,
        school: form.school,
        departmentCode: form.departmentCode,
        selectedSemesters: selectedSemesterNames,
        rate,
        nomineeEnabled: form.nomineeEnabled,
        nomineeName: form.nomineeName,
        nomineePhone: form.nomineePhone,
        nomineeEmail: form.nomineeEmail,
        nomineeIdType: form.nomineeIdType,
        attachments: {
          photo: SAVED_PROFILE_PHOTO.name,
          signature: SAVED_SIGNATURE.name,
          nomineePhoto: files.nomineePhoto?.name || '',
          nomineeId: files.nomineeId?.name || '',
          nomineeApplicationPdf: files.nomineeApplicationPdf?.name || '',
        },
      },
    })

    setSubmitted(request)
    setPreviewing(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (submitted) {
    return (
      <StudentPageShell
        eyebrow="Document Applications"
        title="Grade Sheet Application Submitted"
        description="Your grade sheet request has been recorded successfully."
      >
        <section className="max-w-[780px] rounded-[20px] border border-[#DCE6F5] bg-white p-6 sm:p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-primary-soft text-primary flex items-center justify-center">
            <CheckCircle2 size={25} />
          </div>
          <h2 className="mt-5 text-2xl font-black text-ink">Application submitted successfully</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            You can follow the progress of this grade sheet request from My Requests.
          </p>
          <div className="mt-6 rounded-2xl bg-[#F7F9FC] border border-[#E4EAF3] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#8A96A5]">Request ID</p>
            <p className="mt-1 font-extrabold text-ink">{submitted.id}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/student/requests')}
            className="mt-6 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold hover:bg-primary-dark transition-colors"
          >
            View My Requests
          </button>
        </section>
      </StudentPageShell>
    )
  }

  if (previewing) {
    const selectedSemesterRows = semesters.filter((semester) => form.selectedSemesters.includes(semester.code))

    return (
      <StudentPageShell
        eyebrow="Document Applications"
        title="Preview Grade Sheet Application"
        description="Review the information below before submitting your application."
      >
        <section className="rounded-[16px] border border-[#DDE6F3] bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E4EAF3]">
            <div>
              <h2 className="text-xl font-black text-ink">Application Summary</h2>
              <p className="mt-1 text-sm text-muted">Make sure all details and attachments are correct.</p>
            </div>
            <span className="rounded-full bg-primary-soft px-3 py-1.5 text-xs font-extrabold text-primary">Grade Sheet</span>
          </div>

          <div className="mt-6 grid md:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-5">
            <SummaryItem label="Name" value={form.name} />
            <SummaryItem label="Registration Number" value={form.registrationNumber} />
            <SummaryItem label="Department" value={form.departmentCode} />
            <SummaryItem label="Delivery Type" value={form.deliveryType === 'express' ? 'Express' : 'Normal'} />
            <SummaryItem label="Rate" value={`৳${rate} per semester`} />
            <SummaryItem label="Payable Amount" value={`৳${payableAmount}`} />
            <SummaryItem label="Expected Delivery Date" value={expectedDeliveryDate} />
            <SummaryItem label="Email" value={form.email} />
            <SummaryItem label="Phone" value={form.phone} />
            <SummaryItem label="Nominee" value={form.nomineeEnabled ? form.nomineeName || 'Yes' : 'No nominee'} />
          </div>

          <div className="mt-7 rounded-xl bg-[#F7F9FC] border border-[#E4EAF3] p-5">
            <p className="text-sm font-extrabold text-ink">Selected Semesters</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedSemesterRows.map((semester) => (
                <span key={semester.code} className="rounded-lg bg-primary-soft px-3 py-1.5 text-xs font-bold text-primary">
                  {semester.name} ({semester.code})
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#F7F9FC] border border-[#E4EAF3] p-5">
            <p className="text-sm font-extrabold text-ink">Attachments</p>
            <div className="mt-3 grid sm:grid-cols-2 gap-2 text-sm text-muted">
              <span>Photo: <strong className="text-ink">{SAVED_PROFILE_PHOTO.name}</strong></span>
              <span>Signature: <strong className="text-ink">{SAVED_SIGNATURE.name}</strong></span>
              {form.nomineeEnabled && <span>Nominee photo: <strong className="text-ink">{files.nomineePhoto?.name}</strong></span>}
              {form.nomineeEnabled && <span>Nominee ID: <strong className="text-ink">{files.nomineeId?.name}</strong></span>}
            </div>
          </div>


          <div className="mt-5 rounded-xl bg-[#F7F9FC] border border-[#E4EAF3] p-5">
            <p className="text-sm font-extrabold text-ink">Payment Method</p>
            <p className="mt-1 text-sm text-muted">Demo payment gateway for presentation purposes.</p>

            <div className="mt-4 rounded-xl border border-[#E4EAF3] bg-white p-4">
              <p className="text-sm font-bold text-ink">bKash</p>
              <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase text-[#8A96A5]">Payment Number</p>
                  <p className="mt-1 font-bold text-ink">01XXXXXXXXX</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#8A96A5]">Payment Amount</p>
                  <p className="mt-1 font-bold text-ink">৳250</p>
                </div>
              </div>
              <div className="mt-3">
                <label className="text-xs font-bold uppercase text-[#8A96A5]">Transaction ID</label>
                <input
                  type="text"
                  placeholder="Enter demo bKash transaction ID"
                  value={transactionId}
                  onChange={(event) => setTransactionId(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-[#DCE5F0] px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setPreviewing(false)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-primary/30 bg-white text-primary text-sm font-extrabold hover:bg-primary-soft transition-colors"
            >
              <ArrowLeft size={16} /> Edit Application
            </button>
            <button
              type="button"
              onClick={() => {
                if (!transactionId.trim()) {
                  alert('Please enter bKash transaction ID before submitting payment.')
                  return
                }
                setPaymentCompleted(true)
                handleFinalSubmit()
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold hover:bg-primary-dark transition-colors"
            >
              <Send size={16} /> Submit Application
            </button>
          </div>
        </section>
      </StudentPageShell>
    )
  }

  return (
    <StudentPageShell
      eyebrow="Document Applications"
      title="Apply for Grade Sheet"
      description="Complete the grade sheet application form after agreeing to the application terms and conditions."
    >
      <form onSubmit={handlePreview} className="rounded-[16px] border border-[#DDE6F3] bg-white p-5 sm:p-7 shadow-sm">
        <SectionTitle>Personal Information</SectionTitle>
        <div className="mt-5 grid md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5">
          <Field label="Name" required>
            <input value={form.name} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Father Name" required>
            <input value={form.fatherName} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Mother Name" required>
            <input value={form.motherName} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Email" required>
            <input type="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} required className="form-input" placeholder="Enter email address" />
          </Field>
          <Field label="Phone" required>
            <input value={form.phone} onChange={(event) => updateField('phone', event.target.value)} required className="form-input" />
          </Field>
          <Field label="Nationality">
            <input value={form.nationality} onChange={(event) => updateField('nationality', event.target.value)} className="form-input" />
          </Field>
          <Field label="Present Address">
            <textarea rows="4" value={form.presentAddress} onChange={(event) => updateField('presentAddress', event.target.value)} className="form-input resize-none" />
          </Field>
          <Field label="Permanent Address">
            <textarea rows="4" value={form.permanentAddress} readOnly className="form-input resize-none bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
        </div>

        <SectionDivider />
        <SectionTitle>Academic Information</SectionTitle>
        <div className="mt-5 grid md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5">
          <Field label="Registration Number" required>
            <input value={form.registrationNumber} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Session" required>
            <input value={form.session} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Degree">
            <input value={form.degree} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="School">
            <input value={form.school} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Department Code" required>
            <input value={form.departmentCode} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
        </div>

        <SectionDivider />
        <SectionTitle>Document Information</SectionTitle>

        <div id="grade-sheet-semesters" className="mt-5">
          <p className="text-sm sm:text-base font-semibold text-ink">
            Select Semesters <span className="text-[#E32643]">*</span>
          </p>

          <div className="mt-2 overflow-x-auto rounded-xl border border-[#DDE6F3]">
            <table className="w-full min-w-[700px] border-collapse text-sm">
              <thead className="bg-[#F0F3F8] text-left text-ink">
                <tr>
                  <th className="px-4 py-3 font-extrabold w-[130px]">Select</th>
                  <th className="px-4 py-3 font-extrabold">Semester Name</th>
                  <th className="px-4 py-3 font-extrabold">Semester Code</th>
                  <th className="px-4 py-3 font-extrabold">Session Name</th>
                </tr>
              </thead>
              <tbody>
                {semesters.map((semester) => {
                  const selected = form.selectedSemesters.includes(semester.code)
                  return (
                    <tr key={semester.code} className="border-t border-[#E4EAF3] bg-white hover:bg-[#FAFCFF]">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleSemester(semester.code)}
                          className="h-4 w-4 accent-[#2D68C4] cursor-pointer"
                          aria-label={`Select ${semester.name}`}
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">{semester.name}</td>
                      <td className="px-4 py-3 text-muted">{semester.code}</td>
                      <td className="px-4 py-3 text-muted">{semester.session}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {semesterError && <p className="mt-2 text-sm font-semibold text-[#D92D4B]">{semesterError}</p>}
        </div>

        <div className="mt-6 grid md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5">
          <Field label="Delivery Type" required>
            <select value={form.deliveryType} onChange={(event) => updateField('deliveryType', event.target.value)} required className="form-input">
              <option value="">Select delivery type</option>
              <option value="normal">Normal (৳30)</option>
              <option value="express">Express (৳230)</option>
            </select>
          </Field>
          <Field label="Rate" required>
            <input value={rate} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Payable Amount" required>
            <input value={payableAmount} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Expected Delivery Date">
            <input value={expectedDeliveryDate} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
        </div>

        {expectedDeliveryDate && (
          <div className="mt-5 rounded-xl border border-[#F3A4B4] bg-[#FFF1F4] px-4 py-3 text-[#D92D4B]">
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-extrabold">Important information about delivery date</p>
                <p className="mt-1 text-xs sm:text-sm leading-5">
                  This is an estimated delivery date. The final date will be confirmed after your department head approves the application. Please note that the authority may adjust the delivery date if any issues are found with your application details.
                </p>
              </div>
            </div>
          </div>
        )}

        <SectionDivider />
        <SectionTitle>Additional Details</SectionTitle>
        <div className="mt-5">
          <Field label="Additional Details">
            <textarea
              rows="4"
              value={form.additionalDetails}
              onChange={(event) => updateField('additionalDetails', event.target.value)}
              className="form-input resize-none"
              placeholder="Enter any additional details (optional)"
            />
          </Field>
        </div>

        <SectionDivider />
        <SectionTitle>Required Attachments</SectionTitle>
        <div className="mt-5 grid lg:grid-cols-2 gap-x-6 gap-y-6">
          <FixedProfileAsset label="Photo" asset={SAVED_PROFILE_PHOTO} note="Photo cannot be uploaded manually. It is automatically taken from your account profile." />
          <FixedProfileAsset label="Signature" asset={SAVED_SIGNATURE} note="Signature cannot be uploaded manually. It is automatically taken from your account profile." />
        </div>

        <SectionDivider />
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <SectionTitle>Nominee Information</SectionTitle>
            <p className="mt-1 text-sm text-muted">Select “Yes” to add nominee information. All nominee fields will become required.</p>
          </div>
          <div className="inline-flex rounded-xl border border-[#DDE6F3] bg-[#F7F9FC] p-1 self-start">
            <ToggleButton selected={form.nomineeEnabled} onClick={() => updateField('nomineeEnabled', true)}>Yes</ToggleButton>
            <ToggleButton selected={!form.nomineeEnabled} onClick={() => updateField('nomineeEnabled', false)}>No</ToggleButton>
          </div>
        </div>

        {form.nomineeEnabled && (
          <div className="mt-5 space-y-6">
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5">
              <Field label="Nominee Name" required>
                <input value={form.nomineeName} onChange={(event) => updateField('nomineeName', event.target.value)} required className="form-input" placeholder="Enter nominee name" />
              </Field>
              <Field label="Nominee Phone" required>
                <input value={form.nomineePhone} onChange={(event) => updateField('nomineePhone', event.target.value)} required className="form-input" placeholder="Enter nominee phone" />
              </Field>
              <Field label="Nominee Email" required>
                <input type="email" value={form.nomineeEmail} onChange={(event) => updateField('nomineeEmail', event.target.value)} required className="form-input" placeholder="Enter nominee email" />
              </Field>
            </div>

            <FileUpload
              label="Nominee Photo"
              required
              file={files.nomineePhoto}
              accept="image/jpeg,image/png"
              onChange={(file) => updateFile('nomineePhoto', file)}
            />

            <div className="max-w-[460px]">
              <Field label="ID document type" required>
                <select value={form.nomineeIdType} onChange={(event) => updateField('nomineeIdType', event.target.value)} required className="form-input">
                  <option value="student-id">Student ID</option>
                  <option value="nid">NID</option>
                </select>
              </Field>
            </div>

            <FileUpload
              label="ID document file"
              required
              file={files.nomineeId}
              accept="application/pdf,image/jpeg,image/png"
              onChange={(file) => updateFile('nomineeId', file)}
            />

            <FileUpload
              label="Signed Nominee Application file"
              required
              file={files.nomineeApplicationPdf}
              accept="application/pdf"
              note="Upload the application PDF containing both student and nominee signatures."
              onChange={(file) => updateFile('nomineeApplicationPdf', file)}
            />
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-[#E4EAF3] flex flex-wrap gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold hover:bg-primary-dark transition-colors shadow-sm"
          >
            <FileText size={16} /> Preview Application
          </button>
          <button
            type="button"
            onClick={() => navigate('/student/apply')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-primary/30 bg-white text-primary text-sm font-extrabold hover:bg-primary-soft transition-colors"
          >
            <ArrowLeft size={16} /> Cancel
          </button>
        </div>
      </form>
    </StudentPageShell>
  )
}

function SectionTitle({ children }) {
  return <h2 className="text-xl font-black text-ink">{children}</h2>
}

function SectionDivider() {
  return <div className="my-7 border-t border-[#DDE4EC]" />
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="text-sm sm:text-base font-semibold text-ink">
        {label} {required && <span className="text-[#E32643]">*</span>}
      </span>
      <div className="mt-2">{children}</div>
    </label>
  )
}

function FixedProfileAsset({ label, asset, note }) {
  return (
    <div>
      <p className="text-sm sm:text-base font-semibold text-ink">
        {label} <span className="text-[#E32643]">*</span>
      </p>
      <div className="mt-2 min-h-[66px] border border-[#DCE5F0] rounded-lg bg-[#F3F6FA] px-4 py-3 flex items-center gap-3 cursor-not-allowed select-none">
        <img
          src={asset.url}
          alt={label}
          className="w-10 h-10 rounded-lg border border-[#DDE6F3] bg-white object-contain shrink-0"
        />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#526071]">Saved {label}</p>
          <p className="text-xs text-[#7C899A] truncate">{asset.name}</p>
        </div>
      </div>
      {note && <p className="mt-2 text-sm italic text-[#6B7280]">{note}</p>}
    </div>
  )
}

function FileUpload({ label, required, file, accept, onChange, note, format, dimensions }) {
  const inputId = `upload-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  const isProfileAsset = Boolean(file?.isProfileAsset)

  return (
    <div>
      <p className="text-sm sm:text-base font-semibold text-ink">
        {label} {required && <span className="text-[#E32643]">*</span>}
      </p>

      {isProfileAsset ? (
        <div className="mt-2 min-h-[66px] border border-[#DCE5F0] rounded-lg bg-[#F7F9FC] px-4 py-3 flex items-center gap-3">
          <img
            src={file.url}
            alt={label}
            className="w-10 h-10 rounded-lg border border-[#DDE6F3] bg-white object-contain shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#526071]">Saved {label}</p>
            <p className="text-xs text-[#7C899A] truncate">{file.name}</p>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="mt-2 min-h-[66px] border border-dashed border-[#CAD6E5] rounded-lg bg-white px-4 py-3 flex items-center gap-3 cursor-pointer hover:border-primary hover:bg-primary-soft/40 transition-colors"
        >
          <span className="w-9 h-9 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0">
            <Upload size={17} />
          </span>
          <span className="min-w-0 text-sm text-[#607089] truncate">
            {file?.name || 'Drag and drop files here, or click to select files'}
          </span>
          <input
            id={inputId}
            type="file"
            accept={accept}
            required={required && !file}
            onChange={(event) => onChange(event.target.files?.[0])}
            className="sr-only"
          />
        </label>
      )}

      {!isProfileAsset && note && <p className="mt-2 text-xs sm:text-sm italic leading-5 text-[#65758B]">Note: {note}</p>}
      {!isProfileAsset && format && <p className="mt-1 text-xs text-[#8592A5]">{format}</p>}
      {!isProfileAsset && dimensions && <p className="mt-1 text-xs text-[#617189]">{dimensions}</p>}
    </div>
  )
}

function ToggleButton({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-w-[76px] px-4 py-2 rounded-lg text-xs font-extrabold transition-colors ${
        selected ? 'bg-primary text-white shadow-sm' : 'bg-transparent text-[#607089] hover:text-primary'
      }`}
    >
      {children}
    </button>
  )
}

function SummaryItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.07em] text-[#8A96A5]">{label}</p>
      <p className="mt-1 text-sm font-bold text-ink break-words">{value || '—'}</p>
    </div>
  )
}

function calculateExpectedDeliveryDate(deliveryType) {
  if (!deliveryType) return ''

  const date = new Date()
  date.setDate(date.getDate() + (deliveryType === 'express' ? 7 : 23))

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}
