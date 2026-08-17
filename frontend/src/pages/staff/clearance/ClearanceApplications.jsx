import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ClearanceRequestTable from '../../../components/staff/clearance/ClearanceRequestTable.jsx'
import { getCurrentStaffUser } from '../../../services/mockAuth.js'
import {
  ADDITIONAL_CLEARANCE_ACADEMIC_UNITS,
  SUST_DEPARTMENTS,
} from '../../../services/clearanceConfig.js'
import {
  getClearanceRequests,
  updateClearanceRequest,
} from '../../../services/clearanceRequestStore.js'

export default function ClearanceApplications() {
  const [requests, setRequests] = useState([])
  const [query, setQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const staffUser = getCurrentStaffUser()
  const isDepartmentHead = staffUser?.role === 'clearance-department'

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
      const matchesDepartment =
        !isDepartmentHead ||
        departmentFilter === 'all' ||
        String(request.departmentCode || '').toUpperCase() === departmentFilter

      if (!matchesDepartment) return false
      if (!value) return true

      return `${request.id} ${request.studentName} ${request.studentId} ${request.departmentCode} ${request.department} ${request.status}`
        .toLowerCase()
        .includes(value)
    })
  }, [departmentFilter, isDepartmentHead, query, requests])

  return (
    <StaffLayout
      eyebrow="University Clearance"
      title="Clearance Applications"
      description={
        isDepartmentHead
          ? 'Only applications that have received No Due from all six initial clearance offices appear here. Filter by department before completing the final Department Head clearance.'
          : 'Review clearance applications assigned to your office and inspect the status recorded by the other clearance authorities.'
      }
    >
      <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <div className="relative w-full max-w-md">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8997A9]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by request ID, student or department"
              className="h-11 w-full rounded-xl border border-[#D6E0EC] bg-white pl-10 pr-4 text-sm text-ink outline-none focus:border-[#2D68C4] focus:ring-4 focus:ring-[#2D68C4]/10"
            />
          </div>

          {isDepartmentHead && (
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
