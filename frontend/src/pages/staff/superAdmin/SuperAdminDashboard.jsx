import { useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import SuperAdminRequestTable from '../../../components/staff/superAdmin/SuperAdminRequestTable.jsx'
import { getSuperAdminRequests, updateSuperAdminRequest } from '../../../services/superAdminRequestStore.js'

const DASHBOARD_TYPE_ORDER = ['Clearance', 'Certificate', 'Grade Sheet', 'Transcript']

function getBalancedLatestApplications(allRequests, limit = 10) {
  const featured = DASHBOARD_TYPE_ORDER
    .map((documentType) => allRequests.find((request) => request.documentType === documentType))
    .filter(Boolean)

  const featuredIds = new Set(featured.map((request) => request.id))
  const remaining = allRequests.filter((request) => !featuredIds.has(request.id))

  return [...featured, ...remaining].slice(0, limit)
}

export default function SuperAdminDashboard() {
  const [, setVersion] = useState(0)
  const requests = getBalancedLatestApplications(getSuperAdminRequests())

  function handleAction(requestId, action, note) {
    const result = updateSuperAdminRequest(requestId, action, note)
    if (result?.success) setVersion((value) => value + 1)
    return result
  }

  return (
    <StaffLayout
      eyebrow="Global Administration"
      title="Super Admin Dashboard"
      description="Monitor applications across all document types and processing stages."
    >
      <section className="mt-7">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-ink">Latest Applications</h2>
            <p className="mt-1 text-sm text-muted">Combined Clearance, Transcript, Certificate and Grade Sheet applications.</p>
          </div>
        </div>
        <SuperAdminRequestTable requests={requests} onAction={handleAction} />
      </section>
    </StaffLayout>
  )
}
