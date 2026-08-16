import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import SuperAdminRequestTable from '../../../components/staff/superAdmin/SuperAdminRequestTable.jsx'
import { getSuperAdminRequests, updateSuperAdminRequest } from '../../../services/superAdminRequestStore.js'

const titles = {
  Clearance: 'Clearance Applications',
  Transcript: 'Transcript Applications',
  Certificate: 'Certificate Applications',
  'Grade Sheet': 'Grade Sheet Applications',
}

export default function SuperAdminRequestList({ documentType }) {
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState('All')
  const [, setVersion] = useState(0)
  const requests = getSuperAdminRequests(documentType)

  const stages = useMemo(
    () => ['All', ...new Set(requests.map((request) => request.currentStage).filter(Boolean))],
    [requests],
  )

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return requests.filter((request) => {
      const matchesStage = stage === 'All' || request.currentStage === stage
      const haystack = `${request.id} ${request.studentName} ${request.studentId} ${request.departmentCode || ''}`.toLowerCase()
      return matchesStage && (!normalizedQuery || haystack.includes(normalizedQuery))
    })
  }, [requests, query, stage])

  function handleAction(requestId, action, note) {
    const result = updateSuperAdminRequest(requestId, action, note)
    if (result?.success) setVersion((value) => value + 1)
    return result
  }

  return (
    <StaffLayout
      eyebrow="Super Administration"
      title={titles[documentType] || 'Applications'}
      description={documentType === 'Clearance'
        ? 'View every clearance application and override the normal clearance workflow when required.'
        : `View and manage ${documentType} applications at any processing stage.`}
    >
      <div className="mt-7 rounded-2xl border border-[#E0E8F3] bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by request ID, student or department"
              className="h-11 w-full rounded-xl border border-[#DCE5F0] pl-10 pr-3 text-sm text-ink outline-none focus:border-primary"
            />
          </label>
          <select
            value={stage}
            onChange={(event) => setStage(event.target.value)}
            className="h-11 min-w-[220px] rounded-xl border border-[#DCE5F0] bg-white px-3 text-sm font-bold text-ink outline-none focus:border-primary"
          >
            {stages.map((item) => <option key={item} value={item}>{item === 'All' ? 'All Stages' : item}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <SuperAdminRequestTable requests={filtered} onAction={handleAction} />
      </div>
    </StaffLayout>
  )
}
