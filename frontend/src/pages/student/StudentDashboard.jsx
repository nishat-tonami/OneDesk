import {
  Bell,
  CalendarDays,
  FileCheck2,
  FileText,
  UserRound,
  LifeBuoy,
  House,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import Logo from '../../components/Logo.jsx'
import StudentSidebar from '../../components/student/StudentSidebar.jsx'
import NotificationBell from '../../components/student/NotificationBell.jsx'
import { dashboardStats } from '../../data/mockData.js'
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
          accent ? 'bg-white/15 text-white' : 'bg-primary-soft text-primary'
        }`}
      >
        <Icon size={19} />
      </div>

      <p
        className={`mt-5 text-xs font-semibold ${
          accent ? 'text-white/70' : 'text-muted'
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

function AcademicInformation({ user }) {
  const items = [
    ['Name', user?.name],
    ['Registration No', user?.id],
    ['Department', user?.department],
    ['School', 'Institute of Information and Communication Technology'],
    ['Degree', 'Bachelor of Science (Engineering)'],
    ['Session', user?.session],
    ['Semester', user?.semester],
  ]

  return (
    <section className="rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6 lg:p-7">
      <h2 className="text-lg font-black text-ink">Academic Information</h2>

      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
        {items.map(([label, value]) => (
          <div key={label}>
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-sm sm:text-[15px] font-medium text-ink leading-5">
              {value || '—'}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

function PersonalInformation({ user }) {
  return (
    <section className="rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6 lg:p-7">
      <h2 className="text-lg font-black text-ink">Personal Information</h2>

      <div className="mt-6 grid sm:grid-cols-2 gap-6">
        <div>
          <p className="text-sm text-muted">Mobile</p>
          <p className="mt-1 text-sm sm:text-[15px] font-medium text-ink">
            {user?.phone || '—'}
          </p>
        </div>

        <div>
          <p className="text-sm text-muted">Email</p>
          <p className="mt-1 text-sm sm:text-[15px] font-medium text-ink break-all">
            {user?.email || '—'}
          </p>
        </div>
      </div>
    </section>
  )
}

function QuickNavigation({ navigate }) {
  const items = [
    {
      label: 'Dashboard',
      icon: House,
      action: () => navigate('/student/dashboard'),
    },
    {
      label: 'Notices',
      icon: Bell,
      action: () => navigate('/student/notices'),
    },
    {
      label: 'Document Applications',
      icon: FileText,
      action: () => navigate('/student/apply'),
    },
    {
      label: 'My Profile',
      icon: UserRound,
      action: () => navigate('/student/profile'),
    },
    {
      label: 'Support',
      icon: LifeBuoy,
      action: () => {
        window.location.href = 'mailto:nishat.tonami121@gmail.com?subject=OneDesk Support'
      },
    },
  ]

  return (
    <section className="rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6 lg:p-7">
      <h2 className="text-lg font-black text-ink">Quick Navigation</h2>

      <div className="mt-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {items.map(({ label, icon: Icon, action }) => (
          <button
            key={label}
            type="button"
            onClick={action}
            className="min-h-[125px] rounded-2xl border border-[#EDF1F6] bg-white px-4 py-5 flex flex-col items-center justify-center text-center hover:border-primary/30 hover:bg-primary-soft/40 transition-colors"
          >
            <span className="w-11 h-11 rounded-full bg-primary-soft text-primary flex items-center justify-center">
              <Icon size={20} />
            </span>
            <span className="mt-4 text-sm font-extrabold text-ink leading-5">
              {label}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default function StudentDashboard() {
  const navigate = useNavigate()
  const user = getCurrentUser()

  function handleLogout() {
    logoutMockUser()
    navigate('/', { replace: true })

    setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }, 0)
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
              <p className="text-sm text-muted">{getGreeting()},</p>

              <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-[-0.035em] text-ink">
                {user?.name}
              </h1>

              <p className="mt-2 text-sm text-muted">
                Here is what is happening with your document requests today.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <NotificationBell />

              <button
                type="button"
                onClick={() => navigate('/student/profile')}
                className="h-11 px-3.5 rounded-xl border border-[#DEE6F1] bg-white flex items-center gap-3"
              >
                <span className="w-7 h-7 rounded-lg bg-primary-soft text-primary flex items-center justify-center">
                  <UserRound size={15} />
                </span>

                <div className="hidden sm:block text-left">
                  <p className="text-[11px] font-extrabold text-ink">
                    {user?.id}
                  </p>
                  <p className="text-[10px] text-muted">Student</p>
                </div>
              </button>
            </div>
          </div>

          {/* Existing dashboard statistics remain unchanged. */}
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

          {/* MySUST-style student information section. */}
          <div className="mt-5 space-y-5">
            <AcademicInformation user={user} />
            <PersonalInformation user={user} />
            <QuickNavigation navigate={navigate} />
          </div>

        </main>
      </div>
    </div>
  )
}
