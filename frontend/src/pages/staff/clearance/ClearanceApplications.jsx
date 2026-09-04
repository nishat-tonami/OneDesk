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

function statusCategory(request, office) {
  const unit = request.clearanceUnits?.find((item) => item.key === office?.key)
  const status = unit?.status || 'pending'

  if (office?.level === 'head') {
    if (status === 'head-pending') return 'pending'
    if (status === 'edit-requested') return 'edit-requested'
    if (status === 'head-rejected') return 'sent-back'
    if (status === 'approved') return 'approved'
    return 'other'
  }

  if (status === 'pending') return 'pending'
  if (status === 'due') return 'due'
  if (status === 'edit-requested') return 'edit-requested'
  if (status === 'head-rejected') return 'returned'
  if (status === 'no-due') return 'head-pending'
  return 'other'
}

function statusFilterOptions(isHead = false) {
  if (isHead) {
    return [
      { value: 'pending', label: 'Pending' },
      { value: 'edit-requested', label: 'Edit Requested' },
      { value: 'sent-back', label: 'Sent Back' },
      { value: 'approved', label: 'Approved' },
      { value: 'all', label: 'All Applications' },
    ]
  }

  return [
    { value: 'pending', label: 'Pending' },
    { value: 'due', label: 'Due' },
    { value: 'edit-requested', label: 'Edit Requested' },
    { value: 'returned', label: 'Returned' },
    { value: 'head-pending', label: 'Head Pending' },
    { value: 'all', label: 'All Applications' },
  ]
}

export default function ClearanceApplications() {
  const [requests, setRequests] = useState([])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('pending')
  const [departmentFilter, setDepartmentFilter] = useState('all')

  const staffUser = getCurrentStaffUser()
  const currentOffice = getClearanceOfficeByRole(staffUser?.role)
  const isDepartmentRole = currentOffice?.key === 'department'
  const isOfficeHead = currentOffice?.level === 'head'
  const filterOptions = statusFilterOptions(isOfficeHead)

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
      const matchesStatus =
        statusFilter === 'all' || statusCategory(request, currentOffice) === statusFilter

      if (!matchesStatus) return false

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
  }, [currentOffice, departmentFilter, isDepartmentRole, query, requests, statusFilter])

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
          filterValue={statusFilter}
          onFilterChange={setStatusFilter}
          filterOptions={filterOptions}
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
