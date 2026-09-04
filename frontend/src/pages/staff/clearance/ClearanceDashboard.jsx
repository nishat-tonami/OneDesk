import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ClearanceRequestTable from '../../../components/staff/clearance/ClearanceRequestTable.jsx'
import { getCurrentStaffUser } from '../../../services/mockAuth.js'
import {
  getClearanceOfficeSummary,
  getClearanceRequests,
  updateClearanceRequest,
} from '../../../services/clearanceRequestStore.js'
import { getClearanceOfficeByRole } from '../../../services/clearanceConfig.js'

function isPendingForCurrentClearanceRole(request) {
  const summary = getClearanceOfficeSummary(request)
  const status = summary.unit?.status

  if (summary.office?.level === 'head') return status === 'head-pending'
  return status === 'pending'
}

export default function ClearanceDashboard() {
  const [requests, setRequests] = useState([])
  const staffUser = getCurrentStaffUser()
  const office = getClearanceOfficeByRole(staffUser?.role)
  const isOfficeHead = office?.level === 'head'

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

  const pendingRequests = useMemo(
    () => requests.filter(isPendingForCurrentClearanceRole),
    [requests],
  )
  const latest = pendingRequests.slice(0, 5)
  const isDepartmentRole = office?.key === 'department'
  const hideDepartmentColumn =
    office?.key === 'do' ||
    office?.key === 'department' ||
    staffUser?.role?.toLowerCase().includes('do') ||
    staffUser?.role?.toLowerCase().includes('dept')

  const officeName = isDepartmentRole
    ? isOfficeHead ? 'Department Head' : 'Departmental Clearance Officer'
    : isOfficeHead
      ? `${office?.name || 'Clearance Office'} Head`
      : office?.name || 'Clearance Office'

  return (
    <StaffLayout
      eyebrow=""
      title={`${officeName} Dashboard`}
      description={
        isDepartmentRole
          ? isOfficeHead
            ? 'Review No Due recommendations forwarded by the Departmental Clearance Officer and Accept or Reject the final departmental clearance.'
            : 'Review departmental clearance applications after all six initial office heads have approved them.'
          : ''
      }
    >
      <section className="mt-6">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-[#2D68C4]">
              Latest Applications
            </p>
            <h2 className="mt-1 text-lg font-black text-ink">
              Recent pending clearance submissions
            </h2>
          </div>
          <p className="text-xs font-bold text-muted">Showing latest {latest.length}</p>
        </div>

        <ClearanceRequestTable
          requests={latest}
          onAction={handleAction}
          showDepartment={!hideDepartmentColumn}
        />
      </section>
    </StaffLayout>
  )
}