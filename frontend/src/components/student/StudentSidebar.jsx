import {
  Bell,
  FileText,
  Home,
  LogOut,
  PlusCircle,
  UserRound,
} from 'lucide-react'
import Logo from '../Logo.jsx'

const items = [
  { label: 'Dashboard', icon: Home, active: true },
  { label: 'My Requests', icon: FileText },
  { label: 'Apply Document', icon: PlusCircle },
  { label: 'Notices', icon: Bell },
  { label: 'Profile', icon: UserRound },
]

export default function StudentSidebar({ onLogout }) {
  return (
    <aside className="hidden lg:flex w-[250px] shrink-0 min-h-screen bg-[#1F477F] text-white px-5 py-6 flex-col">
      <Logo light />

      <nav className="mt-10 space-y-1.5">
        {items.map(({ label, icon: Icon, active }) => (
          <button
            key={label}
            type="button"
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-left transition-colors ${
              active
                ? 'bg-white/14 text-white'
                : 'text-white/65 hover:bg-white/8 hover:text-white'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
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
