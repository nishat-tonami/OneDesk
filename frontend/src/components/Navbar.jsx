import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCurrentUser } from '../services/mockAuth.js'
import Logo from './Logo.jsx'

const navItems = [
  ['Home', '#home'],
  ['Features', '#features'],
  ['How it works', '#how-it-works'],
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const currentUser = getCurrentUser()
  const portalPath = currentUser ? '/student/dashboard' : '/login'

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white/95 backdrop-blur-xl">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10 h-[78px] flex items-center justify-between">
        <Logo />

        <nav className="hidden lg:flex items-center gap-8">
          {navItems.map(([label, href]) => (
            <a key={label} href={href} className="text-sm font-semibold text-[#536176] hover:text-primary transition-colors">
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link to="/login" className="px-5 py-2.5 rounded-xl text-sm font-bold bg-primary text-white shadow-[0_10px_28px_rgba(45,104,196,0.20)] hover:bg-primary-dark transition-colors">
            Login
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="lg:hidden w-10 h-10 rounded-xl border border-black/10 bg-white flex items-center justify-center text-ink"
          aria-label="Toggle navigation"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-black/5 bg-white">
          <div className="px-5 py-5 flex flex-col gap-1">
            {navItems.map(([label, href]) => (
              <a key={label} href={href} onClick={() => setOpen(false)} className="px-3 py-3 rounded-lg text-sm font-semibold text-[#536176] hover:bg-primary-soft hover:text-primary">
                {label}
              </a>
            ))}
            <Link to="/login" onClick={() => setOpen(false)} className="mt-3 text-center px-4 py-3 rounded-xl bg-primary text-white text-sm font-bold">
              Login to portal
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
