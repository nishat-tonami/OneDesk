import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import StudentPageShell from '../../../components/student/StudentPageShell.jsx'
import { mockStudent } from '../../../data/mockData.js'
import { createMockRequest } from '../../../services/mockRequestStore.js'

export default function ClearanceApplication({ embedded = false }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState(mockStudent.email)
  const [phone, setPhone] = useState(mockStudent.phone)
  const [submitted, setSubmitted] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()
    const request = createMockRequest('Clearance', {
      purpose: 'Certificate Clearance',
      remarks: mockStudent.permanentAddress,
    })
    setSubmitted(request)
  }

  if (submitted) {
    return (
      <StudentPageShell
        eyebrow="Document Applications"
        title="Clearance Application Submitted"
        description="Your clearance request has been recorded successfully."
      >
        <section className="max-w-[760px] rounded-[20px] border border-[#DCE8E2] bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-black text-ink">Application submitted successfully</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Your clearance request is now in the administrative workflow. After approval, you can apply for certificates without repeating clearance.
          </p>
          <div className="mt-6 rounded-2xl bg-[#F7F9FC] border border-[#E4EAF3] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#8A96A5]">Request ID</p>
            <p className="mt-1 font-extrabold text-ink">{submitted.id}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(embedded ? '/student/apply/certificate/form' : '/student/requests')}
            className="mt-6 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold"
          >
            View My Requests
          </button>
        </section>
      </StudentPageShell>
    )
  }

  return (
    <StudentPageShell
      eyebrow="Document Applications"
      title="Apply for Clearance"
      description="Provide the information required to initiate your clearance request."
    >
      <section className="rounded-[10px] border border-[#E2EAF5] bg-white p-6 sm:p-7">
        <h2 className="text-xl sm:text-2xl font-black text-ink pb-4 border-b border-[#E4EAF3]">Personal Information</h2>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid md:grid-cols-2 gap-5">
            <Field label="Full Name" required>
              <input
                value={mockStudent.name.toUpperCase()}
                readOnly
                aria-readonly="true"
                className="form-input bg-[#F0F4F8] cursor-not-allowed"
              />
            </Field>
            <Field label="Registration No" required>
              <input
                value={mockStudent.id}
                readOnly
                aria-readonly="true"
                className="form-input bg-[#F0F4F8] cursor-not-allowed"
              />
            </Field>
            <Field label="Email" required>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="form-input" />
            </Field>
            <Field label="Phone" required>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} required className="form-input" />
            </Field>
            <Field label="Department Code" required>
              <input value={mockStudent.departmentCode} readOnly className="form-input bg-[#F0F4F8] cursor-not-allowed" />
            </Field>
            <Field label="School">
              <input value={mockStudent.school} readOnly className="form-input bg-[#F0F4F8] cursor-not-allowed" />
            </Field>
          </div>

          <Field label="Permanent Address">
            <textarea
              value={mockStudent.permanentAddress}
              readOnly
              aria-readonly="true"
              rows="4"
              className="form-input resize-none bg-[#F0F4F8] cursor-not-allowed"
            />
          </Field>

          <div className="pt-4 border-t border-[#E4EAF3] flex justify-end gap-3">
            <button type="button" onClick={() => navigate('/student/apply')} className="px-5 py-3 rounded-xl border border-[#DDE6F3] bg-white text-[#536176] text-sm font-extrabold">
              Go Back
            </button>
            <button type="submit" className="px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold hover:bg-primary-dark transition-colors">
              Submit Application
            </button>
          </div>
        </form>
      </section>
    </StudentPageShell>
  )
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="text-sm sm:text-base font-medium text-ink">
        {label} {required && <span className="text-[#E32643]">*</span>}
      </span>
      <div className="mt-2">{children}</div>
    </label>
  )
}
