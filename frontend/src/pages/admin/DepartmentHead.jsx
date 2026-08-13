
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle,
  XCircle,
  RotateCcw,
  LogOut,
  Search,
  FileText,
  Clock,
  User,
  Building2,
} from 'lucide-react'

const APPLICATIONS_STORAGE_KEY = 'onedesk_applications'
const STAFF_STORAGE_KEY = 'onedesk_demo_staff_user'

const INITIAL_APPLICATIONS = [
  {
    id: 'APP-1001',
    studentName: 'Nishat Tonami',
    studentId: '2022331001',
    department: 'Software Engineering',
    documentType: 'Certificate',
    submittedDate: '12 Aug 2026',
    status: 'Pending Department Approval',
    currentStage: 'Department',
    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',
    rejectReason: null,
    sendBackReason: null,
    approvalHistory: [],
  },
  {
    id: 'APP-1002',
    studentName: 'Sadia Rahman',
    studentId: '2022331015',
    department: 'Software Engineering',
    documentType: 'Transcript',
    submittedDate: '12 Aug 2026',
    status: 'Pending Department Approval',
    currentStage: 'Department',
    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',
    rejectReason: null,
    sendBackReason: null,
    approvalHistory: [],
  },
  {
    id: 'APP-1003',
    studentName: 'Sabbir Ahmed',
    studentId: '2022331022',
    department: 'Computer Science & Engineering',
    documentType: 'Grade Sheet',
    submittedDate: '13 Aug 2026',
    status: 'Pending Department Approval',
    currentStage: 'Department',
    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',
    rejectReason: null,
    sendBackReason: null,
    approvalHistory: [],
  },
  {
    id: 'APP-1004',
    studentName: 'Mim Akter',
    studentId: '2022331030',
    department: 'Software Engineering',
    documentType: 'Transcript',
    submittedDate: '11 Aug 2026',
    status: 'Pending Department Approval',
    currentStage: 'Department',
    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',
    rejectReason: null,
    sendBackReason: null,
    approvalHistory: [],
  },
  {
    id: 'APP-1005',
    studentName: 'Arif Hossain',
    studentId: '2022331042',
    department: 'Computer Science & Engineering',
    documentType: 'Grade Sheet',
    submittedDate: '14 Aug 2026',
    status: 'Pending Department Approval',
    currentStage: 'Department',
    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',
    rejectReason: null,
    sendBackReason: null,
    approvalHistory: [],
  },
  {
    id: 'APP-1006',
    studentName: 'Tanjim Ahmed',
    studentId: '2022331051',
    department: 'Software Engineering',
    documentType: 'Grade Sheet',
    submittedDate: '14 Aug 2026',
    status: 'Pending Department Approval',
    currentStage: 'Department',
    departmentApproval: 'Pending',
    hallApproval: 'Pending',
    libraryApproval: 'Pending',
    rejectReason: null,
    sendBackReason: null,
    approvalHistory: [],
  },
]

function getApplications() {
  const stored = localStorage.getItem(
    APPLICATIONS_STORAGE_KEY
  )

  if (!stored) {
    localStorage.setItem(
      APPLICATIONS_STORAGE_KEY,
      JSON.stringify(INITIAL_APPLICATIONS)
    )

    return INITIAL_APPLICATIONS
  }

  try {
    const parsed = JSON.parse(stored)

    if (Array.isArray(parsed)) {
      return parsed
    }

    return INITIAL_APPLICATIONS
  } catch {
    return INITIAL_APPLICATIONS
  }
}

function saveApplications(applications) {
  localStorage.setItem(
    APPLICATIONS_STORAGE_KEY,
    JSON.stringify(applications)
  )
}

function getCurrentStaffUser() {
  const stored = localStorage.getItem(
    STAFF_STORAGE_KEY
  )

  if (!stored) {
    return null
  }

  try {
    return JSON.parse(stored)
  } catch {
    return null
  }
}

