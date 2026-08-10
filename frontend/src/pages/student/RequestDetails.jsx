import {
  ArrowLeft,
  CalendarDays,
  Check,
  FileText,
  Info,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import StatusBadge from '../../components/student/StatusBadge.jsx'
import { getMockRequests } from '../../services/mockRequestStore.js'

function Timeline({ stages }) {
  return (
    <div className="space-y-0">
      {stages.map((stage, index) => {
        const completed = stage.status === 'completed'
        const current = stage.status === 'current'

        return (
          <div key={`${stage.name}-${index}`} className="flex gap-4 min-h-[82px]">
            <div className="flex flex-col items-center">
              <span
                className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
                  completed
                    ? 'bg-primary text-white'
                    : current
                      ? 'bg-primary text-white ring-4 ring-primary/10'
                      : 'bg-[#E9EEF5] text-[#8B97A6]'
                }`}
              >
                {completed ? (
                  <Check size={17} strokeWidth={3} />
                ) : (
                  <span className="text-xs font-black">{index + 1}</span>
                )}
              </span>

              {index < stages.length - 1 && (
                <span
                  className={`w-px flex-1 my-1 ${
                    completed ? 'bg-primary/40' : 'bg-[#DFE5ED]'
                  }`}
                />
              )}
            </div>

            <div className="pt-1 pb-6">
              <p
                className={`text-sm font-extrabold ${
                  current ? 'text-primary' : 'text-ink'
                }`}
              >
                {stage.name}
              </p>

              <p className="mt-1 text-xs leading-5 text-muted">
                {completed
                  ? 'This stage has been completed.'
                  : current
                    ? 'Your request is currently at this stage.'
                    : 'This stage will begin after the previous step is completed.'}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function RequestDetails() {
  const navigate = useNavigate()
  const { requestId } = useParams()

  const request = getMockRequests().find(
    (item) => item.id === requestId,
  )

  if (!request) {
    return (
      <StudentPageShell
        eyebrow="Student Portal"
        title="Request Not Found"
        description="The request you are trying to view could not be found."
      >
        <button
          type="button"
          onClick={() => navigate('/student/requests')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold"
        >
          <ArrowLeft size={16} />
          Back to My Requests
        </button>
      </StudentPageShell>
    )
  }

  return (
    <StudentPageShell
      eyebrow="Student Portal"
      title="Request Details"
      description="View the full status and processing information for this document request."
    >
      <button
        type="button"
        onClick={() => navigate('/student/requests')}
        className="mb-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary"
      >
        <ArrowLeft size={16} />
        Back to My Requests
      </button>

      <div className="grid xl:grid-cols-[1.15fr_0.85fr] gap-5">
        <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-[#EDF1F6]">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex items-start gap-4">
                <span className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                  <FileText size={22} />
                </span>

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                    {request.id}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-black text-ink">
                      {request.documentType}
                    </h2>
                    <StatusBadge status={request.status} />
                  </div>

                  <p className="mt-2 text-sm text-muted">
                    Submitted on {request.submittedAt}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
              Request Information
            </p>

            <div className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Document Type
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">
                  {request.documentType}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Current Stage
                </p>
                <p className="mt-1 text-sm font-extrabold text-primary">
                  {request.currentStage}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Purpose
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">
                  {request.purpose || 'Not specified'}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Submitted
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">
                  {request.submittedAt}
                </p>
              </div>

              {request.semester && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Semester
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {request.semester}
                  </p>
                </div>
              )}

              {request.certificateType && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Certificate Type
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {request.certificateType}
                  </p>
                </div>
              )}

              {request.copies && request.documentType === 'Transcript' && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Copies
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {request.copies}
                  </p>
                </div>
              )}
            </div>

            {request.remarks && (
              <div className="mt-7 pt-6 border-t border-[#EDF1F6]">
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Remarks
                </p>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {request.remarks}
                </p>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5 sm:p-6">
            <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
              Processing Timeline
            </p>

            <h2 className="mt-1 text-lg font-black text-ink">
              Request Progress
            </h2>

            <div className="mt-6">
              <Timeline stages={request.stages} />
            </div>
          </section>

          {request.status === 'Ready for Collection' && (
            <section className="rounded-[24px] bg-[#EAF8F0] border border-[#CDE8D9] p-5">
              <div className="flex items-start gap-3">
                <Info size={20} className="text-[#258357] mt-0.5" />

                <div>
                  <h3 className="text-sm font-black text-[#276D4C]">
                    Ready for Collection
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-[#4E7663]">
                    Your document is ready. Please collect it from the responsible university office during office hours.
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5">
            <div className="flex items-center gap-3">
              <CalendarDays size={18} className="text-primary" />

              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Submitted Date
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">
                  {request.submittedAt}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </StudentPageShell>
  )
}
