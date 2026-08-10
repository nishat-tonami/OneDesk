import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  LockKeyhole,
  Route,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { getCurrentUser, loginWithMockData } from '../services/mockAuth.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (getCurrentUser()) {
      navigate('/student/dashboard', { replace: true })
    }
  }, [navigate])

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const result = loginWithMockData(identifier, password)

    if (!result.success) {
      setError(result.message)
      return
    }

    navigate('/student/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#F5F8FD] grid lg:grid-cols-[0.88fr_1.12fr]">
      <div className="px-5 sm:px-8 lg:px-12 py-7 sm:py-9 flex flex-col bg-white">
        <div className="flex items-center justify-between gap-4">
          <Logo />

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            Back
          </Link>
        </div>

        <div className="w-full max-w-[430px] mx-auto my-auto py-12">
          <p className="text-xs font-black uppercase tracking-[0.17em] text-primary">
            Student Portal
          </p>

          <h1 className="mt-3 text-3xl sm:text-4xl font-black tracking-[-0.035em] text-ink">
            Welcome back
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            Sign in to view notices, submit document requests, and track your
            current applications.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-bold text-ink">
                Student ID / Email
              </span>

              <div className="mt-2 relative">
                <UserRound
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8997AA]"
                />

                <input
                  type="text"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="Enter your student ID or email"
                  autoComplete="username"
                  className="w-full h-12 rounded-xl border border-[#DDE6F3] bg-white pl-11 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-sm font-bold text-ink">
                Password
              </span>

              <div className="mt-2 relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8997AA]"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full h-12 rounded-xl border border-[#DDE6F3] bg-white pl-11 pr-12 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7D8B9D] hover:text-primary"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {error && (
              <div className="rounded-xl border border-[#F1CCCC] bg-[#FFF6F6] px-4 py-3 text-xs font-semibold text-[#A94242]">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between gap-4 text-xs">
              <label className="inline-flex items-center gap-2 text-muted">
                <input type="checkbox" className="accent-[#2D68C4]" />
                Remember me
              </label>

              <button type="button" className="font-bold text-primary">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-primary text-white text-sm font-extrabold shadow-[0_12px_28px_rgba(45,104,196,0.20)] hover:bg-primary-dark transition-colors"
            >
              Login
            </button>
          </form>
        </div>
      </div>

      <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-[#214F99] via-[#2D68C4] to-[#3978D7] text-white p-12 items-center justify-center">
        <div className="absolute -top-24 -right-20 w-[330px] h-[330px] rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full bg-white/7" />

        <div className="relative w-full max-w-[580px]">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-white/65">
            SUST OneDesk
          </p>

          <h2 className="mt-4 text-4xl xl:text-5xl font-black tracking-[-0.04em] leading-tight">
            Follow your request without chasing office updates.
          </h2>

          <p className="mt-5 text-base leading-7 text-white/72 max-w-[520px]">
            Request academic documents online and see the progress of each
            application from submission to collection.
          </p>

          <div className="mt-9 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/12 border border-white/15 p-5 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                <FileText size={20} />
              </div>

              <p className="mt-4 text-xs text-white/60">
                Transcript Request
              </p>

              <p className="mt-1 font-extrabold">
                Department Review
              </p>
            </div>

            <div className="rounded-2xl bg-white text-ink p-5 shadow-[0_18px_50px_rgba(18,54,111,0.20)]">
              <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
                <Route size={20} />
              </div>

              <p className="mt-4 text-xs text-muted">
                Current status
              </p>

              <p className="mt-1 font-extrabold text-primary">
                In Progress
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white/10 border border-white/15 p-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={19} />
              <div>
                <p className="text-sm font-extrabold">
                  One account. One portal.
                </p>
                <p className="text-xs text-white/60 mt-1">
                  Notices, requests, tracking, and profile access.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
