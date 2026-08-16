import {
  Award,
  ChevronDown,
  ClipboardCheck,
  FileSpreadsheet,
  Files,
  FileText,
  Home,
  Bell,
  LogOut,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { getCurrentStaffUser } from '../../../services/mockAuth.js'

const applicationItems = [
  { label: 'Clearance Applications', to: '/staff/super-admin/clearance', icon: ClipboardCheck },
  { label: 'Transcript Applications', to: '/staff/super-admin/transcripts', icon: FileText },
  { label: 'Certificate Applications', to: '/staff/super-admin/certificates', icon: Award },
  { label: 'Grade Sheet Applications', to: '/staff/super-admin/grade-sheets', icon: FileSpreadsheet },
]

export default function SuperAdminSidebar({ onLogout }) {
  const staffUser = getCurrentStaffUser()
  const location = useLocation()
  const isApplicationRoute = applicationItems.some(({ to }) => location.pathname.startsWith(to))
  const [applicationsOpen, setApplicationsOpen] = useState(isApplicationRoute)

  return (
    <aside className="hidden lg:flex w-[285px] shrink-0 min-h-screen self-stretch bg-[#1F477F] text-white px-5 py-6 flex-col">
      <div className="flex flex-col items-center text-center">
        <div className="w-[92px] h-[82px] rounded-xl bg-white flex items-center justify-center overflow-hidden shadow-sm">
          <img src="/sust-logo.png" alt="SUST logo" className="w-[78px] h-[70px] object-contain" />
        </div>
        <div className="mt-4 text-[21px] font-extrabold tracking-[-0.02em]">SUST OneDesk</div>
      </div>

      <div className="mt-7 border-t border-white/15" />

      <div className="mt-8 px-3.5">
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/50">Administration</p>
        <p className="mt-1 text-sm font-extrabold text-white">Super Administrator</p>
      </div>

      <nav className="mt-7 space-y-1.5">
        <NavLink
          to="/staff/super-admin/dashboard"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
              isActive ? 'bg-[#3472CF] text-white' : 'text-white/70 hover:bg-white/8 hover:text-white'
            }`
          }
        >
          <Home size={18} />
          Dashboard
        </NavLink>

        <div>
          <button
            type="button"
            onClick={() => setApplicationsOpen((open) => !open)}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
              isApplicationRoute
                ? 'bg-white/10 text-white'
                : 'text-white/70 hover:bg-white/8 hover:text-white'
            }`}
          >
            <Files size={18} />
            <span className="flex-1 text-left">Applications</span>
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${applicationsOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {applicationsOpen && (
            <div className="ml-6 mt-1 space-y-1">
              {applicationItems.map(({ label, to, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                      isActive
                        ? 'bg-white/14 text-white'
                        : 'text-white/65 hover:bg-white/8 hover:text-white'
                    }`
                  }
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        <NavLink
          to="/staff/super-admin/notices"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
              isActive ? 'bg-[#3472CF] text-white' : 'text-white/70 hover:bg-white/8 hover:text-white'
            }`
          }
        >
          <Bell size={18} />
          Notices
        </NavLink>

        <NavLink
          to="/staff/super-admin/profile"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
              isActive ? 'bg-[#3472CF] text-white' : 'text-white/70 hover:bg-white/8 hover:text-white'
            }`
          }
        >
          <UserRound size={18} />
          Profile
        </NavLink>
      </nav>

      <div className="mt-auto pt-5 border-t border-white/10">
        <div className="px-3.5 pb-3">
          <p className="text-sm font-bold text-white">{staffUser?.name || 'Super Administrator'}</p>
          <p className="text-xs text-white/60 mt-1">{staffUser?.id || 'SA001'}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-white/70 hover:bg-white/8 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}
