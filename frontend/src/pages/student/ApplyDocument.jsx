import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  GraduationCap,
  Send,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import { documentTypes } from '../../data/mockData.js'
import { createMockRequest } from '../../services/mockRequestStore.js'

const iconMap = {
  certificate: GraduationCap,
  transcript: FileText,
  'grade-sheet': FileText,
}

export default function ApplyDocument() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState(null)
  const [purpose, setPurpose] = useState('')
  const [remarks, setRemarks] = useState('')
  const [semester, setSemester] = useState('7th Semester')
  const [certificateType, setCertificateType] = useState('Provisional Certificate')
  const [copies, setCopies] = useState(1)
  const [submitted, setSubmitted] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()

    const request = createMockRequest(selected.title, {
      purpose,
      remarks,
      semester,
      certificateType,
      copies,
    })

    setSubmitted(request)
  }

  if (submitted) {
    return (
      <StudentPageShell
        eyebrow="Student Portal"
        title="Request Submitted"
        description="Your mock document request has been added successfully."
      >
        <section className="max-w-[720px] rounded-[26px] border border-[#DCE8E2] bg-white p-6 sm:p-8">
          <span className="w-14 h-14 rounded-2xl bg-[#EAF8F0] text-[#258357] flex items-center justify-center">
            <CheckCircle2 size={27} />
          </span>

          <h2 className="mt-5 text-2xl font-black text-ink">
            Application submitted successfully
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            The request is currently marked as Submitted. You can now follow it
            from the My Requests page.
          </p>

          <div className="mt-6 rounded-2xl bg-[#F7F9FC] border border-[#E4EAF3] p-5 grid sm:grid-cols-2 gap-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8A96A5]">
                Request ID
              </p>
              <p className="mt-1 font-extrabold text-ink">
                {submitted.id}
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8A96A5]">
                Document
              </p>
              <p className="mt-1 font-extrabold text-ink">
                {submitted.documentType}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => navigate('/student/requests')}
              className="px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold"
            >
              View My Requests
            </button>

            <button
              type="button"
              onClick={() => {
                setSelected(null)
                setSubmitted(null)
                setPurpose('')
                setRemarks('')
              }}
              className="px-5 py-3 rounded-xl border border-[#DDE6F3] bg-white text-primary text-sm font-extrabold"
            >
              Submit Another Request
            </button>
          </div>
        </section>
      </StudentPageShell>
    )
  }

  return (
    <StudentPageShell
      eyebrow="Student Portal"
      title="Apply for a Document"
      description="Choose the document you need. Each option can follow a different administrative workflow."
    >
      {!selected ? (
        <div className="grid md:grid-cols-3 gap-5">
          {documentTypes.map((document) => {
            const Icon = iconMap[document.id]

            return (
              <button
                key={document.id}
                type="button"
                onClick={() => setSelected(document)}
                className="group text-left min-h-[250px] rounded-[24px] border border-[#E2EAF5] bg-white p-6 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_45px_rgba(45,104,196,0.10)] transition-all"
              >
                <span className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  <Icon size={23} />
                </span>

                <h2 className="mt-6 text-xl font-black text-ink">
                  {document.title}
                </h2>

                <p className="mt-2.5 text-sm leading-6 text-muted">
                  {document.description}
                </p>

                <span className="mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-primary">
                  Start Application
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <section className="max-w-[820px] rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
          <div className="px-5 sm:px-6 py-5 border-b border-[#EDF1F6] flex items-start gap-4">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="w-9 h-9 rounded-xl bg-[#F5F8FD] text-primary flex items-center justify-center shrink-0"
            >
              <ArrowLeft size={17} />
            </button>

            <div>
              <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
                New Application
              </p>
              <h2 className="mt-1 text-xl font-black text-ink">
                {selected.title} Request
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
            <label className="block">
              <span className="text-sm font-bold text-ink">
                Purpose of Request
              </span>
              <select
                value={purpose}
                onChange={(event) => setPurpose(event.target.value)}
                required
                className="mt-2 w-full h-12 rounded-xl border border-[#DDE6F3] bg-white px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/8"
              >
                <option value="">Select purpose</option>
                <option>Higher Studies</option>
                <option>Job Application</option>
                <option>Scholarship</option>
                <option>Official Use</option>
                <option>Personal Record</option>
                <option>Other</option>
              </select>
            </label>

            {selected.id === 'certificate' && (
              <label className="block">
                <span className="text-sm font-bold text-ink">
                  Certificate Type
                </span>
                <select
                  value={certificateType}
                  onChange={(event) => setCertificateType(event.target.value)}
                  className="mt-2 w-full h-12 rounded-xl border border-[#DDE6F3] bg-white px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/8"
                >
                  <option>Provisional Certificate</option>
                  <option>Original Certificate</option>
                </select>
              </label>
            )}

            {selected.id === 'grade-sheet' && (
              <label className="block">
                <span className="text-sm font-bold text-ink">
                  Semester
                </span>
                <select
                  value={semester}
                  onChange={(event) => setSemester(event.target.value)}
                  className="mt-2 w-full h-12 rounded-xl border border-[#DDE6F3] bg-white px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/8"
                >
                  {['1st Semester','2nd Semester','3rd Semester','4th Semester','5th Semester','6th Semester','7th Semester'].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            )}

            {selected.id === 'transcript' && (
              <label className="block">
                <span className="text-sm font-bold text-ink">
                  Number of Copies
                </span>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={copies}
                  onChange={(event) => setCopies(Number(event.target.value))}
                  className="mt-2 w-full h-12 rounded-xl border border-[#DDE6F3] bg-white px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/8"
                />
              </label>
            )}

            <label className="block">
              <span className="text-sm font-bold text-ink">
                Remarks
                <span className="font-normal text-muted"> (optional)</span>
              </span>
              <textarea
                rows="4"
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                placeholder="Add any relevant note for the processing office..."
                className="mt-2 w-full rounded-xl border border-[#DDE6F3] bg-white px-4 py-3 text-sm outline-none resize-none focus:border-primary focus:ring-4 focus:ring-primary/8"
              />
            </label>

            <div className="pt-2 flex flex-col sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-5 py-3 rounded-xl border border-[#DDE6F3] bg-white text-[#536176] text-sm font-extrabold"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold shadow-[0_10px_24px_rgba(45,104,196,0.20)]"
              >
                <Send size={16} />
                Submit Request
              </button>
            </div>
          </form>
        </section>
      )}
    </StudentPageShell>
  )
}
