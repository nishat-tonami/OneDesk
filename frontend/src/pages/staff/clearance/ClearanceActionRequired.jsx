import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ClearanceRequestTable from '../../../components/staff/clearance/ClearanceRequestTable.jsx'
import AdminSearchFilterBar from '../../../components/staff/AdminSearchFilterBar.jsx'
import { getCurrentStaffUser } from '../../../services/mockAuth.js'
import { getClearanceOfficeByRole } from '../../../services/clearanceConfig.js'
import {
    getClearanceRequests,
    updateClearanceRequest,
} from '../../../services/clearanceRequestStore.js'

export default function ClearanceActionRequired() {
    const [requests, setRequests] = useState([])
    const [query, setQuery] = useState('')

    const staffUser = getCurrentStaffUser()
    const currentOffice = getClearanceOfficeByRole(staffUser?.role)
    const hideDepartmentColumn =
        currentOffice?.key === 'do' ||
        currentOffice?.key === 'department' ||
        staffUser?.role?.toLowerCase().includes('do') ||
        staffUser?.role?.toLowerCase().includes('dept')

    function refresh() {
        // Returned-by-Head requests only — this office's unit was rejected
        // and needs officer re-review, distinct from the pending inbox.
        const all = getClearanceRequests()
        setRequests(
            all.filter((request) => {
                const unit = request.clearanceUnits?.find((item) => item.key === currentOffice?.key)
                return unit?.status === 'head-rejected'
            }),
        )
    }

    useEffect(() => {
        refresh()
    }, [])

    function handleAction(requestId, action, note) {
        const result = updateClearanceRequest(requestId, action, note)
        refresh()
        return result
    }

    const filtered = useMemo(() => {
        const value = query.trim().toLowerCase()
        if (!value) return requests
        return requests.filter((request) =>
            `${request.id} ${request.studentName} ${request.studentId} ${request.departmentCode} ${request.department}`
                .toLowerCase()
                .includes(value),
        )
    }, [query, requests])

    return (
        <StaffLayout
            title="Action Required"
            description="Applications returned by the Office Head that need your review."
        >
            <div className="mt-7 flex flex-col gap-3">
                <AdminSearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    searchPlaceholder="Search by request ID, student or department"
                    hideFilter
                />
                <p className="self-end text-xs font-bold text-muted">
                    {filtered.length} application{filtered.length === 1 ? '' : 's'}
                </p>
            </div>

            <section className="mt-5">
                <ClearanceRequestTable
                    requests={filtered}
                    onAction={handleAction}
                    showDepartment={!hideDepartmentColumn}
                />
            </section>
        </StaffLayout>
    )
}