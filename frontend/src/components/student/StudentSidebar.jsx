import {
  Bell,
  FileText,
  Headphones,
  Home,
  LogOut,
  UserRound,
  PlusSquare,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const items = [
  { label: 'Dashboard', icon: Home, to: '/student/dashboard' },
  { label: 'My Requests', icon: FileText, to: '/student/requests' },
  { label: 'Document Applications', icon: PlusSquare, to: '/student/apply' },
  { label: 'Notices', icon: Bell, to: '/student/notices' },
  { label: 'Profile', icon: UserRound, to: '/student/profile' },
]

export default function StudentSidebar({ onLogout }) {
  return (
    <aside className="hidden lg:flex w-[270px] shrink-0 h-screen sticky top-0 self-start overflow-y-auto bg-[#123F73] text-white px-5 py-6 flex-col">
      {/* SUST logo + OneDesk branding */}
      <div className="flex flex-col items-center text-center">
        <div className="w-[92px] h-[82px] rounded-xl bg-white flex items-center justify-center overflow-hidden shadow-sm">
          <img
            src="/sust-logo.png"
            alt="SUST logo"
            className="w-[78px] h-[70px] object-contain"
          />
        </div>

        <div className="mt-4 text-[21px] font-extrabold tracking-[-0.02em]">
          SUST OneDesk
        </div>
      </div>

      {/* Divider */}
      <div className="mt-7 border-t border-white/15" />

      {/* Student navigation */}
      <nav className="mt-6 space-y-1.5">
        {items.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={label}
            to={to}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3.5 py-3.5 rounded-xl text-[15px] font-bold transition-all ${
                isActive
                  ? 'bg-[#2D68C4] text-white shadow-[0_8px_20px_rgba(0,0,0,0.10)]'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={20} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout at the bottom */}
      <div className="mt-auto pt-6 border-t border-white/15">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-3.5 rounded-xl text-[15px] font-bold text-white/80 hover:bg-white/10 hover:text-white transition-all"
        >
          <LogOut size={20} strokeWidth={1.9} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}
