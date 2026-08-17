import { Eye, FileText, Search, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import StatusBadge from '../../components/student/StatusBadge.jsx'
import { getCurrentUser } from '../../services/mockAuth.js'
import { getMockRequests } from '../../services/mockRequestStore.js'

const filters = [
  'All',
  'In Progress',
  'Ready for Collection',
  'Cleared',
  'Collected',
  'Action Required',
  'Rejected',
]

function displayApplicationType(request) {
  return request.documentType === 'Clearance'
    ? 'Clearance'
    : request.documentType
}

function displayExpectedDelivery(request) {
  if (request.documentType === 'Clearance') return '—'
  if (request.status === 'Collected') return 'Completed'
  return request.expectedDeliveryDate || '—'
}

export default function MyRequests() {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState('All')
  const [applicationType, setApplicationType] = useState('All')
  const [query, setQuery] = useState('')
  const currentUser = getCurrentUser()

  const allRequests = getMockRequests().filter((request) => {
    const requestStudentId =
      request.studentId || request.applicationData?.registrationNumber || ''

    return String(requestStudentId) === String(currentUser?.id || '')
  })

  const filteredRequests = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return allRequests.filter((request) => {
      const matchesFilter =
        activeFilter === 'All' || request.status === activeFilter

      const matchesApplicationType =
        applicationType === 'All' || request.documentType === applicationType

      const text = [
        request.id,
        request.documentType,
        request.status,
        request.currentStage,
        request.currentRole,
        request.submittedAt,
        request.expectedDeliveryDate,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return matchesFilter && matchesApplicationType && (!searchTerm || text.includes(searchTerm))
    })
  }, [activeFilter, applicationType, query, allRequests])

  return (
    <StudentPageShell
      eyebrow="Student Portal"
      title="My Requests"
      description="View your submitted applications and follow their current processing status."
    >
      <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#EDF1F6]">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
                  Student Applications
                </p>
                <h2 className="mt-1 text-xl font-black text-ink">Submitted Requests</h2>
                <p className="mt-1 text-xs text-muted">
                  {filteredRequests.length} request{filteredRequests.length === 1 ? '' : 's'} shown
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <select
                  value={applicationType}
                  onChange={(event) => setApplicationType(event.target.value)}
                  className="h-11 min-w-[210px] rounded-xl border border-[#DDE6F3] bg-white px-3.5 text-sm font-bold text-[#4B5A6E] outline-none focus:border-primary focus:ring-4 focus:ring-primary/8 transition"
                  aria-label="Filter by application type"
                >
                  <option value="All">All Applications</option>
                  <option value="Clearance">Clearance</option>
                  <option value="Transcript">Transcript</option>
                  <option value="Grade Sheet">Grade Sheet</option>
                  <option value="Certificate">Certificate</option>
                </select>

                <div className="relative w-full sm:w-[300px]">
                  <Search
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A96A5]"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search requests..."
                    className="w-full h-11 rounded-xl border border-[#DDE6F3] bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/8 transition"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                    activeFilter === filter
                      ? 'bg-primary text-white'
                      : 'bg-[#F5F8FD] text-[#66758A] hover:text-primary'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center">
              <FileText size={22} />
            </div>
            <p className="mt-4 font-extrabold text-ink">No requests found</p>
            <p className="mt-1 text-sm text-muted">Try another filter or search term.</p>
          </div>
        ) : (
          <div className="p-5 sm:p-6">
            <div className="overflow-x-auto rounded-xl border-2 border-[#4B5563] bg-white">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-[#EEF3F9]">
                    <th className="border-r border-b border-[#4B5563] px-4 py-3 text-[11px] font-black uppercase tracking-[0.06em] text-[#39475A] whitespace-nowrap">Request ID</th>
                    <th className="border-r border-b border-[#4B5563] px-4 py-3 text-[11px] font-black uppercase tracking-[0.06em] text-[#39475A] whitespace-nowrap">Application Type</th>
                    <th className="border-r border-b border-[#4B5563] px-4 py-3 text-[11px] font-black uppercase tracking-[0.06em] text-[#39475A] whitespace-nowrap">Apply Date</th>
                    <th className="border-r border-b border-[#4B5563] px-4 py-3 text-[11px] font-black uppercase tracking-[0.06em] text-[#39475A] whitespace-nowrap">Status</th>
                    <th className="border-r border-b border-[#4B5563] px-4 py-3 text-[11px] font-black uppercase tracking-[0.06em] text-[#39475A] whitespace-nowrap">Current Stage</th>
                    <th className="border-r border-b border-[#4B5563] px-4 py-3 text-[11px] font-black uppercase tracking-[0.06em] text-[#39475A] whitespace-nowrap">Expected Delivery Date</th>
                    <th className="border-b border-[#4B5563] px-4 py-3 text-center text-[11px] font-black uppercase tracking-[0.06em] text-[#39475A] whitespace-nowrap">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((request, index) => {
                    const isClearance = request.documentType === 'Clearance'
                    const isLast = index === filteredRequests.length - 1

                    return (
                      <tr
                        key={request.id}
                        className="hover:bg-[#F8FBFF] transition-colors"
                      >
                        <td className={`border-r border-[#4B5563] px-4 py-4 align-middle ${isLast ? '' : 'border-b'}`}>
                          <p className="text-sm font-black text-primary whitespace-nowrap">{request.id}</p>
                        </td>

                        <td className={`border-r border-[#4B5563] px-4 py-4 align-middle ${isLast ? '' : 'border-b'}`}>
                          <div className="flex items-center gap-2.5 whitespace-nowrap">
                            <span className="w-8 h-8 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0">
                              {isClearance ? <ShieldCheck size={16} /> : <FileText size={16} />}
                            </span>
                            <span className="text-sm font-extrabold text-ink">
                              {displayApplicationType(request)}
                            </span>
                          </div>
                        </td>

                        <td className={`border-r border-[#4B5563] px-4 py-4 align-middle text-sm font-semibold text-[#526074] whitespace-nowrap ${isLast ? '' : 'border-b'}`}>
                          {request.submittedAt}
                        </td>

                        <td className={`border-r border-[#4B5563] px-4 py-4 align-middle whitespace-nowrap ${isLast ? '' : 'border-b'}`}>
                          <StatusBadge status={request.status} />
                        </td>

                        <td className={`border-r border-[#4B5563] px-4 py-4 align-middle ${isLast ? '' : 'border-b'}`}>
                          <p className="text-sm font-bold text-ink min-w-[150px]">
                            {request.currentStage || 'Submitted'}
                          </p>
                        </td>

                        <td className={`border-r border-[#4B5563] px-4 py-4 align-middle ${isLast ? '' : 'border-b'}`}>
                          <p className={`text-sm font-bold whitespace-nowrap ${
                            request.expectedDeliveryDate && !isClearance
                              ? 'text-ink'
                              : 'text-[#8793A3]'
                          }`}>
                            {displayExpectedDelivery(request)}
                          </p>
                        </td>

                        <td className={`px-4 py-4 align-middle text-center ${isLast ? '' : 'border-b border-[#4B5563]'}`}>
                          <button
                            type="button"
                            onClick={() => navigate(`/student/requests/${request.id}`)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#9CB9E3] bg-white text-sm font-extrabold text-primary hover:bg-primary-soft transition-colors whitespace-nowrap"
                          >
                            <Eye size={15} />
                            Details
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </StudentPageShell>
  )
}
