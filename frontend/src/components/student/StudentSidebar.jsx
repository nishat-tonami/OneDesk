import {
  Bell,
  FileText,
  Home,
  LogOut,
  PlusCircle,
  UserRound,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import Logo from '../Logo.jsx'

const items = [
  { label: 'Dashboard', icon: Home, to: '/student/dashboard' },
  { label: 'My Requests', icon: FileText, to: '/student/requests' },
  { label: 'Apply Document', icon: PlusCircle, to: '/student/apply' },
  { label: 'Notices', icon: Bell, to: '/student/notices' },
  { label: 'Profile', icon: UserRound, to: '/student/profile' },
]

export default function StudentSidebar({ onLogout }) {
  return (
    <aside className="hidden lg:flex w-[250px] shrink-0 min-h-screen bg-[#1F477F] text-white px-5 py-6 flex-col">
      <Logo light />

      <nav className="mt-10 space-y-1.5">
        {items.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={label}
            to={to}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
                isActive
                  ? 'bg-white/14 text-white'
                  : 'text-white/65 hover:bg-white/8 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-8 border-t border-white/10">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-white/65 hover:bg-white/8 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}
