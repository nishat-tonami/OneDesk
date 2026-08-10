import {
  Bell,
  CalendarDays,
  Info,
  Megaphone,
  ShieldAlert,
} from 'lucide-react'
import { useState } from 'react'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import { notices } from '../../data/mockData.js'

const iconByType = {
  info: Info,
  notice: Megaphone,
  reminder: ShieldAlert,
}

const badgeByType = {
  info: 'bg-[#EEF4FF] text-primary',
  notice: 'bg-[#F0F2FF] text-[#6257B6]',
  reminder: 'bg-[#FFF5E8] text-[#A46C19]',
}

export default function Notices() {
  const [filter, setFilter] = useState('All')

  const visibleNotices =
    filter === 'All'
      ? notices
      : notices.filter((notice) => notice.type === filter.toLowerCase())

  return (
    <StudentPageShell
      eyebrow="Student Portal"
      title="Notices"
      description="View administrative notices and updates related to academic document requisition and collection."
    >
      <div className="grid xl:grid-cols-[1fr_300px] gap-5">
        <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
          <div className="px-5 sm:px-6 py-5 border-b border-[#EDF1F6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold text-ink">
                All Notices
              </p>
              <p className="mt-1 text-xs text-muted">
                {visibleNotices.length} notice{visibleNotices.length === 1 ? '' : 's'} shown
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', 'Info', 'Notice', 'Reminder'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold ${
                    filter === item
                      ? 'bg-primary text-white'
                      : 'bg-[#F5F8FD] text-[#66758A]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            {visibleNotices.map((notice) => {
              const Icon = iconByType[notice.type] || Bell

              return (
                <article
                  key={notice.id}
                  className="rounded-[20px] border border-[#E3EAF4] p-5"
                >
                  <div className="flex items-start gap-4">
                    <span className="w-11 h-11 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                      <Icon size={20} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.08em] ${
                              badgeByType[notice.type] || badgeByType.info
                            }`}
                          >
                            {notice.type}
                          </span>

                          <h2 className="mt-3 text-base font-black text-ink">
                            {notice.title}
                          </h2>
                        </div>

                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#7F8C9C]">
                          <CalendarDays size={14} />
                          {notice.date}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-7 text-muted">
                        {notice.message}
                      </p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-[24px] bg-primary text-white p-5">
            <Bell size={22} />

            <h2 className="mt-5 text-lg font-black">
              Stay updated
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/70">
              Important request and collection updates will appear here once
              the backend notification system is connected.
            </p>
          </section>

          <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5">
            <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
              Notice Summary
            </p>

            <div className="mt-5 space-y-4">
              {['Info', 'Notice', 'Reminder'].map((type) => {
                const count = notices.filter(
                  (notice) => notice.type === type.toLowerCase(),
                ).length

                return (
                  <div
                    key={type}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm font-bold text-[#536176]">
                      {type}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-primary-soft text-primary flex items-center justify-center text-xs font-black">
                      {count}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        </aside>
      </div>
    </StudentPageShell>
  )
}