export default function DepartmentHead() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState(
    getApplications
  )

  const [selectedApplication, setSelectedApplication] =
    useState(null)

  const [search, setSearch] = useState('')

  const [message, setMessage] = useState('')

  const [rejectReason, setRejectReason] =
    useState('')

  const [sendBackReason, setSendBackReason] =
    useState('')

  const currentUser = getCurrentStaffUser()

  const department =
    currentUser?.department || 'Software Engineering'

  const departmentApplications = useMemo(() => {
    const filtered = applications.filter(
      (application) => {
        return (
          application.department === department ||
          (
            department === 'Computer Science' &&
            application.department ===
              'Computer Science & Engineering'
          )
        )
      }
    )

    if (!search.trim()) {
      return filtered
    }

    const keyword = search
      .trim()
      .toLowerCase()

    return filtered.filter(
      (application) =>
        application.studentName
          .toLowerCase()
          .includes(keyword) ||
        application.studentId
          .toLowerCase()
          .includes(keyword) ||
        application.documentType
          .toLowerCase()
          .includes(keyword) ||
        application.id
          .toLowerCase()
          .includes(keyword)
    )
  }, [applications, department, search])

  const pendingCount =
    departmentApplications.filter(
      (application) =>
        application.departmentApproval ===
        'Pending'
    ).length

  const approvedCount =
    departmentApplications.filter(
      (application) =>
        application.departmentApproval ===
        'Approved'
    ).length

  const rejectedCount =
    departmentApplications.filter(
      (application) =>
        application.departmentApproval ===
        'Rejected'
    ).length

  function updateApplication(
    applicationId,
    updates
  ) {
    const updated = applications.map(
      (application) =>
        application.id === applicationId
          ? {
              ...application,
              ...updates,
            }
          : application
    )

    setApplications(updated)
    saveApplications(updated)

    const updatedApplication =
      updated.find(
        (application) =>
          application.id === applicationId
      )

    setSelectedApplication(
      updatedApplication
    )
  }

  function approveApplication() {
    if (!selectedApplication) return

    const now =
      new Date().toLocaleString()

    const historyItem = {
      action: 'Department Approved',
      by:
        currentUser?.name ||
        'Department Head',
      at: now,
    }

    updateApplication(
      selectedApplication.id,
      {
        status:
          'Pending Hall & Library Clearance',

        currentStage: 'Hall & Library',

        departmentApproval: 'Approved',

        departmentApprovalBy:
          currentUser?.name ||
          'Department Head',

        departmentApprovalAt: now,

        approvalHistory: [
          ...(selectedApplication.approvalHistory ||
            []),
          historyItem,
        ],
      }
    )

    setMessage(
      'Application approved successfully.'
    )

    setTimeout(
      () => setMessage(''),
      2500
    )
  }

  function rejectApplication() {
    if (!selectedApplication) return

    if (!rejectReason.trim()) {
      setMessage(
        'Please enter a rejection reason.'
      )
      return
    }

    const now =
      new Date().toLocaleString()

    const historyItem = {
      action: 'Department Rejected',
      by:
        currentUser?.name ||
        'Department Head',
      at: now,
      reason: rejectReason,
    }

    updateApplication(
      selectedApplication.id,
      {
        status: 'Rejected by Department',

        currentStage: 'Department',

        departmentApproval: 'Rejected',

        departmentApprovalBy:
          currentUser?.name ||
          'Department Head',

        departmentApprovalAt: now,

        rejectReason:
          rejectReason.trim(),

        approvalHistory: [
          ...(selectedApplication.approvalHistory ||
            []),
          historyItem,
        ],
      }
    )

    setRejectReason('')

    setMessage(
      'Application rejected.'
    )

    setTimeout(
      () => setMessage(''),
      2500
    )
  }

  function sendBackApplication() {
    if (!selectedApplication) return

    if (!sendBackReason.trim()) {
      setMessage(
        'Please enter a correction reason.'
      )
      return
    }

    const now =
      new Date().toLocaleString()

    const historyItem = {
      action: 'Sent Back for Correction',
      by:
        currentUser?.name ||
        'Department Head',
      at: now,
      reason: sendBackReason,
    }

    updateApplication(
      selectedApplication.id,
      {
        status:
          'Correction Required',

        currentStage:
          'Student Correction',

        departmentApproval:
          'Correction Required',

        sendBackReason:
          sendBackReason.trim(),

        approvalHistory: [
          ...(selectedApplication.approvalHistory ||
            []),
          historyItem,
        ],
      }
    )

    setSendBackReason('')

    setMessage(
      'Application sent back for correction.'
    )

    setTimeout(
      () => setMessage(''),
      2500
    )
  }

  function logout() {
    localStorage.removeItem(
      STAFF_STORAGE_KEY
    )

    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* HEADER */}

      <header className="bg-white border-b border-slate-200">

        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

          <div className="flex items-center gap-4">

            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Building2 size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Department Head Portal
              </h1>

              <p className="text-sm text-slate-500">
                {department}
              </p>
            </div>

          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </header>

      {/* MAIN */}

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* WELCOME */}

        <div className="mb-8">

          <p className="text-sm text-blue-600 font-semibold">
            Department Administration
          </p>

          <h2 className="text-3xl font-bold text-slate-900 mt-1">
            Welcome,{' '}
            {currentUser?.name ||
              'Department Head'}
          </h2>

          <p className="text-slate-500 mt-2">
            Review and process student document
            applications from your department.
          </p>

        </div>

        {/* MESSAGE */}

        {message && (
          <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-xl">
            {message}
          </div>
        )}

        {/* STATS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

          <div className="bg-white rounded-2xl p-6 border border-slate-200">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Pending
                </p>

                <p className="text-3xl font-bold mt-1">
                  {pendingCount}
                </p>
              </div>

              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock size={21} />
              </div>

            </div>

          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Approved
                </p>

                <p className="text-3xl font-bold mt-1">
                  {approvedCount}
                </p>
              </div>

              <div className="w-11 h-11 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                <CheckCircle size={21} />
              </div>

            </div>

          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-500">
                  Rejected
                </p>

                <p className="text-3xl font-bold mt-1">
                  {rejectedCount}
                </p>
              </div>

              <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <XCircle size={21} />
              </div>

            </div>

          </div>

        </div>

        {/* APPLICATION LIST */}

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">

          <div className="p-6 border-b border-slate-200">

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

              <div>
                <h3 className="text-lg font-bold">
                  Student Applications
                </h3>

                <p className="text-sm text-slate-500 mt-1">
                  Applications submitted by students
                  of {department}.
                </p>
              </div>

              <div className="relative">

                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  placeholder="Search student..."
                  className="w-full md:w-72 pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                />

              </div>

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-slate-50">

                <tr>

                  <th className="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
                    Student
                  </th>

                  <th className="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
                    Document
                  </th>

                  <th className="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
                    Submitted
                  </th>

                  <th className="text-left px-6 py-4 text-xs font-bold text-slate-500 uppercase">
                    Status
                  </th>

                  <th className="text-right px-6 py-4 text-xs font-bold text-slate-500 uppercase">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {departmentApplications.length ===
                0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      No applications found.
                    </td>
                  </tr>
                ) : (
                  departmentApplications.map(
                    (application) => (
                      <tr
                        key={application.id}
                        className="hover:bg-slate-50"
                      >

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-3">

                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                              <User size={18} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {
                                  application.studentName
                                }
                              </p>

                              <p className="text-xs text-slate-500">
                                {
                                  application.studentId
                                }
                              </p>
                            </div>

                          </div>

                        </td>

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-2">

                            <FileText
                              size={17}
                              className="text-blue-600"
                            />

                            <div>
                              <p className="font-medium">
                                {
                                  application.documentType
                                }
                              </p>

                              <p className="text-xs text-slate-400">
                                {application.id}
                              </p>
                            </div>

                          </div>

                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {
                            application.submittedDate
                          }
                        </td>

                        <td className="px-6 py-4">

                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                              application.departmentApproval ===
                              'Approved'
                                ? 'bg-green-50 text-green-700'
                                : application.departmentApproval ===
                                  'Rejected'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {
                              application.departmentApproval
                            }
                          </span>

                        </td>

                        <td className="px-6 py-4 text-right">

                          <button
                            onClick={() =>
                              setSelectedApplication(
                                application
                              )
                            }
                            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
                          >
                            Review
                          </button>

                        </td>

                      </tr>
                    )
                  )
                )}

              </tbody>

            </table>

          </div>

        </div>

      </main>

      {/* REVIEW MODAL */}

      {selectedApplication && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-5">

          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">

            <div className="p-6 border-b border-slate-200 flex items-center justify-between">

              <div>

                <p className="text-sm text-blue-600 font-semibold">
                  Application Review
                </p>

                <h2 className="text-2xl font-bold mt-1">
                  {selectedApplication.id}
                </h2>

              </div>

              <button
                onClick={() =>
                  setSelectedApplication(
                    null
                  )
                }
                className="text-slate-400 hover:text-slate-700 text-2xl"
              >
                ×
              </button>

            </div>

            <div className="p-6">

              <div className="grid md:grid-cols-2 gap-4">

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500">
                    Student Name
                  </p>
                  <p className="font-bold mt-1">
                    {
                      selectedApplication.studentName
                    }
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500">
                    Student ID
                  </p>
                  <p className="font-bold mt-1">
                    {
                      selectedApplication.studentId
                    }
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500">
                    Department
                  </p>
                  <p className="font-bold mt-1">
                    {
                      selectedApplication.department
                    }
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs text-slate-500">
                    Document
                  </p>
                  <p className="font-bold mt-1">
                    {
                      selectedApplication.documentType
                    }
                  </p>
                </div>

              </div>

              {/* CURRENT STATUS */}

              <div className="mt-6 border border-slate-200 rounded-xl p-5">

                <p className="text-sm font-bold">
                  Current Status
                </p>

                <p className="mt-2 text-slate-600">
                  {
                    selectedApplication.status
                  }
                </p>

              </div>

              {/* ACTIONS */}

              {selectedApplication.departmentApproval ===
                'Pending' && (
                <div className="mt-6">

                  <div className="grid md:grid-cols-2 gap-4">

                    <div>

                      <label className="block text-sm font-semibold mb-2">
                        Rejection reason
                      </label>

                      <textarea
                        value={rejectReason}
                        onChange={(event) =>
                          setRejectReason(
                            event.target.value
                          )
                        }
                        placeholder="Required if rejecting..."
                        rows="3"
                        className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:border-red-400"
                      />

                    </div>

                    <div>

                      <label className="block text-sm font-semibold mb-2">
                        Send back reason
                      </label>

                      <textarea
                        value={sendBackReason}
                        onChange={(event) =>
                          setSendBackReason(
                            event.target.value
                          )
                        }
                        placeholder="Required if sending back..."
                        rows="3"
                        className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:border-amber-400"
                      />

                    </div>

                  </div>

                  <div className="mt-5 flex flex-col sm:flex-row gap-3">

                    <button
                      onClick={
                        approveApplication
                      }
                      className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700"
                    >
                      <CheckCircle size={18} />
                      Approve
                    </button>

                    <button
                      onClick={
                        rejectApplication
                      }
                      className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700"
                    >
                      <XCircle size={18} />
                      Reject
                    </button>

                    <button
                      onClick={
                        sendBackApplication
                      }
                      className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600"
                    >
                      <RotateCcw size={18} />
                      Send Back
                    </button>

                  </div>

                </div>
              )}

              {/* HISTORY */}

              <div className="mt-7">

                <h3 className="font-bold">
                  Approval History
                </h3>

                {selectedApplication
                  .approvalHistory?.length >
                0 ? (
                  <div className="mt-3 space-y-3">

                    {selectedApplication.approvalHistory.map(
                      (item, index) => (
                        <div
                          key={index}
                          className="border-l-2 border-blue-500 pl-4"
                        >

                          <p className="font-semibold text-sm">
                            {item.action}
                          </p>

                          <p className="text-xs text-slate-500">
                            By {item.by} •{' '}
                            {item.at}
                          </p>

                          {item.reason && (
                            <p className="text-sm text-slate-600 mt-1">
                              Reason:{' '}
                              {item.reason}
                            </p>
                          )}

                        </div>
                      )
                    )}

                  </div>
                ) : (
                  <p className="text-sm text-slate-500 mt-3">
                    No actions have been taken yet.
                  </p>
                )}

              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}