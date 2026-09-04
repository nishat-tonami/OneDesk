import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import AdminSearchFilterBar from '../../../components/staff/AdminSearchFilterBar.jsx'
import { getDeptHeadRequests } from '../../../services/deptHeadRequestStore.js'

function renderStatus(request) {
    const rawStatus = (request.status || 'Pending').toLowerCase()

    if (rawStatus.includes('approved')) {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFE7CD] bg-[#EAF8EF] px-2.5 py-1 text-xs font-extrabold text-[#257A45]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#257A45]" />
                Approved
            </span>
        )
    }

    if (rawStatus.includes('rejected')) {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F3C6C6] bg-[#FFF0F0] px-2.5 py-1 text-xs font-extrabold text-[#B13A3A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B13A3A]" />
                Rejected
            </span>
        )
    }

    if (rawStatus.includes('sent back')) {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2EAF5] bg-[#F7F9FC] px-2.5 py-1 text-xs font-extrabold text-[#4A5568]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#718096]" />
                Sent Back
            </span>
        )
    }

    if (rawStatus.includes('requested edit') || rawStatus.includes('edit')) {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E9D8FD] bg-[#FAF5FF] px-2.5 py-1 text-xs font-extrabold text-[#6B46C1]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6B46C1]" />
                Requested Edit
            </span>
        )
    }

    // Default: Pending
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5E2B3] bg-[#FFFBF0] px-2.5 py-1 text-xs font-extrabold text-[#B7791F]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B7791F]" />
            Pending
        </span>
    )
}

export default function DeptHeadRequestList({ documentType }) {
    const [requests, setRequests] = useState([])
    const [query, setQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState('')

    useEffect(() => {
        setRequests(getDeptHeadRequests(documentType))
    }, [documentType])

    const filtered = useMemo(() => {
        return requests.filter((request) => {
            const matchesQuery = !query.trim() || `${request.id} ${request.studentName} ${request.studentId || ''} ${request.registrationNo || ''}`
                .toLowerCase()
                .includes(query.trim().toLowerCase())

            const matchesStatus = !statusFilter || (request.status || 'pending').toLowerCase().includes(statusFilter.toLowerCase())

            return matchesQuery && matchesStatus
        })
    }, [query, statusFilter, requests])

    return (
        <StaffLayout
            eyebrow="Department Head"
            title={`${documentType} Requests`}
            description="Requests forwarded by Application Verification, pending departmental endorsement."
        >
            <div className="mt-8">
                <AdminSearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    searchPlaceholder="Search by request ID, student name, or registration ID"
                    filterOptions={[
                        { label: 'All', value: '' },
                        { label: 'Pending', value: 'pending' },
                        { label: 'Approved', value: 'approved' },
                        { label: 'Rejected', value: 'rejected' },
                        { label: 'Sent Back', value: 'sent back' },
                    ]}
                    selectedFilter={statusFilter}
                    onFilterChange={setStatusFilter}
                />
            </div>

            <div className="mt-6">
                <div className="mb-3 text-right">
                    <span className="text-xs font-bold text-muted">
                        {filtered.length} {filtered.length === 1 ? 'application' : 'applications'}
                    </span>
                </div>

                {filtered.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#C8D9F5] bg-white/50 py-16 text-center">
                        <p className="text-sm font-bold text-ink">
                            No {documentType.toLowerCase()} requests found.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-[#E2EAF5] bg-white">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F7F9FC] text-xs font-black uppercase tracking-wide text-muted">
                                <tr>
                                    <th className="px-4 py-3">Request ID</th>
                                    <th className="px-4 py-3">Student</th>
                                    <th className="px-4 py-3">Reg ID</th>
                                    <th className="px-4 py-3">Session</th>
                                    <th className="px-4 py-3">Submitted At</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2EAF5]">
                                {filtered.map((request) => {
                                    const displaySession = request.session || request.academicSession || request.studentDetails?.session || '—'

                                    return (
                                        <tr key={request.id} className="hover:bg-[#F9FBFC] transition-colors">
                                            <td className="px-4 py-4 font-bold text-ink">{request.id}</td>
                                            <td className="px-4 py-4 font-medium text-ink">{request.studentName}</td>
                                            <td className="px-4 py-4 text-muted">{request.studentId || request.registrationNo || '—'}</td>
                                            <td className="px-4 py-4 text-muted">{displaySession}</td>
                                            <td className="px-4 py-4 text-muted">{request.submittedAt || '—'}</td>
                                            <td className="px-4 py-4">{renderStatus(request)}</td>
                                            <td className="px-4 py-4 text-right">
                                                <Link
                                                    to={`/staff/dept-head/requests/${request.id}`}
                                                    className="rounded-lg border border-[#BFD1EF] bg-[#F3F7FE] px-3 py-1.5 text-xs font-extrabold text-[#2D68C4] hover:bg-[#EAF2FD]"
                                                >
                                                    Review
                                                </Link>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </StaffLayout>
    )
}