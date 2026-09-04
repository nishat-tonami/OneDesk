import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ControllerRequestTable from '../../../components/staff/controller/ControllerRequestTable.jsx'
import AdminSearchFilterBar from '../../../components/staff/AdminSearchFilterBar.jsx'
import { getControllerRequests, updateControllerRequest } from '../../../services/controllerRequestStore.js'

const CONTROLLER_STATUS_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Completed', label: 'Approved' },
  { value: 'Edit Requested', label: 'Request Corrected' },
  { value: 'Sent Back', label: 'Sent Back' },
  { value: 'Rejected', label: 'Rejected' },
]

const pageConfig = {
  Transcript: {
    title: 'Transcript Requests',
    description: 'Review transcript applications received by the Controller Office.',
  },
  Certificate: {
    title: 'Certificate Requests',
    description: 'Review provisional, original and duplicate certificate applications received by the Controller Office.',
  },
  'Grade Sheet': {
    title: 'Grade Sheet Requests',
    description: 'Review grade sheet applications and their selected semester information.',
  },
}

export default function ControllerRequestList({ documentType }) {
  const [requests, setRequests] = useState([])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const config = pageConfig[documentType]

  function refresh() {
    setRequests(getControllerRequests().filter((request) => request.documentType === documentType))
  }

  useEffect(() => {
    refresh()
  }, [documentType])

  function handleAction(requestId, action, note) {
    updateControllerRequest(requestId, action, note)
    refresh()
  }

  const filteredRequests = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return requests.filter((request) => {
      const matchesSearch =
        !normalizedQuery ||
        request.id.toLowerCase().includes(normalizedQuery) ||
        request.studentName.toLowerCase().includes(normalizedQuery) ||
        request.studentId.toLowerCase().includes(normalizedQuery)
      const matchesStatus = statusFilter === 'All' || request.controllerStatus === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [requests, query, statusFilter])

  return (
    <StaffLayout
      eyebrow="Controller of Examinations Office"
      title={config.title}
      description={config.description}
    >
      <div className="mt-8">
        <AdminSearchFilterBar
          query={query}
          onQueryChange={setQuery}
          filterValue={statusFilter}
          onFilterChange={setStatusFilter}
          filterOptions={CONTROLLER_STATUS_OPTIONS}
        />
      </div>

      <div className="mt-5">
        <ControllerRequestTable requests={filteredRequests} onAction={handleAction} />
      </div>
    </StaffLayout>
  )
}
