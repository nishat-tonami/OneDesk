import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  LockKeyhole,
  Route,
  UserRound,
  ChevronDown,
  GraduationCap,
  ShieldCheck,
  Building2,
  ClipboardList,
} from 'lucide-react'

import { useEffect, useRef, useState } from 'react'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import Logo from '../components/Logo.jsx'

import {
  getCurrentUser,
  getCurrentStaffUser,
  loginWithMockData,
  loginAsStaff,
} from '../services/mockAuth.js'

/* =========================================================
   ROLES
========================================================= */

const ROLES = [
  {
    value: 'student',
    label: 'Student',
    icon: GraduationCap,
  },

  {
    value: 'officer',
    label: 'Clearance Officer',
    icon: ShieldCheck,
  },

  {
    value: 'authority',
    label: 'Department Authority',
    icon: Building2,
  },

  {
    value: 'registrar',
    label: 'Registrar Staff',
    icon: ClipboardList,
  },
]

/* =========================================================
   AUTHORITY TYPES
========================================================= */

const AUTHORITY_TYPES = [
  {
    value: 'department_head',
    label: 'Department Head',
  },

  {
    value: 'hall_officer',
    label: 'Hall Officer',
  },

  {
    value: 'library_officer',
    label: 'Library Officer',
  },
]

/* =========================================================
   ROLE CONTENT
========================================================= */

const ROLE_CONTENT = {
  student: {
    eyebrow: 'STUDENT PORTAL',

    description:
      'Sign in to view notices, submit document requests, and track your current applications.',
  },

  officer: {
    eyebrow: 'CLEARANCE PORTAL',

    description:
      'Sign in to review and manage student clearance requests.',
  },

  authority: {
    eyebrow: 'DEPARTMENT PORTAL',

    description:
      'Sign in to verify academic document requests and manage departmental reviews.',
  },

  registrar: {
    eyebrow: 'REGISTRAR PORTAL',

    description:
      'Sign in to process academic document requests and manage final verification.',
  },
}

/* =========================================================
   HERO CONTENT
========================================================= */

const ROLE_HERO_CONTENT = {
  student: {
    eyebrow: 'SUST ONEDESK',

    headline:
      'Follow your request without chasing office updates.',

    description:
      'Request academic documents online and see the progress of each application from submission to collection.',
  },

  officer: {
    eyebrow: 'SUST ONEDESK',

    headline:
      'Review clearance requests without the paperwork chase.',

    description:
      'Review student clearance information and manage requests through a clear digital workflow.',
  },

  authority: {
    eyebrow: 'SUST ONEDESK',

    headline:
      'Verify academic requests with a clear workflow.',

    description:
      'Review and verify student academic document requests efficiently.',
  },

  registrar: {
    eyebrow: 'SUST ONEDESK',

    headline:
      'Process academic documents with complete visibility.',

    description:
      'Review, verify, and process document requests through one centralized workflow.',
  },
}

/* =========================================================
   IDENTIFIER FIELD
========================================================= */

const ROLE_IDENTIFIER_FIELD = {
  student: {
    label: 'Student ID',
    placeholder: 'Enter your student ID',
  },

  officer: {
    label: 'Staff ID',
    placeholder: 'Enter your staff ID',
  },

  authority: {
    label: 'Staff ID',
    placeholder: 'Enter your staff ID',
  },

  registrar: {
    label: 'Staff ID',
    placeholder: 'Enter your staff ID',
  },
}

/* =========================================================
   LOGIN PAGE
========================================================= */

