import {
  Check,
  Circle,
  Clock3,
  FileText,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import StatusBadge from '../../components/student/StatusBadge.jsx'
import { getMockRequests } from '../../services/mockRequestStore.js'

const filters = [
  'All',
  'In Progress',
  'Ready for Collection',
  'Cleared',
  'Collected',
  'Action Required',
  'Rejected',
]

function DocumentProgressLine({ stages }) {
  return (
    <div className="overflow-x-auto pb-1">
      <div
        className="grid min-w-[860px] gap-1.5"
        style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}
      >
        {stages.map((stage, index) => {
          const completed = stage.status === 'completed'
          const current = stage.status === 'current'

          return (
            <div key={stage.key || `${stage.name}-${index}`}>
              <div className="flex items-center">
                <span
                  className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                    completed
                      ? 'bg-primary text-white'
                      : current
                        ? 'bg-primary text-white ring-4 ring-primary/10'
                        : 'bg-[#E9EEF5] text-[#8D99A8]'
                  }`}
                >
                  {completed ? <Check size={13} strokeWidth={3} /> : index + 1}
                </span>

                {index < stages.length - 1 && (
                  <span
                    className={`h-[2px] flex-1 ${
                      completed ? 'bg-primary' : 'bg-[#E2E8F0]'
                    }`}
                  />
                )}
              </div>

              <p
                className={`mt-2 pr-2 text-[10px] leading-4 font-bold ${
                  current ? 'text-primary' : 'text-[#718096]'
                }`}
              >
                {stage.name}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ClearanceProgress({ request }) {
  const units = request.clearanceUnits || []
  const cleared = units.filter((unit) => ['cleared', 'no-due'].includes(unit.status)).length
  const total = units.length
  const progress = total ? Math.round((cleared / total) * 100) : 0

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-xs font-black text-ink">Clearance Progress</p>
          <p className="mt-1 text-[11px] text-muted">
            Six offices review in parallel; Department clearance is completed last.
          </p>
        </div>
        <p className="text-xs font-extrabold text-primary">
          {cleared} / {total} Cleared
        </p>
      </div>

      <div className="mt-3 h-2 rounded-full bg-[#EAF0F7] overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
        {units.map((unit) => {
          const isCleared = ['cleared', 'no-due'].includes(unit.status)
          const isRejected = ['rejected', 'due'].includes(unit.status)
          const isReturned = ['returned', 'edit-requested'].includes(unit.status)
          const isLocked = unit.status === 'locked'

          return (
            <div
              key={unit.key || unit.name}
              className={`rounded-xl border px-3 py-3 ${
                isCleared
                  ? 'border-[#CFE8DA] bg-[#F3FBF6]'
                  : isRejected
                    ? 'border-[#F3CCCC] bg-[#FFF7F7]'
                    : isReturned
                      ? 'border-[#F2DFC1] bg-[#FFF9EF]'
                      : isLocked
                        ? 'border-[#E3E7EC] bg-[#F5F7FA]'
                        : 'border-[#E3EAF4] bg-[#F9FBFD]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    isCleared
                      ? 'bg-[#DFF3E7] text-[#258357]'
                      : isRejected
                        ? 'bg-[#FCE3E3] text-[#B24747]'
                        : isReturned
                          ? 'bg-[#FCEFD8] text-[#A46516]'
                          : isLocked
                            ? 'bg-[#ECEFF3] text-[#8994A1]'
                            : 'bg-[#EAF0F7] text-[#7F8B99]'
                  }`}
                >
                  {isCleared ? (
                    <Check size={13} strokeWidth={3} />
                  ) : unit.status === 'pending' ? (
                    <Clock3 size={12} />
                  ) : (
                    <Circle size={11} />
                  )}
                </span>

                <div className="min-w-0">
                  <p className="text-[11px] leading-4 font-extrabold text-ink">
                    {unit.name}
                  </p>
                  <p className="mt-1 text-[10px] capitalize text-muted">
                    {unit.status === 'no-due' ? 'No Due' : unit.status === 'edit-requested' ? 'Edit Requested' : unit.status === 'locked' ? 'Waiting' : unit.status || 'Pending'}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function MyRequests() {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState('All')
  const [query, setQuery] = useState('')
  const allRequests = getMockRequests()

  const filteredRequests = useMemo(() => {
    return allRequests.filter((request) => {
      const matchesFilter =
        activeFilter === 'All' || request.status === activeFilter

      const clearanceText = (request.clearanceUnits || [])
        .map((unit) => `${unit.name} ${unit.role || ''} ${unit.status || ''}`)
        .join(' ')

      const stageText = (request.stages || [])
        .map((stage) => `${stage.name} ${stage.role || ''}`)
        .join(' ')

      const text = `${request.id} ${request.documentType} ${request.currentStage} ${request.currentRole || ''} ${request.purpose || ''} ${clearanceText} ${stageText}`.toLowerCase()
      const matchesSearch = text.includes(query.toLowerCase())

      return matchesFilter && matchesSearch
    })
  }, [activeFilter, query, allRequests])

  return (
    <StudentPageShell
      eyebrow="Student Portal"
      title="My Requests"
      description="Track clearance approvals and follow each academic document through the university processing workflow."
    >
      <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#EDF1F6]">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                    activeFilter === filter
                      ? 'bg-primary text-white'
                      : 'bg-[#F5F8FD] text-[#66758A] hover:text-primary'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="relative w-full xl:w-[320px]">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A96A5]"
              />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search request, stage or office..."
                className="w-full h-11 rounded-xl border border-[#DDE6F3] bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/8 transition"
              />
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {filteredRequests.length === 0 ? (
            <div className="py-14 text-center">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center">
                <FileText size={22} />
              </div>
              <p className="mt-4 font-extrabold text-ink">No requests found</p>
              <p className="mt-1 text-sm text-muted">
                Try another filter or search term.
              </p>
            </div>
          ) : (
            filteredRequests.map((request) => {
              const isClearance = request.documentType === 'Clearance'

              return (
                <article
                  key={request.id}
                  className="rounded-[20px] border border-[#E3EAF4] p-5 hover:border-primary/25 hover:shadow-[0_12px_35px_rgba(45,104,196,0.08)] transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                    <div className="flex items-start gap-4">
                      <span className="w-11 h-11 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                        {isClearance ? <ShieldCheck size={20} /> : <FileText size={20} />}
                      </span>

                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="text-base font-black text-ink">
                            {isClearance ? 'University Clearance' : request.documentType}
                          </h2>
                          <StatusBadge status={request.status} />
                        </div>

                        <p className="mt-1 text-xs text-muted">
                          {request.id} • Submitted {request.submittedAt}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8A96A5]">
                              Current stage
                            </p>
                            <p className="mt-1 text-sm font-bold text-ink">
                              {request.currentStage}
                            </p>
                          </div>

                          {!isClearance && request.currentRole && (
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8A96A5]">
                                Handled by
                              </p>
                              <p className="mt-1 text-sm font-bold text-ink">
                                {request.currentRole}
                              </p>
                            </div>
                          )}

                          <div>
                            <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8A96A5]">
                              Purpose
                            </p>
                            <p className="mt-1 text-sm font-bold text-ink">
                              {request.purpose || 'General'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/student/requests/${request.id}`)}
                      className="inline-flex items-center justify-center gap-2 self-start px-4 py-2.5 rounded-xl border border-[#DDE6F3] bg-white text-xs font-extrabold text-primary hover:bg-primary-soft transition-colors"
                    >
                      View Details
                    </button>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#EDF1F6]">
                    {isClearance ? (
                      <ClearanceProgress request={request} />
                    ) : (
                      <DocumentProgressLine stages={request.stages || []} />
                    )}
                  </div>
                </article>
              )
            })
          )}
        </div>
      </section>
    </StudentPageShell>
  )
}
