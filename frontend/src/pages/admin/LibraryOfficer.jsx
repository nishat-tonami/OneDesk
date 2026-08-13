import { useEffect, useState } from 'react'
import {
  BookOpen,
  CheckCircle,
  Clock,
  LogOut,
  Search,
  XCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import {
  getCurrentStaffUser,
  logoutStaff,
} from '../../services/mockAuth.js'

import {
  getApplications,
  updateApplication,
  addStudentNotification,
} from '../../services/applicationService.js'

export default function LibraryOfficer() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState('')

  const currentUser = getCurrentStaffUser()

  useEffect(() => {
    if (
      !currentUser ||
      currentUser.authorityType !== 'library_officer'
    ) {
      navigate('/login')
      return
    }

    loadApplications()
  }, [])

  function loadApplications() {
    const allApplications = getApplications()

    const libraryApplications = allApplications.filter(
      (application) =>
        application.currentStage === 'Library' ||
        application.libraryApproval === 'Pending' ||
        application.libraryApproval === 'Approved'
    )

    setApplications(libraryApplications)
  }

  function approveApplication(application) {
    const updated = updateApplication(application.id, {
      libraryApproval: 'Approved',
      libraryApprovalBy: currentUser.name,
      libraryApprovalAt: new Date().toISOString(),

      currentStage: 'Registrar',
      nextStage: 'Registrar',
      status: 'Pending Registrar Processing',

      approvalHistory: [
        ...(application.approvalHistory || []),
        {
          stage: 'Library',
          action: 'Approved',
          by: currentUser.name,
          at: new Date().toISOString(),
        },
      ],
    })

    addStudentNotification({
      studentId: application.studentId,
      applicationId: application.id,
      title: 'Library Clearance Approved',
      message: `Your ${application.documentType} request has been approved by the Library Officer.`,
      type: 'success',
    })

    setApplications((previous) =>
      previous.map((item) =>
        item.id === updated.id ? updated : item
      )
    )
  }

  function rejectApplication(application) {
    const reason = window.prompt(
      'Enter rejection reason:'
    )

    if (!reason) return

    const updated = updateApplication(application.id, {
      libraryApproval: 'Rejected',
      libraryApprovalBy: currentUser.name,
      libraryApprovalAt: new Date().toISOString(),

      status: 'Rejected by Library',
      currentStage: 'Library',
      nextStage: null,

      rejectReason: reason,

      approvalHistory: [
        ...(application.approvalHistory || []),
        {
          stage: 'Library',
          action: 'Rejected',
          by: currentUser.name,
          reason,
          at: new Date().toISOString(),
        },
      ],
    })

    addStudentNotification({
      studentId: application.studentId,
      applicationId: application.id,
      title: 'Library Clearance Rejected',
      message: `Your request was rejected by the Library Officer. Reason: ${reason}`,
      type: 'error',
    })

    setApplications((previous) =>
      previous.map((item) =>
        item.id === updated.id ? updated : item
      )
    )
  }

  function logout() {
    logoutStaff()
    navigate('/login')
  }

  const filteredApplications = applications.filter(
    (application) =>
      application.studentName
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      application.studentId
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      application.documentType
        ?.toLowerCase()
        .includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50">

      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <BookOpen size={23} />
            </div>

            <div>
              <h1 className="text-xl font-black text-slate-900">
                Library Officer Portal
              </h1>

              <p className="text-sm text-slate-500">
                {currentUser?.name}
              </p>
            </div>

          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">

        <div className="mb-7">

          <p className="text-sm font-bold text-indigo-600 uppercase tracking-wider">
            Clearance Management
          </p>

          <h2 className="text-3xl font-black text-slate-900 mt-1">
            Library Clearance Requests
          </h2>

          <p className="text-slate-500 mt-2">
            Review student applications and approve or reject library clearance.
          </p>

        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6">

          <div className="relative max-w-md">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search student, ID or document..."
              className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
            />

          </div>

        </div>

        <div className="space-y-4">

          {filteredApplications.length === 0 ? (

            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">

              <Clock
                size={40}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 font-black text-slate-800">
                No library requests
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                There are currently no applications for library clearance.
              </p>

            </div>

          ) : (

            filteredApplications.map((application) => (

              <div
                key={application.id}
                className="bg-white border border-slate-200 rounded-2xl p-6"
              >

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">

                  <div>

                    <div className="flex items-center gap-3">

                      <h3 className="text-lg font-black text-slate-900">
                        {application.studentName}
                      </h3>

                      <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                        {application.id}
                      </span>

                    </div>

                    <div className="mt-3 grid sm:grid-cols-3 gap-x-8 gap-y-2 text-sm">

                      <p>
                        <span className="text-slate-400">
                          Student ID:
                        </span>{' '}
                        <b>{application.studentId}</b>
                      </p>

                      <p>
                        <span className="text-slate-400">
                          Department:
                        </span>{' '}
                        <b>{application.department}</b>
                      </p>

                      <p>
                        <span className="text-slate-400">
                          Document:
                        </span>{' '}
                        <b>{application.documentType}</b>
                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-3">

                    {application.libraryApproval === 'Approved' ? (

                      <span className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-50 text-green-700 text-sm font-bold">
                        <CheckCircle size={17} />
                        Approved
                      </span>

                    ) : application.libraryApproval === 'Rejected' ? (

                      <span className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-bold">
                        <XCircle size={17} />
                        Rejected
                      </span>

                    ) : (

                      <>
                        <button
                          onClick={() =>
                            approveApplication(application)
                          }
                          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700"
                        >
                          <CheckCircle size={17} />
                          Approve
                        </button>

                        <button
                          onClick={() =>
                            rejectApplication(application)
                          }
                          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700"
                        >
                          <XCircle size={17} />
                          Reject
                        </button>
                      </>

                    )}

                  </div>

                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">

                  <span>
                    Submitted: {application.submittedDate}
                  </span>

                  <span>
                    Current stage: {application.currentStage}
                  </span>

                </div>

              </div>

            ))
          )}

        </div>

      </main>

    </div>
  )
}