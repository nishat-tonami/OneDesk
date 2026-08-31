import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Info,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import StatusBadge from '../../components/student/StatusBadge.jsx'
import { getMockRequests } from '../../services/mockRequestStore.js'

function prettyDeliveryType(value) {
  if (!value) return ''
  const normalized = String(value).toLowerCase()
  if (normalized === 'normal') return 'Normal'
  if (normalized === 'express') return 'Express'
  return value
}

function ApplicationStatusBar({ request }) {
  const stages = [
    { key: 'submitted', name: 'Submitted', status: 'completed' },
    { key: 'progress', name: 'In Progress', status: 'current' },
    { key: 'ready', name: 'Ready for Delivery', status: 'pending' },
    { key: 'delivered', name: 'Delivered', status: 'pending' },
  ]
  const isRejected = request.status === 'Rejected'
  const firstIncompleteIndex = stages.findIndex((stage) => stage.status !== 'completed')
  const rejectedIndex = isRejected
    ? Math.max(firstIncompleteIndex, 0)
    : -1

  return (
    <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-ink">Processing Progress</h2>
        </div>
      </div>

      <div
        className="mt-7 grid gap-0"
        style={{ gridTemplateColumns: `repeat(${Math.max(stages.length, 1)}, minmax(0, 1fr))` }}
      >
        {stages.map((stage, index) => {
          const completed = stage.status === 'completed'
          const current = stage.status === 'current'
          const rejected = index === rejectedIndex

          return (
            <div key={stage.key || `${stage.name}-${index}`} className="min-w-0">
              <div className="flex items-center">
                <span
                  className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 ${
                    rejected
                      ? 'bg-[#FFF0F0] border-[#D85B5B] text-[#B24747]'
                      : completed
                        ? 'bg-primary border-primary text-white'
                        : current
                          ? 'bg-white border-primary text-primary ring-4 ring-primary/10'
                          : 'bg-white border-[#DCE4EE] text-[#8B97A6]'
                  }`}
                >
                  {rejected ? (
                    <X size={15} strokeWidth={3} />
                  ) : completed ? (
                    <Check size={15} strokeWidth={3} />
                  ) : (
                    <span className="text-[11px] font-black">{index + 1}</span>
                  )}
                </span>

                {index < stages.length - 1 && (
                  <span
                    className={`h-[3px] flex-1 ${
                      completed
                        ? 'bg-primary'
                        : rejected
                          ? 'bg-[#F2CACA]'
                          : 'bg-[#E3E9F1]'
                    }`}
                  />
                )}
              </div>

              <div className="mt-2 pr-2">
                <p
                  className={`text-[11px] leading-4 font-extrabold ${
                    rejected
                      ? 'text-[#B24747]'
                      : current
                        ? 'text-primary'
                        : completed
                          ? 'text-ink'
                          : 'text-[#7F8B9A]'
                  }`}
                  title={stage.name}
                >
                  {stage.name}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {isRejected && (
        <div className="mt-6 rounded-2xl border border-[#F2CACA] bg-[#FFF7F7] px-4 py-3.5">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[#B24747]" />
            <div>
              <p className="text-xs font-black text-[#A33E3E]">Application Rejected</p>
              <p className="mt-1 text-xs leading-5 text-[#7E5555]">
                {request.rejectionReason || 'This application has been rejected.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function ClearancePanel({ request }) {
  const units = request.clearanceUnits || []
  const cleared = units.filter((unit) => ['cleared', 'no-due'].includes(unit.status)).length

  return (
    <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
            Clearance Offices
          </p>
          <h2 className="mt-1 text-lg font-black text-ink">Office Status</h2>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-primary-soft text-primary text-xs font-extrabold">
          {cleared}/{units.length} Cleared
        </span>
      </div>

      <div className="mt-5 space-y-2.5">
        {units.map((unit) => {
          const isCleared = ['cleared', 'no-due'].includes(unit.status)
          const isDue = ['rejected', 'due'].includes(unit.status)
          const isReturned = ['returned', 'edit-requested'].includes(unit.status)

          return (
            <div
              key={unit.key || unit.name}
              className="rounded-2xl border border-[#E5EBF3] px-4 py-3.5 flex items-start gap-3"
            >
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isCleared
                    ? 'bg-[#E2F4E9] text-[#258357]'
                    : isDue
                      ? 'bg-[#FCE3E3] text-[#B24747]'
                      : isReturned
                        ? 'bg-[#FCEFD8] text-[#A46516]'
                        : 'bg-[#EDF2F7] text-[#788698]'
                }`}
              >
                {isCleared ? <Check size={15} strokeWidth={3} /> : <Clock3 size={14} />}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-ink">{unit.name}</p>
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-[0.08em] ${
                      isDue ? 'text-[#B24747]' : isCleared ? 'text-[#258357]' : 'text-muted'
                    }`}
                  >
                    {unit.status === 'no-due'
                      ? 'No Due'
                      : unit.status === 'edit-requested'
                        ? 'Edit Requested'
                        : unit.status === 'locked'
                          ? 'Waiting'
                          : unit.status || 'Pending'}
                  </span>
                </div>

                {isDue && (unit.dueReason || unit.remarks) && (
                  <p className="mt-1.5 text-xs leading-5 text-[#9B4A4A]">
                    {unit.dueReason || unit.remarks}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function RequestDetails() {
  const navigate = useNavigate()
  const { requestId } = useParams()
  const request = getMockRequests().find((item) => item.id === requestId)

  if (!request) {
    return (
      <StudentPageShell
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

  const isClearance = request.documentType === 'Clearance'
  const isEditRequested = request.status === 'Edit Requested'

  function openEditApplication() {
    const routes = {
      'Certificate': '/student/apply/certificate/form',
      'Transcript': '/student/apply/transcript/form',
      'Grade Sheet': '/student/apply/grade-sheet/form',
    }

    navigate(`/student/edit-request/${request.id}`, {
      state: {
        editRequestId: request.id,
        existingApplicationData: request.applicationData,
      },
    })
  }

  return (
    <StudentPageShell
      title="Request Details"
      description="View request information and track its current processing status."
    >
      <button
        type="button"
        onClick={() => navigate('/student/requests')}
        className="mb-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary"
      >
        <ArrowLeft size={16} />
        Back to My Requests
      </button>

      <div className="space-y-5">
        <ApplicationStatusBar request={request} />

        <div className={`grid gap-5 ${isClearance ? 'xl:grid-cols-[1.1fr_0.9fr]' : ''}`}>
          <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#EDF1F6]">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    {isClearance ? <ShieldCheck size={22} /> : <FileText size={22} />}
                  </span>

                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                      {request.id}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <h2 className="text-2xl font-black text-ink">
                        {isClearance ? 'University Clearance' : request.documentType}
                      </h2>
                    </div>
                    <p className="mt-2 text-sm text-muted">Applied on {request.submittedAt}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Application Type
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {isClearance ? 'Clearance' : request.documentType}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Current Stage
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {request.currentStage || 'Submitted'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Apply Date
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">{request.submittedAt}</p>
                </div>

                {!isClearance && request.deliveryType && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                      Delivery Type
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink">
                      {prettyDeliveryType(request.deliveryType)}
                    </p>
                  </div>
                )}

                {!isClearance && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                      Expected Delivery Date
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink">
                      {request.status === 'Collected'
                        ? 'Completed'
                        : request.expectedDeliveryDate || 'Not available yet'}
                    </p>
                  </div>
                )}

                {request.semester && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                      Semester
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink">{request.semester}</p>
                  </div>
                )}

                {request.certificateType && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                      Certificate Type
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink">{request.certificateType}</p>
                  </div>
                )}

                {request.copies && !isClearance && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                      Copies
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink">{request.copies}</p>
                  </div>
                )}

                {request.purpose && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                      Purpose
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink">{request.purpose}</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {isClearance && <ClearancePanel request={request} />}
        </div>

        {isEditRequested && (
          <section className="rounded-[24px] bg-[#FFF8EC] border border-[#F2DFC1] p-5">
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-black text-[#8B5B16]">Edit Requested by Officer</h3>
                <p className="mt-2 text-xs leading-6 text-[#7C6849]">
                  {request.editRequestReason || 'An officer has requested corrections in this application.'}
                </p>
              </div>
              <button type="button" onClick={openEditApplication} className="self-start px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold hover:bg-primary-dark">
                Edit Application
              </button>
            </div>
          </section>
        )}

        {request.status === 'Action Required' && (
          <section className="rounded-[24px] bg-[#FFF8EC] border border-[#F2DFC1] p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-[#A46516] mt-0.5" />
              <div>
                <h3 className="text-sm font-black text-[#8B5B16]">Student Action Required</h3>
                <p className="mt-2 text-xs leading-6 text-[#7C6849]">
                  {request.actionMessage || 'An officer has requested a correction. Update the requested information and resubmit the application.'}
                </p>
              </div>
            </div>
          </section>
        )}

        {request.status === 'Ready for Collection' && (
          <section className="rounded-[24px] bg-[#EAF8F0] border border-[#CDE8D9] p-5">
            <div className="flex items-start gap-3">
              <Info size={20} className="text-[#258357] mt-0.5" />
              <div>
                <h3 className="text-sm font-black text-[#276D4C]">Ready for Collection</h3>
                <p className="mt-2 text-xs leading-6 text-[#4E7663]">
                  Processing is complete. Please collect the document from the designated university delivery counter during office hours.
                </p>
              </div>
            </div>
          </section>
        )}

        {request.status === 'Cleared' && (
          <section className="rounded-[24px] bg-[#EAF8F0] border border-[#CDE8D9] p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck size={20} className="text-[#258357] mt-0.5" />
              <div>
                <h3 className="text-sm font-black text-[#276D4C]">Clearance Completed</h3>
                <p className="mt-2 text-xs leading-6 text-[#4E7663]">
                  All required offices have cleared this request. The student is eligible to proceed with a certificate application.
                </p>
              </div>
            </div>
          </section>
        )}

        <section className="rounded-[20px] border border-[#E2EAF5] bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <CalendarDays size={18} className="text-primary" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                Application Date
              </p>
              <p className="mt-0.5 text-sm font-extrabold text-ink">{request.submittedAt}</p>
            </div>
          </div>
        </section>
      </div>
    </StudentPageShell>
  )
}
