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

// The live queue is a pending-only inbox for every role now — items
// already actioned, returned, or due live in History / Action Required
// instead. This applies to officers and heads alike.
function isActionablePending(request, office) {
  const unit = request.clearanceUnits?.find((item) => item.key === office?.key)
  if (!unit) return false
  return office?.level === 'head' ? unit.status === 'head-pending' : unit.status === 'pending'
}

export default function ClearanceApplications() {
  const [requests, setRequests] = useState([])
  const [query, setQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('all')

  const staffUser = getCurrentStaffUser()
  const currentOffice = getClearanceOfficeByRole(staffUser?.role)
  const isDepartmentRole = currentOffice?.key === 'department'

  const hideDepartmentColumn =
    currentOffice?.key === 'do' ||
    currentOffice?.key === 'department' ||
    staffUser?.role?.toLowerCase().includes('do') ||
    staffUser?.role?.toLowerCase().includes('dept')

  function refresh() {
    setRequests(getClearanceRequests())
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

    return requests.filter((request) => {
      if (!isActionablePending(request, currentOffice)) return false

      const matchesDepartment =
        !isDepartmentRole ||
        departmentFilter === 'all' ||
        String(request.departmentCode || '').toUpperCase() === departmentFilter

      if (!matchesDepartment) return false
      if (!value) return true

      return `${request.id} ${request.studentName} ${request.studentId} ${request.departmentCode} ${request.department} ${request.status}`
        .toLowerCase()
        .includes(value)
    })
  }, [currentOffice, departmentFilter, isDepartmentRole, query, requests])

  return (
    <StaffLayout
      title="Clearance Applications"
      description={
        isDepartmentRole
          ? isOfficeHead
            ? 'Review No Due recommendations forwarded by the Departmental Clearance Officer. Use the department filter to locate the relevant applications.'
            : 'Applications appear here after all six initial office heads approve. Record the departmental decision and forward No Due recommendations to the Department Head.'
          : isOfficeHead
            ? ''
            : ''
      }
    >
      <div className="mt-7 flex flex-col gap-3">
        <AdminSearchFilterBar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search by request ID, student or department"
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
