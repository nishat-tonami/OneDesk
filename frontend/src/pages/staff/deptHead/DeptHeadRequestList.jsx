import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import AdminSearchFilterBar from '../../../components/staff/AdminSearchFilterBar.jsx'
import useStageQueue from '../../../hooks/useStageQueue.js'
import { tierLabel, toTypeEnum, formatDateTime } from '../../../utils/applicationLabels.js'

function scopeText(request) {
    if (request.semesters.length) return request.semesters.join(', ')
    return `${request.copies} ${request.copies === 1 ? 'copy' : 'copies'}`
}

export default function DeptHeadRequestList({ documentType }) {
    const [query, setQuery] = useState('')
    const { applications, loading, error } = useStageQueue({ documentType: toTypeEnum(documentType) })

    const filtered = useMemo(() => {
        const value = query.trim().toLowerCase()
        if (!value) return applications
        return applications.filter((r) =>
            `${r.applicationNo} ${r.studentName} ${r.registrationNo}`.toLowerCase().includes(value),
        )
    }, [query, applications])

    return (
        <StaffLayout
            eyebrow="Department Head"
            title={`${documentType} Requests`}
            description="Applications from your department waiting for your approval."
        >
            <div className="mt-8">
                <AdminSearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    searchPlaceholder="Search by application no, student name, or registration no"
                    filterOptions={[]}
                />
            </div>

            <div className="mt-6">
                <div className="mb-3 text-right">
                    <span className="text-xs font-bold text-muted">
                        {filtered.length} {filtered.length === 1 ? 'application' : 'applications'}
                    </span>
                </div>

                {loading || error || filtered.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#C8D9F5] bg-white/50 py-16 text-center">
                        <p className="text-sm font-bold text-ink">
                            {loading ? 'Loading…' : error || `No ${documentType.toLowerCase()} requests found.`}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-[#E2EAF5] bg-white">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F7F9FC] text-xs font-black uppercase tracking-wide text-muted">
                                <tr>
                                    <th className="px-4 py-3">Application No</th>
                                    <th className="px-4 py-3">Student</th>
                                    <th className="px-4 py-3">Reg No</th>
                                    <th className="px-4 py-3">Requested</th>
                                    <th className="px-4 py-3">Delivery</th>
                                    <th className="px-4 py-3">Submitted At</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2EAF5]">
                                {filtered.map((request) => (
                                    <tr key={request.id} className="hover:bg-[#F9FBFC] transition-colors">
                                        <td className="px-4 py-4 font-bold text-ink">{request.applicationNo}</td>
                                        <td className="px-4 py-4 font-medium text-ink">{request.studentName}</td>
                                        <td className="px-4 py-4 text-muted">{request.registrationNo}</td>
                                        <td className="px-4 py-4 text-muted">{scopeText(request)}</td>
                                        <td className="px-4 py-4 text-muted">{tierLabel(request.serviceTier)}</td>
                                        <td className="px-4 py-4 text-muted">{formatDateTime(request.submittedAt)}</td>
                                        <td className="px-4 py-4 text-right">
                                            <Link
                                                to={`/staff/dept-head/requests/${request.id}`}
                                                className="rounded-lg border border-[#BFD1EF] bg-[#F3F7FE] px-3 py-1.5 text-xs font-extrabold text-[#2D68C4] hover:bg-[#EAF2FD]"
                                            >
                                                Review
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </StaffLayout>
    )
}