import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import AdminSearchFilterBar from '../../../components/staff/AdminSearchFilterBar.jsx'
import ActionRequiredQueue from '../../../components/staff/ActionRequiredQueue.jsx'
import { getDeptHeadActionRequiredRequests } from '../../../services/deptHeadRequestStore.js'

export default function DeptHeadActionRequired() {
    const [requests, setRequests] = useState([])
    const [query, setQuery] = useState('')

    useEffect(() => {
        setRequests(getDeptHeadActionRequiredRequests())
    }, [])

    const filtered = useMemo(() => {
        const value = query.trim().toLowerCase()
        if (!value) return requests
        return requests.filter((request) =>
            `${request.id} ${request.studentName} ${request.studentId}`.toLowerCase().includes(value),
        )
    }, [query, requests])

    return (
        <StaffLayout
            eyebrow="Department Head"
            title="Action Required"
            description="Applications sent back to Department Review by the Controller of Examinations Office."
        >
            <div className="mt-8">
                <AdminSearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    searchPlaceholder="Search by request ID or student"
                    filterOptions={[]}
                />
            </div>

            <div className="mt-5">
                <ActionRequiredQueue
                    requests={filtered}
                    reviewPathBuilder={(id) => `/staff/dept-head/requests/${id}`}
                    emptyMessage="Nothing has been sent back to Department Review."
                />
            </div>
        </StaffLayout>
    )
}