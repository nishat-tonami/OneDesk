import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  FileCheck2,
  FileText,
  GraduationCap,
  Mail,
  Pencil,
  Plus,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Logo from '../../components/Logo.jsx'
import StudentSidebar from '../../components/student/StudentSidebar.jsx'
import StatusBadge from '../../components/student/StatusBadge.jsx'
import {
  dashboardStats,
  documentTypes,
  notices,
  requests,
} from '../../data/mockData.js'
import { getCurrentUser, logoutMockUser } from '../../services/mockAuth.js'

function getGreeting() {
  const hour = new Date().getHours()

  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function StatCard({ label, value, icon: Icon, accent = false }) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        accent
          ? 'border-primary/10 bg-primary text-white'
          : 'border-[#E2EAF5] bg-white'
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          accent
            ? 'bg-white/14 text-white'
            : 'bg-primary-soft text-primary'
        }`}
      >
        <Icon size={19} />
      </div>

      <p
        className={`mt-5 text-xs font-semibold ${
          accent ? 'text-white/65' : 'text-muted'
        }`}
      >
        {label}
      </p>

      <p
        className={`mt-1 text-3xl font-black ${
          accent ? 'text-white' : 'text-ink'
        }`}
      >
        {value}
      </p>
    </div>
  )
}

function CurrentRequestCard({ navigate }) {
  const currentRequest = requests.find(
    (request) => request.id === 'OD-2026-0148',
  )

  return (
    <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
            Current Request
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-black text-ink">
              {currentRequest.documentType}
            </h2>
            <StatusBadge status={currentRequest.status} />
          </div>

          <p className="mt-1 text-xs text-muted">
            {currentRequest.id} • Submitted {currentRequest.submittedAt}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(`/student/requests/${currentRequest.id}`)
          }
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary"
        >
          View details
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="mt-7">
        <p className="text-xs text-muted">
          Current stage
        </p>
        <p className="mt-1 font-extrabold text-ink">
          {currentRequest.currentStage}
        </p>
      </div>

      <div className="mt-7 grid grid-cols-4 gap-2">
        {currentRequest.stages.map((stage, index) => {
          const completed = stage.status === 'completed'
          const current = stage.status === 'current'

          return (
            <div key={stage.name} className="relative">
              <div className="flex items-center">
                <span
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${
                    completed
                      ? 'bg-primary text-white'
                      : current
                        ? 'bg-primary text-white ring-4 ring-primary/10'
                        : 'bg-[#E9EEF5] text-[#8D99A8]'
                  }`}
                >
                  {completed ? <Check size={15} strokeWidth={3} /> : index + 1}
                </span>

                {index < currentRequest.stages.length - 1 && (
                  <span
                    className={`h-[2px] flex-1 ${
                      completed ? 'bg-primary' : 'bg-[#E2E8F0]'
                    }`}
                  />
                )}
              </div>

              <p
                className={`mt-3 pr-2 text-[10px] sm:text-[11px] font-bold leading-4 ${
                  current ? 'text-primary' : 'text-[#697789]'
                }`}
              >
                {stage.name}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function StudentDashboard() {
  const navigate = useNavigate()
  const user = getCurrentUser()
  const [notificationOpen, setNotificationOpen] = useState(false)

  function handleLogout() {
    logoutMockUser()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#F5F8FD] lg:flex">
      <StudentSidebar onLogout={handleLogout} />

      <div className="flex-1 min-w-0">
        <header className="lg:hidden h-[72px] bg-white border-b border-[#E4EAF3] px-5 flex items-center justify-between">
          <Logo />

          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-extrabold text-primary"
          >
            Logout
          </button>
        </header>

        <main className="max-w-[1220px] mx-auto px-5 sm:px-7 lg:px-8 py-7 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">
            <div>
              <p className="text-sm text-muted">
                {getGreeting()},
              </p>

              <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-[-0.035em] text-ink">
                {user?.name}
              </h1>

              <p className="mt-2 text-sm text-muted">
                Here is what is happening with your document requests today.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setNotificationOpen((value) => !value)
                  }
                  className="relative w-11 h-11 rounded-xl border border-[#DEE6F1] bg-white text-primary flex items-center justify-center"
                  aria-label="Open notifications"
                >
                  <Bell size={18} />
                  <span className="absolute -right-0.5 -top-0.5 w-4 h-4 rounded-full bg-primary text-white text-[9px] font-black flex items-center justify-center">
                    {dashboardStats.unreadNotices}
                  </span>
                </button>

                {notificationOpen && (
                  <div className="absolute right-0 top-[52px] z-50 w-[340px] sm:w-[380px] rounded-2xl border border-[#DDE6F3] bg-white shadow-[0_20px_55px_rgba(33,72,130,0.18)] overflow-hidden">
                    <div className="px-4 py-4 border-b border-[#EDF1F6] flex items-center justify-between">
                      <div>
                        <p className="text-sm font-black text-ink">
                          Notifications
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {notices.length} recent updates
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate('/student/notices')}
                        className="text-xs font-extrabold text-primary"
                      >
                        View all
                      </button>
                    </div>

                    <div className="max-h-[360px] overflow-y-auto">
                      {notices.map((notice, index) => (
                        <button
                          key={notice.id}
                          type="button"
                          onClick={() => {
                            setNotificationOpen(false)
                            navigate('/student/notices')
                          }}
                          className="w-full text-left px-4 py-4 border-b border-[#F0F3F7] last:border-0 hover:bg-[#F8FAFD] transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-1 w-2 h-2 rounded-full bg-primary shrink-0" />

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-3">
                                <p className="text-xs font-extrabold text-ink">
                                  {notice.title}
                                </p>

                                {index === 0 && (
                                  <span className="px-2 py-0.5 rounded-full bg-primary-soft text-primary text-[9px] font-black">
                                    NEW
                                  </span>
                                )}
                              </div>

                              <p className="mt-1.5 text-[11px] leading-5 text-muted line-clamp-2">
                                {notice.message}
                              </p>

                              <p className="mt-2 text-[10px] font-bold text-[#8A96A5]">
                                {notice.date}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigate('/student/profile')}
                className="h-11 px-3.5 rounded-xl border border-[#DEE6F1] bg-white flex items-center gap-3"
              >
                <span className="w-7 h-7 rounded-lg bg-primary-soft text-primary flex items-center justify-center">
                  <UserRound size={15} />
                </span>

                <div className="hidden sm:block">
                  <p className="text-[11px] font-extrabold text-ink">
                    {user?.id}
                  </p>
                  <p className="text-[10px] text-muted">
                    Student
                  </p>
                </div>
              </button>
            </div>
          </div>

          <section className="mt-7 grid grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Active Requests"
              value={dashboardStats.activeRequests}
              icon={FileText}
              accent
            />
            <StatCard
              label="Ready for Collection"
              value={dashboardStats.readyForCollection}
              icon={FileCheck2}
            />
            <StatCard
              label="Total Requests"
              value={dashboardStats.totalRequests}
              icon={CalendarDays}
            />
            <StatCard
              label="Notices"
              value={dashboardStats.unreadNotices}
              icon={Bell}
            />
          </section>

          <div className="mt-5 grid xl:grid-cols-[1.45fr_0.75fr] gap-5">
            <div className="space-y-5">
              <CurrentRequestCard navigate={navigate} />

              <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
                      Quick Actions
                    </p>
                    <h2 className="mt-1 text-xl font-black text-ink">
                      Apply for a document
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/student/apply')}
                    className="hidden sm:inline-flex items-center gap-1.5 text-sm font-extrabold text-primary"
                  >
                    View all
                    <ArrowRight size={16} />
                  </button>
                </div>

                <div className="mt-5 grid md:grid-cols-3 gap-3">
                  {documentTypes.map((document) => (
                    <button
                      key={document.id}
                      type="button"
                      onClick={() => navigate('/student/apply')}
                      className="group text-left rounded-2xl border border-[#E2EAF5] p-4 hover:border-primary/30 hover:bg-[#FAFCFF] transition-colors"
                    >
                      <span className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
                        {document.id === 'certificate' ? (
                          <GraduationCap size={19} />
                        ) : (
                          <FileText size={19} />
                        )}
                      </span>

                      <p className="mt-4 text-sm font-extrabold text-ink">
                        {document.title}
                      </p>

                      <p className="mt-1.5 text-xs leading-5 text-muted">
                        {document.description}
                      </p>

                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-primary">
                        Apply
                        <Plus size={14} />
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
                <div className="px-5 sm:px-6 py-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
                      Request History
                    </p>
                    <h2 className="mt-1 text-xl font-black text-ink">
                      Recent requests
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/student/requests')}
                    className="text-sm font-extrabold text-primary"
                  >
                    View all
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px]">
                    <thead className="bg-[#F8FAFD] text-left">
                      <tr className="text-[11px] uppercase tracking-[0.08em] text-[#7A8798]">
                        <th className="px-6 py-3 font-bold">Request</th>
                        <th className="px-4 py-3 font-bold">Submitted</th>
                        <th className="px-4 py-3 font-bold">Current Stage</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {requests.map((request) => (
                        <tr
                          key={request.id}
                          className="border-t border-[#EDF1F6]"
                        >
                          <td className="px-6 py-4">
                            <p className="text-sm font-extrabold text-ink">
                              {request.documentType}
                            </p>
                            <p className="mt-1 text-[11px] text-muted">
                              {request.id}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-xs text-muted">
                            {request.submittedAt}
                          </td>

                          <td className="px-4 py-4 text-xs font-semibold text-[#4C5A6C]">
                            {request.currentStage}
                          </td>

                          <td className="px-4 py-4">
                            <StatusBadge status={request.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <div className="space-y-5">
              <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
                      Notices
                    </p>
                    <h2 className="mt-1 text-lg font-black text-ink">
                      Latest updates
                    </h2>
                  </div>

                  <Bell size={19} className="text-primary" />
                </div>

                <div className="mt-5 space-y-4">
                  {notices.map((notice) => (
                    <article
                      key={notice.id}
                      className="pb-4 border-b border-[#EDF1F6] last:border-0 last:pb-0"
                    >
                      <p className="text-sm font-extrabold text-ink">
                        {notice.title}
                      </p>

                      <p className="mt-1.5 text-xs leading-5 text-muted">
                        {notice.message}
                      </p>

                      <p className="mt-2 text-[10px] font-bold text-primary">
                        {notice.date}
                      </p>
                    </article>
                  ))}
                </div>
              </section>

              <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
                      Profile
                    </p>
                    <h2 className="mt-1 text-lg font-black text-ink">
                      Student information
                    </h2>
                  </div>

                  <button
                    type="button"
                    className="w-9 h-9 rounded-xl bg-primary-soft text-primary flex items-center justify-center"
                  >
                    <Pencil size={15} />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex gap-3">
                    <UserRound size={17} className="mt-0.5 text-primary" />
                    <div>
                      <p className="text-[10px] uppercase font-bold text-[#8A96A5]">
                        Student ID
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-ink">
                        {user?.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <GraduationCap size={17} className="mt-0.5 text-primary" />
                    <div>
                      <p className="text-[10px] uppercase font-bold text-[#8A96A5]">
                        Department
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-ink">
                        {user?.department}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        Session {user?.session}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Mail size={17} className="mt-0.5 text-primary" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase font-bold text-[#8A96A5]">
                        Email
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-ink break-all">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