export default function LoginPage() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] =
    useState(false)

  const [identifier, setIdentifier] =
    useState('')

  const [password, setPassword] =
    useState('')

  const [error, setError] =
    useState('')

  const [selectedRole, setSelectedRole] =
    useState('student')

  const [authorityType, setAuthorityType] =
    useState('department_head')

  const [isDropdownOpen, setIsDropdownOpen] =
    useState(false)

  const dropdownRef = useRef(null)

  const currentRole = ROLES.find(
    (role) =>
      role.value === selectedRole
  )

  /* =======================================================
     CHECK EXISTING LOGIN
  ======================================================= */

  useEffect(() => {
    const student = getCurrentUser()
    const staff = getCurrentStaffUser()

    if (student) {
      navigate(
        '/student/dashboard',
        { replace: true }
      )

      return
    }

    if (staff) {
      /*
       * Department Head
       */
      if (
        staff.role === 'authority' &&
        staff.authorityType ===
          'department_head'
      ) {
        navigate(
          '/admin/department',
          { replace: true }
        )

        return
      }

      /*
       * Other staff
       */
      navigate(
        '/staff/dashboard',
        { replace: true }
      )
    }
  }, [navigate])

  /* =======================================================
     CLOSE DROPDOWN
  ======================================================= */

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target
        )
      ) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener(
      'mousedown',
      handleClickOutside
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      )
    }
  }, [])

  /* =======================================================
     SUBMIT LOGIN
  ======================================================= */

  function handleSubmit(event) {
    event.preventDefault()

    setError('')

    /*
     * Basic validation
     */
    if (!identifier.trim()) {
      setError(
        'Please enter your ID.'
      )

      return
    }

    if (!password) {
      setError(
        'Please enter your password.'
      )

      return
    }

    /* =====================================================
       STAFF LOGIN
    ===================================================== */

    if (selectedRole !== 'student') {
      const result = loginAsStaff(
        selectedRole,
        identifier,
        password,
        selectedRole === 'authority'
          ? authorityType
          : null
      )

      if (!result.success) {
        setError(result.message)

        return
      }

      const loggedInUser = result.user

      /* ===============================================
         DEPARTMENT HEAD
      =============================================== */

      if (
        loggedInUser.role === 'authority' &&
        loggedInUser.authorityType ===
          'department_head'
      ) {
        navigate(
          '/admin/department',
          { replace: true }
        )

        return
      }

      /* ===============================================
         OTHER STAFF
      =============================================== */

      navigate(
        '/staff/dashboard',
        { replace: true }
      )

      return
    }

    /* =====================================================
       STUDENT LOGIN
    ===================================================== */

    const result =
      loginWithMockData(
        identifier,
        password
      )

    if (!result.success) {
      setError(result.message)

      return
    }

    navigate(
      '/student/dashboard',
      { replace: true }
    )
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="min-h-screen bg-[#F5F8FD] grid lg:grid-cols-[0.88fr_1.12fr]">

      {/* ===================================================
          LEFT SIDE
      =================================================== */}

      <div className="px-5 sm:px-8 lg:px-12 py-7 sm:py-9 flex flex-col bg-white">

        {/* HEADER */}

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

        {/* LOGIN CONTENT */}

        <div className="w-full max-w-[430px] mx-auto my-auto py-12">

          <p className="text-xs font-black uppercase tracking-[0.17em] text-primary">
            {
              ROLE_CONTENT[
                selectedRole
              ].eyebrow
            }
          </p>

          <h1 className="mt-3 text-3xl sm:text-4xl font-black tracking-[-0.035em] text-ink">
            Welcome back
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            {
              ROLE_CONTENT[
                selectedRole
              ].description
            }
          </p>

          {/* FORM */}

          <form
            className="mt-8 space-y-5"
            onSubmit={handleSubmit}
          >

            {/* LOGIN AS */}

            <div
              className="block"
              ref={dropdownRef}
            >

              <span className="text-sm font-bold text-ink">
                Login as:
              </span>

              <div className="mt-2 relative">

                <button
                  type="button"
                  onClick={() =>
                    setIsDropdownOpen(
                      (value) => !value
                    )
                  }
                  className="w-full h-12 rounded-xl border border-[#DDE6F3] bg-white px-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition flex items-center justify-between gap-2 hover:border-primary/30"
                >

                  <div className="flex items-center gap-3">

                    {currentRole && (
                      <>
                        {currentRole.icon && (
                          <currentRole.icon
                            size={18}
                            className="text-[#8997AA] flex-shrink-0"
                          />
                        )}

                        <span className="font-bold text-ink">
                          {
                            currentRole.label
                          }
                        </span>
                      </>
                    )}

                  </div>

                  <ChevronDown
                    size={18}
                    className={`text-[#8997AA] flex-shrink-0 transition-transform ${
                      isDropdownOpen
                        ? 'rotate-180'
                        : ''
                    }`}
                  />

                </button>

                {/* DROPDOWN */}

                {isDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-[#DDE6F3] bg-white shadow-lg z-20 overflow-hidden">

                    {ROLES.map(
                      (role) => {
                        const Icon =
                          role.icon

                        const isSelected =
                          role.value ===
                          selectedRole

                        return (
                          <button
                            key={
                              role.value
                            }
                            type="button"
                            onClick={() => {
                              setSelectedRole(
                                role.value
                              )

                              setIsDropdownOpen(
                                false
                              )

                              setError('')

                              if (
                                role.value ===
                                'authority'
                              ) {
                                setAuthorityType(
                                  'department_head'
                                )
                              }
                            }}
                            className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                              isSelected
                                ? 'bg-primary/10 text-primary'
                                : 'text-ink hover:bg-[#F5F8FD]'
                            }`}
                          >

                            <Icon
                              size={18}
                              className="flex-shrink-0"
                            />

                            <span className="font-bold text-sm">
                              {
                                role.label
                              }
                            </span>

                          </button>
                        )
                      }
                    )}

                  </div>
                )}

              </div>

            </div>

            {/* AUTHORITY TYPE */}

            {selectedRole ===
              'authority' && (
              <label className="block">

                <span className="text-sm font-bold text-ink">
                  Authority Type
                </span>

                <select
                  value={
                    authorityType
                  }
                  onChange={(event) =>
                    setAuthorityType(
                      event.target
                        .value
                    )
                  }
                  className="mt-2 w-full h-12 rounded-xl border border-[#DDE6F3] bg-white px-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition"
                >

                  {AUTHORITY_TYPES.map(
                    (type) => (
                      <option
                        key={
                          type.value
                        }
                        value={
                          type.value
                        }
                      >
                        {
                          type.label
                        }
                      </option>
                    )
                  )}

                </select>

              </label>
            )}

            {/* ID */}

            <label className="block">

              <span className="text-sm font-bold text-ink">
                {
                  ROLE_IDENTIFIER_FIELD[
                    selectedRole
                  ].label
                }
              </span>

              <div className="mt-2 relative">

                <UserRound
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8997AA]"
                />

                <input
                  type="text"
                  value={identifier}
                  onChange={(event) =>
                    setIdentifier(
                      event.target
                        .value
                    )
                  }
                  placeholder={
                    ROLE_IDENTIFIER_FIELD[
                      selectedRole
                    ].placeholder
                  }
                  autoComplete="username"
                  className="w-full h-12 rounded-xl border border-[#DDE6F3] bg-white pl-11 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition"
                />

              </div>

            </label>

            {/* PASSWORD */}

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
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(
                      event.target
                        .value
                    )
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full h-12 rounded-xl border border-[#DDE6F3] bg-white pl-11 pr-12 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (value) =>
                        !value
                    )
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7D8B9D] hover:text-primary"
                >
                  {showPassword ? (
                    <EyeOff
                      size={18}
                    />
                  ) : (
                    <Eye
                      size={18}
                    />
                  )}
                </button>

              </div>

            </label>

            {/* ERROR */}

            {error && (
              <div className="rounded-xl border border-[#F1CCCC] bg-[#FFF6F6] px-4 py-3 text-xs font-semibold text-[#A94242]">
                {error}
              </div>
            )}

            {/* REMEMBER */}

            <div className="flex items-center justify-between gap-4 text-xs">

              <label className="inline-flex items-center gap-2 text-muted">

                <input
                  type="checkbox"
                  className="accent-[#2D68C4]"
                />

                Remember me

              </label>

              <button
                type="button"
                className="font-bold text-primary"
              >
                Forgot password?
              </button>

            </div>

            {/* LOGIN */}

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-primary text-white text-sm font-extrabold shadow-[0_12px_28px_rgba(45,104,196,0.20)] hover:bg-primary-dark transition-colors"
            >
              Login
            </button>

          </form>

        </div>

      </div>

      {/* ===================================================
          RIGHT SIDE
      =================================================== */}

      <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-[#214F99] via-[#2D68C4] to-[#3978D7] text-white p-12 items-center justify-center">

        <div className="absolute -top-24 -right-20 w-[330px] h-[330px] rounded-full bg-white/10" />

        <div className="absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full bg-white/7" />

        <div className="relative w-full max-w-[580px]">

          <p className="text-xs font-black uppercase tracking-[0.18em] text-white/65">
            {
              ROLE_HERO_CONTENT[
                selectedRole
              ].eyebrow
            }
          </p>

          <h2 className="mt-4 text-4xl xl:text-5xl font-black tracking-[-0.04em] leading-tight">
            {
              ROLE_HERO_CONTENT[
                selectedRole
              ].headline
            }
          </h2>

          <p className="mt-5 text-base leading-7 text-white/72 max-w-[520px]">
            {
              ROLE_HERO_CONTENT[
                selectedRole
              ].description
            }
          </p>

          <div className="mt-9 grid grid-cols-2 gap-4">

            <div className="rounded-2xl bg-white/12 border border-white/15 p-5 backdrop-blur-sm">

              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                <FileText
                  size={20}
                />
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
                <Route
                  size={20}
                />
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

              <CheckCircle2
                size={19}
              />

              <div>

                <p className="text-sm font-extrabold">
                  One account. One portal.
                </p>

                <p className="text-xs text-white/60 mt-1">
                  Notices, requests,
                  tracking, and profile
                  access.
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  )
}
localStorage.removeItem('onedesk_demo_staff_user')
localStorage.removeItem('onedesk_demo_user')
location.reload()