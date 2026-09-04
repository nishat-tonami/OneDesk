import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import { getDeptHeadRequests } from '../../../services/deptHeadRequestStore.js'

export default function DeptHeadDashboard() {
    const [requests, setRequests] = useState([])

    useEffect(() => {
        const data = getDeptHeadRequests()
        setRequests(data)
    }, [])

    // Display latest 5 requests
    const latestRequests = requests.slice(0, 5)

    return (
        <StaffLayout
            eyebrow="Department of Software Engineering"
            title="Department Head Dashboard"
            description="Review departmental dues and endorse applications before they proceed to the Controller of Examinations Office."
        >
            <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-xs font-black uppercase tracking-wider text-primary">Latest Applications</p>
                        <h2 className="text-base font-black text-ink">Recent Transcript, Certificate & Grade Sheet submissions</h2>
                    </div>
                    <span className="text-xs font-bold text-muted">Showing latest 5</span>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#E2EAF5] bg-white shadow-xs">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#E2EAF5] bg-[#F8FAFC] text-[11px] font-black uppercase tracking-wider text-muted">
                            <tr>
                                <th className="py-3.5 px-4">Request ID</th>
                                <th className="py-3.5 px-4">Student</th>
                                <th className="py-3.5 px-4">Reg ID</th>
                                <th className="py-3.5 px-4">Session</th>
                                <th className="py-3.5 px-4">Document</th>
                                <th className="py-3.5 px-4">Submitted At</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-4 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F0F4F9]">
                            {latestRequests.length > 0 ? (
                                latestRequests.map((req) => {
                                    // Safely pull session from applicationData or root object
                                    const session = req.applicationData?.session || req.session || '—'
                                    const regId = req.applicationData?.registrationNumber || req.studentId || '—'

                                    return (
                                        <tr key={req.id} className="hover:bg-[#F8FAFC] transition-colors">
                                            <td className="py-3.5 px-4 font-black text-ink">{req.id}</td>
                                            <td className="py-3.5 px-4 font-bold text-ink">{req.studentName}</td>
                                            <td className="py-3.5 px-4 text-muted font-medium">{regId}</td>
                                            <td className="py-3.5 px-4 text-muted font-medium">{session}</td>
                                            <td className="py-3.5 px-4 font-bold text-ink">{req.documentType}</td>
                                            <td className="py-3.5 px-4 text-muted">{req.submittedAt}</td>
                                            <td className="py-3.5 px-4">
                                                <span className="inline-flex items-center rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-bold text-[#D97706]">
                                                    • {req.deptHeadStatus || 'Pending'}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4 text-center">
                                                <Link
                                                    to={`/staff/dept-head/requests/${req.id}`}
                                                    className="inline-flex items-center rounded-lg border border-[#C8D9F5] bg-[#F3F7FE] px-3 py-1.5 text-xs font-extrabold text-[#2D68C4] hover:bg-[#E4EEFE]"
                                                >
                                                    Review
                                                </Link>
                                            </td>
                                        </tr>
                                    )
                                })
                            ) : (
                                <tr>
                                    <td colSpan={8} className="py-8 text-center text-sm text-muted">
                                        No pending applications found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </StaffLayout>
    )
}