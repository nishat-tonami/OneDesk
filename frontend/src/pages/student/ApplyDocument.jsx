import { ArrowRight, FileText, GraduationCap, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'

const documents = [
  { id: 'certificate', title: 'Certificate', description: 'Submit a request for an official academic certificate.', icon: GraduationCap },
  { id: 'transcript', title: 'Transcript', description: 'Request an official academic transcript.', icon: FileText },
  { id: 'grade-sheet', title: 'Grade Sheet', description: 'Request a grade sheet for a completed semester.', icon: FileText },
]

export default function ApplyDocument() {
  const navigate = useNavigate()

  return (
    <StudentPageShell
      eyebrow="Student Portal"
      title="Apply for a Document"
      description="Choose the document you need. Each option follows its own application process."
    >
      <section>
        <div className="grid md:grid-cols-3 gap-5">
          {documents.map(({ id, title, description, icon: Icon }) => (
            <button key={id} type="button" onClick={() => navigate(`/student/apply/${id}`)} className="group text-left min-h-[250px] rounded-[24px] border border-[#E2EAF5] bg-white p-6 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_45px_rgba(45,104,196,0.10)] transition-all">
              <span className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors"><Icon size={23} /></span>
              <h2 className="mt-6 text-xl font-black text-ink">{title}</h2>
              <p className="mt-2.5 text-sm leading-6 text-muted">{description}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-primary">Start Application <ArrowRight size={15} /></span>
            </button>
          ))}
        </div>
      </section>

      <div className="my-10 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#D9E1EA]" />
      </div>

      <section>
        <div className="mb-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-primary">Clearance</p>
          <h2 className="mt-1 text-2xl font-black text-ink">Clearance Application</h2>
          <p className="mt-2 text-sm text-muted">Apply for the clearance required before eligible document requests can proceed.</p>
        </div>
        <button type="button" onClick={() => navigate('/student/apply/clearance')} className="group w-full md:max-w-[520px] text-left rounded-[24px] border border-[#E2EAF5] bg-white p-6 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_45px_rgba(45,104,196,0.10)] transition-all">
          <span className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center"><ShieldCheck size={23} /></span>
          <h3 className="mt-5 text-xl font-black text-ink">Apply for Clearance</h3>
          <p className="mt-2 text-sm leading-6 text-muted">Submit your clearance information for review by the responsible university offices.</p>
          <span className="mt-7 inline-flex items-center gap-2 text-sm font-extrabold text-primary">Start Clearance Application <ArrowRight size={15} /></span>
        </button>
      </section>
    </StudentPageShell>
  )
}
