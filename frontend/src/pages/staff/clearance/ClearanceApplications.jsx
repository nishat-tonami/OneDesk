import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ClearanceRequestTable from '../../../components/staff/clearance/ClearanceRequestTable.jsx'
import { getCurrentStaffUser } from '../../../services/mockAuth.js'
import {
  ADDITIONAL_CLEARANCE_ACADEMIC_UNITS,
  SUST_DEPARTMENTS,
  getClearanceOfficeByRole,
} from '../../../services/clearanceConfig.js'
import {
  getClearanceRequests,
  updateClearanceRequest,
} from '../../../services/clearanceRequestStore.js'

function statusCategory(request, office) {
  const unit = request.clearanceUnits?.find((item) => item.key === office?.key)
  const status = unit?.status || 'pending'

  if (office?.level === 'head') {
    if (status === 'head-pending') return 'pending'
    if (status === 'no-due') return 'approved'
    if (status === 'head-rejected') return 'rejected'
    return 'other'
  }

  if (status === 'pending') return 'pending'
  if (status === 'head-pending') return 'awaiting-head'
  if (status === 'no-due') return 'approved'
  if (status === 'due') return 'due'
  if (status === 'head-rejected') return 'returned'
  return 'other'
}

function statusFilterOptions(office) {
  if (office?.level === 'head') {
    return [
      { value: 'pending', label: 'Pending' },
      { value: 'approved', label: 'Approved' },
      { value: 'rejected', label: 'Rejected' },
      { value: 'all', label: 'All Applications' },
    ]
  }

  return [
    { value: 'pending', label: 'Pending' },
    { value: 'awaiting-head', label: 'Awaiting Head Approval' },
    { value: 'approved', label: 'Approved' },
    { value: 'due', label: 'Due' },
    { value: 'returned', label: 'Returned by Head' },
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
  const filterOptions = statusFilterOptions(currentOffice)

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
      eyebrow="University Clearance"
      title="Clearance Applications"
      description={
        isDepartmentRole
          ? isOfficeHead
            ? 'Review No Due recommendations forwarded by the Departmental Clearance Officer. Use the department filter to locate the relevant applications.'
            : 'Applications appear here after all six initial office heads approve. Record the departmental decision and forward No Due recommendations to the Department Head.'
          : isOfficeHead
            ? 'Review No Due recommendations forwarded by your own Clearance Officer. Other clearance offices are not shown in this workspace.'
            : 'Review clearance applications assigned to your office. No Due recommendations are forwarded to your Office Head for approval.'
      }
    >
      <div className="mt-7 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap">
          <div className="relative w-full max-w-md">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8997A9]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by request ID, student or department"
              className="h-11 w-full rounded-xl border border-[#D6E0EC] bg-white pl-10 pr-4 text-sm text-ink outline-none focus:border-[#2D68C4] focus:ring-4 focus:ring-[#2D68C4]/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 w-full max-w-[220px] rounded-xl border border-[#D6E0EC] bg-white px-3.5 text-sm font-bold text-ink outline-none focus:border-[#2D68C4] focus:ring-4 focus:ring-[#2D68C4]/10"
            aria-label="Filter clearance applications by status"
          >
            {filterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {isDepartmentRole && (
            <select
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
              className="h-11 w-full max-w-sm rounded-xl border border-[#D6E0EC] bg-white px-3.5 text-sm font-bold text-ink outline-none focus:border-[#2D68C4] focus:ring-4 focus:ring-[#2D68C4]/10"
              aria-label="Filter clearance applications by department"
            >
              <option value="all">All Departments</option>
              <optgroup label="SUST Departments (27)">
                {SUST_DEPARTMENTS.map((department) => (
                  <option key={department.code} value={department.code}>
                    {department.code} — {department.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Institute Academic Unit">
                {ADDITIONAL_CLEARANCE_ACADEMIC_UNITS.map((unit) => (
                  <option key={unit.code} value={unit.code}>
                    {unit.code} — {unit.name}
                  </option>
                ))}
              </optgroup>
            </select>
          )}
        </div>

        <p className="shrink-0 text-xs font-bold text-muted">
          {filtered.length} application{filtered.length === 1 ? '' : 's'}
        </p>
      </div>

      <section className="mt-5">
        <ClearanceRequestTable requests={filtered} onAction={handleAction} />
      </section>
    </StaffLayout>
  )
}
