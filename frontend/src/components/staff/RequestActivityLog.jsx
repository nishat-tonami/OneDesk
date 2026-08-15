import {
  ArrowRight,
  Building2,
  CalendarClock,
  History,
  UserRound,
  X,
} from 'lucide-react'
import { useState } from 'react'

function formatTimestamp(value) {
  if (!value) return '—'

  const parsed = Date.parse(value)
  if (Number.isNaN(parsed)) return value

  return new Date(parsed).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function actionClass(action = '') {
  const normalized = action.toLowerCase()
  if (normalized.includes('reject')) return 'border-[#F2C7C7] bg-[#FFF1F1] text-[#B13A3A]'
  if (normalized.includes('edit')) return 'border-[#C7D8F4] bg-[#EEF4FF] text-[#2D68C4]'
  if (normalized.includes('send')) return 'border-[#DDE3EA] bg-[#F4F6F9] text-[#596575]'
  if (normalized.includes('accept') || normalized.includes('sign') || normalized.includes('complete')) {
    return 'border-[#BFE5CD] bg-[#ECF8F0] text-[#287947]'
  }
  return 'border-[#D5E2F4] bg-[#F2F7FE] text-[#2D68C4]'
}

export default function RequestActivityLog({ request, className = '' }) {
  const [open, setOpen] = useState(false)
  const activities = Array.isArray(request?.activityLog) ? request.activityLog : []

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-[#BFD1EF] bg-white px-3.5 py-2.5 text-sm font-extrabold text-[#2D68C4] hover:bg-[#F3F7FE] ${className}`}
      >
        <History size={17} />
        See Activity
      </button>

      {open && (
        <div className="fixed inset-0 z-[70]">
          <button
            type="button"
            className="absolute inset-0 bg-[#0F2747]/20"
            onClick={() => setOpen(false)}
            aria-label="Close activity log"
          />

          <aside className="absolute right-0 top-0 flex h-full w-full max-w-[560px] flex-col border-l border-[#DCE6F3] bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E3EAF4] px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-[#2D68C4]">Request Activity</p>
                <h2 className="mt-1 text-xl font-black text-ink">Processing History</h2>
                <p className="mt-1 text-sm text-muted">
                  {request?.id} · {request?.documentType} · {request?.studentName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-[#DFE7F2] bg-white p-2 text-muted hover:bg-[#F6F8FB]"
                aria-label="Close activity log"
              >
                <X size={19} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {activities.length ? (
                <div className="space-y-4">
                  {activities.map((activity, index) => (
                    <div key={activity.id || `${activity.stage}-${index}`} className="relative pl-11">
                      {index < activities.length - 1 && (
                        <div className="absolute left-[17px] top-9 h-[calc(100%+12px)] w-px bg-[#DDE6F3]" />
                      )}
                      <div className="absolute left-0 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF2FD] text-xs font-black text-[#2D68C4] ring-4 ring-white">
                        {index + 1}
                      </div>

                      <div className="rounded-2xl border border-[#DFE7F2] bg-[#FBFCFE] p-4 sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-black uppercase tracking-[0.1em] text-muted">{activity.stage || 'Processing Stage'}</p>
                            <div className="mt-1 flex items-center gap-2">
                              <Building2 size={17} className="text-[#2D68C4]" />
                              <h3 className="text-base font-black text-ink">{activity.office || '—'}</h3>
                            </div>
                          </div>
                          <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-extrabold ${actionClass(activity.action)}`}>
                            {activity.action || 'Activity'}
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="flex items-start gap-2.5">
                            <UserRound size={16} className="mt-0.5 shrink-0 text-[#6D7A8A]" />
                            <div>
                              <p className="text-[11px] font-black uppercase tracking-[0.08em] text-muted">Handled By</p>
                              <p className="mt-0.5 text-sm font-extrabold text-ink">
                                {activity.officerName || 'Not assigned yet'}
                              </p>
                              {(activity.designation || activity.officerId) && (
                                <p className="mt-0.5 text-xs text-muted">
                                  {[activity.designation, activity.officerId].filter(Boolean).join(' · ')}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5">
                            <CalendarClock size={16} className="mt-0.5 shrink-0 text-[#6D7A8A]" />
                            <div>
                              <p className="text-[11px] font-black uppercase tracking-[0.08em] text-muted">Date & Time</p>
                              <p className="mt-0.5 text-sm font-extrabold text-ink">{formatTimestamp(activity.timestamp)}</p>
                            </div>
                          </div>
                        </div>

                        {(activity.fromOffice || activity.toOffice) && (
                          <div className="mt-4 rounded-xl border border-[#E1E9F4] bg-white px-4 py-3">
                            <p className="text-[11px] font-black uppercase tracking-[0.08em] text-muted">Movement</p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm font-bold text-ink">
                              <span>{activity.fromOffice || activity.office || '—'}</span>
                              <ArrowRight size={15} className="text-[#2D68C4]" />
                              <span>{activity.toOffice || activity.office || '—'}</span>
                            </div>
                          </div>
                        )}

                        {activity.remarks && (
                          <div className="mt-4">
                            <p className="text-[11px] font-black uppercase tracking-[0.08em] text-muted">Remarks</p>
                            <p className="mt-1 text-sm leading-6 text-ink">{activity.remarks}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#D9E3F0] bg-[#FAFCFF] px-5 py-10 text-center">
                  <History size={28} className="mx-auto text-[#7A91B1]" />
                  <p className="mt-3 text-sm font-extrabold text-ink">No activity has been recorded yet.</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
