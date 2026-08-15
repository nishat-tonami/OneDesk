import { AlertCircle, ArrowLeft, Clock3, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import StudentPageShell from '../../../components/student/StudentPageShell.jsx'
import { mockStudent } from '../../../data/mockData.js'
import { getCertificateClearanceStatus } from '../../../services/clearanceEligibility.js'
import DocumentInstructions from './DocumentInstructions.jsx'

export default function ClearanceRequired() {
  const navigate = useNavigate()
  const clearance = getCertificateClearanceStatus(mockStudent.id)

  if (clearance.eligible) {
    return <DocumentInstructions type="certificate" />
  }

  const pending = clearance.state === 'pending'

  return (
    <StudentPageShell
      eyebrow="Document Applications"
      title="Certificate"
      description="Certificate applications become available after the required clearance is completed."
    >
      <section className="rounded-[16px] border border-[#E2EAF5] bg-white p-5 sm:p-6">
        <div className={`rounded-xl border px-5 py-4 ${pending ? 'border-[#F2C56B] bg-[#FFF9E8] text-[#8A5A00]' : 'border-[#FF7184] bg-[#FFF0F2] text-[#E32643]'}`}>
          <div className="flex items-start gap-3">
            {pending ? <Clock3 size={22} className="mt-0.5 shrink-0" /> : <AlertCircle size={22} className="mt-0.5 shrink-0" />}
            <div>
              <h2 className="font-extrabold">{pending ? 'Clearance In Progress' : 'Clearance Required'}</h2>
              <p className="mt-1 text-sm leading-6">
                {pending
                  ? `Your clearance request is currently being processed (${clearance.label}). The Certificate application will unlock automatically after the clearance is approved.`
                  : 'You must complete the university clearance process before you can open and submit a Certificate application.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {!pending && (
                  <button
                    type="button"
                    onClick={() => navigate('/student/apply/clearance')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-extrabold hover:bg-primary-dark transition-colors"
                  >
                    <ShieldCheck size={16} />
                    Apply for Clearance
                  </button>
                )}
                {pending && (
                  <button
                    type="button"
                    onClick={() => navigate('/student/requests')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-extrabold hover:bg-primary-dark transition-colors"
                  >
                    View My Requests
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/student/apply')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-primary/25 bg-white text-primary text-sm font-extrabold hover:bg-primary-soft transition-colors"
                >
                  <ArrowLeft size={15} />
                  Go Back
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </StudentPageShell>
  )
}
