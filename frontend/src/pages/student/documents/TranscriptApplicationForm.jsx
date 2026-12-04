import { AlertTriangle, ArrowLeft, CheckCircle2, FileText, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentPageShell from '../../../components/student/StudentPageShell.jsx'
import {
  AttachmentField,
  Field,
  SectionDivider,
  SectionTitle,
  SummaryItem,
  ToggleButton,
} from '../../../components/student/applicationFormParts.jsx'
import client from '../../../services/api/client.js'

const TIER_LABEL = { REGULAR: 'Normal', URGENT: 'Express' }
const IMAGE_TYPES = 'image/jpeg,image/png'
const PDF_TYPES = 'application/pdf'
const ID_TYPES = 'image/jpeg,image/png,application/pdf'

function formatFuture(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
}

// Loads everything the form needs in one call, then renders the form once it has the data.
export default function TranscriptApplicationForm() {
  const [state, setState] = useState({ init: null, loading: true, error: '' })

  useEffect(() => {
    let cancelled = false
    client
      .get('/applications/form-init', { params: { documentType: 'TRANSCRIPT' } })
      .then(({ data }) => !cancelled && setState({ init: data, loading: false, error: '' }))
      .catch((err) =>
        !cancelled &&
        setState({ init: null, loading: false, error: err.response?.data?.message ?? 'Could not load the form.' }),
      )
    return () => {
      cancelled = true
    }
  }, [])

  const message = state.loading
    ? 'Loading…'
    : state.error || (state.init?.blocked ? state.init.blocked.message ?? 'You cannot apply right now.' : '')

  if (message) {
    return (
      <StudentPageShell eyebrow="Document Applications" title="Apply for Transcript" description="">
        <div className="rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
          <p className="text-sm text-muted">{message}</p>
        </div>
      </StudentPageShell>
    )
  }

  return <TranscriptForm init={state.init} />
}

function TranscriptForm({ init }) {
  const navigate = useNavigate()
  const { profile, previous, pricing } = init

  const [form, setForm] = useState({
    email: profile.email ?? '',
    phone: profile.phone ?? '',
    nationality: profile.nationality ?? '',
    presentAddress: profile.presentAddress ?? '',
    permanentAddress: profile.permanentAddress ?? '',
    serviceTier: '',
    copies: '1',
    additionalDetails: '',
    hasNominee: false,
    nomineeName: '',
    nomineePhone: '',
    nomineeEmail: '',
    nomineeIdType: 'Student ID',
  })
  const [files, setFiles] = useState({})   // field name -> File. No entry means "use previous" if one exists.
  const [previewing, setPreviewing] = useState(false)
  const [transactionId, setTransactionId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(null)

  const copiesNumber = Number(form.copies)
  const copiesValid = Number.isInteger(copiesNumber) && copiesNumber >= 1 && copiesNumber <= pricing.maxCopies
  const rate = pricing.rates[form.serviceTier] ?? 0
  const payableAmount = copiesValid ? rate * copiesNumber : 0
  const days = pricing.deliveryDays?.[form.serviceTier]
  const expectedDeliveryDate = days ? formatFuture(days) : ''

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function updateFile(field, file) {
    setFiles((current) => ({ ...current, [field]: file }))
  }

  function attachmentName(field) {
    if (files[field]) return files[field].name
    if (previous[field]) return `${previous[field].fileName} (previously submitted)`
    return '—'
  }

  function handlePreview(event) {
    event.preventDefault()
    setSubmitError('')
    setPreviewing(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleFinalSubmit() {
    if (submitting) return   // blocks a double click from sending two applications
    if (!transactionId.trim()) {
      setSubmitError('Enter the bKash transaction ID before submitting.')
      return
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      const body = new FormData()
      body.append('documentType', 'TRANSCRIPT')
      body.append('serviceTier', form.serviceTier)
      body.append('copies', String(copiesNumber))
      for (const key of ['email', 'phone', 'nationality', 'presentAddress', 'permanentAddress', 'additionalDetails']) {
        body.append(key, form[key] ?? '')
      }
      body.append('hasNominee', String(form.hasNominee))
      if (form.hasNominee) {
        body.append('nomineeName', form.nomineeName)
        body.append('nomineePhone', form.nomineePhone)
        body.append('nomineeEmail', form.nomineeEmail)
        body.append('nomineeIdType', form.nomineeIdType)
      }
      body.append('paymentMethod', 'MFS')
      body.append('txnId', transactionId.trim())

      const fields = [
        'photo', 'signature', 'certificateScan', 'gradesheetScan',
        ...(form.hasNominee ? ['nomineePhoto', 'nomineeId'] : []),
      ]
      for (const field of fields) {
        if (files[field]) body.append(field, files[field])
        else if (previous[field]) body.append(`${field}From`, String(previous[field].id))
      }

      const { data } = await client.post('/applications', body)
      setSubmitted(data)
      setPreviewing(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setSubmitError(err.response?.data?.message ?? 'Submission failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <StudentPageShell
        eyebrow="Document Applications"
        title="Transcript Application Submitted"
        description="Your transcript request has been recorded successfully."
      >
        <section className="max-w-[780px] rounded-[20px] border border-[#DCE6F5] bg-white p-6 sm:p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-primary-soft text-primary flex items-center justify-center">
            <CheckCircle2 size={25} />
          </div>
          <h2 className="mt-5 text-2xl font-black text-ink">Application submitted successfully</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            You can follow the progress of this transcript request from My Requests.
          </p>
          {submitted.paymentStatus !== 'VERIFIED' && (
            <p className="mt-4 rounded-xl border border-[#F0D9A8] bg-[#FFF8EA] px-4 py-3 text-sm text-[#6B4E10]">
              Your payment could not be verified automatically. An officer will check it manually.
            </p>
          )}
          <div className="mt-6 rounded-2xl bg-[#F7F9FC] border border-[#E4EAF3] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#8A96A5]">Application No</p>
            <p className="mt-1 font-extrabold text-ink">{submitted.applicationNo}</p>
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
    return (
      <StudentPageShell
        eyebrow="Document Applications"
        title="Preview Transcript Application"
        description="Review the information below before submitting your application."
      >
        <section className="rounded-[16px] border border-[#DDE6F3] bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E4EAF3]">
            <div>
              <h2 className="text-xl font-black text-ink">Application Summary</h2>
              <p className="mt-1 text-sm text-muted">Make sure all details and attachments are correct.</p>
            </div>
            <span className="rounded-full bg-primary-soft px-3 py-1.5 text-xs font-extrabold text-primary">Transcript</span>
          </div>

          <div className="mt-6 grid md:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-5">
            <SummaryItem label="Name" value={profile.name} />
            <SummaryItem label="Registration Number" value={profile.registrationNo} />
            <SummaryItem label="Department" value={profile.departmentCode} />
            <SummaryItem label="Delivery Type" value={TIER_LABEL[form.serviceTier]} />
            <SummaryItem label="Copies" value={copiesNumber} />
            <SummaryItem label="Payable Amount" value={`৳${payableAmount}`} />
            <SummaryItem label="Expected Delivery Date" value={expectedDeliveryDate} />
            <SummaryItem label="Email" value={form.email} />
            <SummaryItem label="Phone" value={form.phone} />
            <SummaryItem label="Nominee" value={form.hasNominee ? form.nomineeName || 'Yes' : 'No nominee'} />
          </div>

          <div className="mt-7 rounded-xl bg-[#F7F9FC] border border-[#E4EAF3] p-5">
            <p className="text-sm font-extrabold text-ink">Attachments</p>
            <div className="mt-3 grid sm:grid-cols-2 gap-2 text-sm text-muted">
              <span>Photo: <strong className="text-ink">{attachmentName('photo')}</strong></span>
              <span>Signature: <strong className="text-ink">{attachmentName('signature')}</strong></span>
              <span>Certificate: <strong className="text-ink">{attachmentName('certificateScan')}</strong></span>
              <span>Grade sheets: <strong className="text-ink">{attachmentName('gradesheetScan')}</strong></span>
              {form.hasNominee && <span>Nominee photo: <strong className="text-ink">{attachmentName('nomineePhoto')}</strong></span>}
              {form.hasNominee && <span>Nominee ID: <strong className="text-ink">{attachmentName('nomineeId')}</strong></span>}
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
                  <p className="mt-1 font-bold text-ink">৳{payableAmount}</p>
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

          {submitError && (
            <p className="mt-5 rounded-lg border border-[#F3C6C6] bg-[#FFF0F0] px-4 py-3 text-sm font-bold text-[#B13A3A]">
              {submitError}
            </p>
          )}

          <div className="mt-7 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setPreviewing(false)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-primary/30 bg-white text-primary text-sm font-extrabold hover:bg-primary-soft transition-colors disabled:opacity-50"
            >
              <ArrowLeft size={16} /> Edit Application
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              <Send size={16} /> {submitting ? 'Submitting…' : 'Submit Application'}
            </button>
          </div>
        </section>
      </StudentPageShell>
    )
  }

  return (
    <StudentPageShell
      eyebrow="Document Applications"
      title="Apply for Transcript"
      description="Complete the transcript application form after agreeing to the application terms and conditions."
    >
      <form onSubmit={handlePreview} className="rounded-[16px] border border-[#DDE6F3] bg-white p-5 sm:p-7 shadow-sm">
        <SectionTitle>Personal Information</SectionTitle>
        <div className="mt-5 grid md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5">
          <Field label="Name" required>
            <input value={profile.name ?? ''} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Father Name" required>
            <input value={profile.fatherName ?? ''} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Mother Name" required>
            <input value={profile.motherName ?? ''} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Email" required>
            <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} required className="form-input" placeholder="Enter email address" />
          </Field>
          <Field label="Phone" required>
            <input value={form.phone} onChange={(e) => updateField('phone', e.target.value)} required className="form-input" />
          </Field>
          <Field label="Nationality">
            <input value={form.nationality} onChange={(e) => updateField('nationality', e.target.value)} className="form-input" />
          </Field>
          <Field label="Present Address">
            <textarea rows="4" value={form.presentAddress} onChange={(e) => updateField('presentAddress', e.target.value)} className="form-input resize-none" />
          </Field>
          <Field label="Permanent Address">
            <textarea rows="4" value={form.permanentAddress} readOnly className="form-input resize-none bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
        </div>

        <SectionDivider />
        <SectionTitle>Academic Information</SectionTitle>
        <div className="mt-5 grid md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5">
          <Field label="Registration Number" required>
            <input value={profile.registrationNo ?? ''} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Session" required>
            <input value={profile.sessionYear ?? ''} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Degree">
            <input value={profile.degree ?? ''} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="School">
            <input value={profile.school ?? ''} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
          <Field label="Department Code" required>
            <input value={profile.departmentCode ?? ''} readOnly className="form-input bg-[#F3F6FA] cursor-not-allowed" />
          </Field>
        </div>

        <SectionDivider />
        <SectionTitle>Document Information</SectionTitle>
        <div className="mt-5 grid md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5">
          <Field label="Delivery Type" required>
            <select value={form.serviceTier} onChange={(e) => updateField('serviceTier', e.target.value)} required className="form-input">
              <option value="">Select delivery type</option>
              <option value="REGULAR">Normal (৳{pricing.rates.REGULAR})</option>
              <option value="URGENT">Express (৳{pricing.rates.URGENT})</option>
            </select>
          </Field>
          <Field label="Copies" required>
            <input
              type="number"
              min="1"
              max={pricing.maxCopies}
              step="1"
              value={form.copies}
              onChange={(e) => updateField('copies', e.target.value)}
              required
              className="form-input"
            />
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
              onChange={(e) => updateField('additionalDetails', e.target.value)}
              className="form-input resize-none"
              placeholder="Enter any additional details (optional)"
            />
          </Field>
        </div>

        <SectionDivider />
        <SectionTitle>Required Attachments</SectionTitle>
        <div className="mt-5 grid lg:grid-cols-2 gap-x-6 gap-y-6">
          <AttachmentField
            label="Certificate Scan Copy"
            required
            accept={PDF_TYPES}
            previous={previous.certificateScan}
            file={files.certificateScan}
            onChange={(file) => updateFile('certificateScan', file)}
            note="Upload a scanned copy of your Provisional/Original Certificate. Scan both sides, merge them into a single PDF and upload it. PDF only, max 10 MB."
          />
          <AttachmentField
            label="Gradesheet Scan Copy"
            required
            accept={PDF_TYPES}
            previous={previous.gradesheetScan}
            file={files.gradesheetScan}
            onChange={(file) => updateFile('gradesheetScan', file)}
            note="Merge all of your grade sheets into a single PDF and upload it. PDF only, max 10 MB."
          />
          <AttachmentField
            label="Photo"
            required
            accept={IMAGE_TYPES}
            previous={previous.photo}
            file={files.photo}
            onChange={(file) => updateFile('photo', file)}
            note="JPG or PNG, max 10 MB."
          />
          <AttachmentField
            label="Signature"
            required
            accept={IMAGE_TYPES}
            previous={previous.signature}
            file={files.signature}
            onChange={(file) => updateFile('signature', file)}
            note="JPG or PNG, max 10 MB."
          />
        </div>

        <SectionDivider />
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <SectionTitle>Nominee Information</SectionTitle>
            <p className="mt-1 text-sm text-muted">Select “Yes” to add nominee information. All nominee fields will become required.</p>
          </div>
          <div className="inline-flex rounded-xl border border-[#DDE6F3] bg-[#F7F9FC] p-1 self-start">
            <ToggleButton selected={form.hasNominee} onClick={() => updateField('hasNominee', true)}>Yes</ToggleButton>
            <ToggleButton selected={!form.hasNominee} onClick={() => updateField('hasNominee', false)}>No</ToggleButton>
          </div>
        </div>

        {form.hasNominee && (
          <div className="mt-5 space-y-6">
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5">
              <Field label="Nominee Name" required>
                <input value={form.nomineeName} onChange={(e) => updateField('nomineeName', e.target.value)} required className="form-input" placeholder="Enter nominee name" />
              </Field>
              <Field label="Nominee Phone" required>
                <input value={form.nomineePhone} onChange={(e) => updateField('nomineePhone', e.target.value)} required className="form-input" placeholder="Enter nominee phone" />
              </Field>
              <Field label="Nominee Email" required>
                <input type="email" value={form.nomineeEmail} onChange={(e) => updateField('nomineeEmail', e.target.value)} required className="form-input" placeholder="Enter nominee email" />
              </Field>
            </div>

            <AttachmentField
              label="Nominee Photo"
              required
              accept={IMAGE_TYPES}
              previous={previous.nomineePhoto}
              file={files.nomineePhoto}
              onChange={(file) => updateFile('nomineePhoto', file)}
              note="JPG or PNG, max 10 MB."
            />

            <div className="max-w-[460px]">
              <Field label="ID document type" required>
                <select value={form.nomineeIdType} onChange={(e) => updateField('nomineeIdType', e.target.value)} required className="form-input">
                  <option value="Student ID">Student ID</option>
                  <option value="NID">NID</option>
                </select>
              </Field>
            </div>

            <AttachmentField
              label="ID document file"
              required
              accept={ID_TYPES}
              previous={previous.nomineeId}
              file={files.nomineeId}
              onChange={(file) => updateFile('nomineeId', file)}
              note="JPG, PNG or PDF, max 10 MB."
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