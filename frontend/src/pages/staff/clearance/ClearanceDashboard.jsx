import { useEffect, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ClearanceRequestTable from '../../../components/staff/clearance/ClearanceRequestTable.jsx'
import { getCurrentStaffUser } from '../../../services/mockAuth.js'
import {
  getClearanceRequests,
  updateClearanceRequest,
} from '../../../services/clearanceRequestStore.js'
import { getClearanceOfficeByRole } from '../../../services/clearanceConfig.js'

export default function ClearanceDashboard() {
  const [requests, setRequests] = useState([])
  const staffUser = getCurrentStaffUser()
  const office = getClearanceOfficeByRole(staffUser?.role)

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

  const latest = requests.slice(0, 5)
  const officeName = staffUser?.role === 'clearance-department'
    ? 'Department Clearance'
    : office?.name || 'Clearance Office'

  return (
    <StaffLayout
      eyebrow="University Clearance"
      title={`${officeName} Dashboard`}
      description={
        staffUser?.role === 'clearance-department'
          ? 'Review final departmental clearance applications after all six initial university offices have recorded No Due. Use the Clearance Applications page to filter by department.'
          : 'Review student clearance applications and record No Due, outstanding dues, or required student corrections.'
      }
    >
      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">Latest Applications</p>
            <h2 className="mt-1 text-xl font-black text-ink">Recent clearance submissions</h2>
          </div>
          <p className="text-xs font-bold text-muted">Showing latest {latest.length}</p>
        </div>

        <ClearanceRequestTable requests={latest} onAction={handleAction} />
      </section>
    </StaffLayout>
  )
}
