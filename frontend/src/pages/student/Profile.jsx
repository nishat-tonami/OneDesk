import {
  CheckCircle2,
  GraduationCap,
  Mail,
  Pencil,
  Phone,
  Save,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import { getCurrentUser } from '../../services/mockAuth.js'

export default function Profile() {
  const user = getCurrentUser()
  const [editing, setEditing] = useState(false)
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saved, setSaved] = useState(false)

  function handleSave(event) {
    event.preventDefault()
    setEditing(false)
    setSaved(true)

    window.setTimeout(() => {
      setSaved(false)
    }, 2500)
  }

  return (
    <StudentPageShell
      eyebrow="Student Portal"
      title="Profile"
      description="Review your student information and update the contact details used for portal communication."
    >
      {saved && (
        <div className="mb-5 rounded-xl border border-[#CDE8D9] bg-[#F0FAF4] px-4 py-3 flex items-center gap-3 text-sm font-bold text-[#27774E]">
          <CheckCircle2 size={18} />
          Profile changes saved for this demo.
        </div>
      )}

      <div className="grid xl:grid-cols-[330px_1fr] gap-5">
        <aside className="rounded-[24px] bg-primary text-white p-6">
          <div className="w-20 h-20 rounded-[22px] bg-white/14 flex items-center justify-center">
            <UserRound size={34} />
          </div>

          <h2 className="mt-5 text-2xl font-black">
            {user?.name}
          </h2>

          <p className="mt-1 text-sm text-white/65">
            Student ID: {user?.id}
          </p>

          <div className="mt-7 pt-6 border-t border-white/12 space-y-5">
            <div className="flex gap-3">
              <GraduationCap size={18} className="mt-0.5 text-white/70" />
              <div>
                <p className="text-xs text-white/50">
                  Department
                </p>
                <p className="mt-1 text-sm font-bold">
                  {user?.department}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <GraduationCap size={18} className="mt-0.5 text-white/70" />
              <div>
                <p className="text-xs text-white/50">
                  Session
                </p>
                <p className="mt-1 text-sm font-bold">
                  {user?.session}
                </p>
              </div>
            </div>
          </div>
        </aside>

        <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
          <div className="px-5 sm:px-6 py-5 border-b border-[#EDF1F6] flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
                Student Information
              </p>
              <h2 className="mt-1 text-xl font-black text-ink">
                Personal & Contact Details
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setEditing((value) => !value)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-soft text-primary text-xs font-extrabold"
            >
              <Pencil size={15} />
              {editing ? 'Cancel Edit' : 'Edit Profile'}
            </button>
          </div>

          <form onSubmit={handleSave} className="p-5 sm:p-6">
            <div className="grid md:grid-cols-2 gap-5">
              <label className="block">
                <span className="text-xs font-bold text-[#7E8A99]">
                  Full Name
                </span>
                <input
                  type="text"
                  value={user?.name || ''}
                  readOnly
                  className="mt-2 w-full h-12 rounded-xl border border-[#E1E7F0] bg-[#F7F9FC] px-4 text-sm font-bold text-[#526071]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-[#7E8A99]">
                  Student ID
                </span>
                <input
                  type="text"
                  value={user?.id || ''}
                  readOnly
                  className="mt-2 w-full h-12 rounded-xl border border-[#E1E7F0] bg-[#F7F9FC] px-4 text-sm font-bold text-[#526071]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-[#7E8A99]">
                  Department
                </span>
                <input
                  type="text"
                  value={user?.department || ''}
                  readOnly
                  className="mt-2 w-full h-12 rounded-xl border border-[#E1E7F0] bg-[#F7F9FC] px-4 text-sm font-bold text-[#526071]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-[#7E8A99]">
                  Session
                </span>
                <input
                  type="text"
                  value={user?.session || ''}
                  readOnly
                  className="mt-2 w-full h-12 rounded-xl border border-[#E1E7F0] bg-[#F7F9FC] px-4 text-sm font-bold text-[#526071]"
                />
              </label>

              <label className="block md:col-span-2">
                <span className="text-xs font-bold text-[#7E8A99]">
                  Email Address
                </span>

                <div className="mt-2 relative">
                  <Mail
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8895A5]"
                  />
                  <input
                    type="email"
                    value={email}
                    readOnly={!editing}
                    onChange={(event) => setEmail(event.target.value)}
                    className={`w-full h-12 rounded-xl border pl-11 pr-4 text-sm outline-none transition ${
                      editing
                        ? 'border-[#DDE6F3] bg-white focus:border-primary focus:ring-4 focus:ring-primary/8'
                        : 'border-[#E1E7F0] bg-[#F7F9FC] text-[#526071]'
                    }`}
                  />
                </div>
              </label>

              <label className="block md:col-span-2">
                <span className="text-xs font-bold text-[#7E8A99]">
                  Phone Number
                </span>

                <div className="mt-2 relative">
                  <Phone
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8895A5]"
                  />
                  <input
                    type="text"
                    value={phone}
                    readOnly={!editing}
                    onChange={(event) => setPhone(event.target.value)}
                    className={`w-full h-12 rounded-xl border pl-11 pr-4 text-sm outline-none transition ${
                      editing
                        ? 'border-[#DDE6F3] bg-white focus:border-primary focus:ring-4 focus:ring-primary/8'
                        : 'border-[#E1E7F0] bg-[#F7F9FC] text-[#526071]'
                    }`}
                  />
                </div>
              </label>
            </div>

            {editing && (
              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold shadow-[0_10px_24px_rgba(45,104,196,0.20)]"
                >
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </section>
      </div>
    </StudentPageShell>
  )
}
