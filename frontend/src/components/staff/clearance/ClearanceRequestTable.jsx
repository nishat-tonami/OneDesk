import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getClearanceOfficeSummary } from '../../../services/clearanceRequestStore.js'
import ClearanceActionPanel from './ClearanceActionPanel.jsx'
import ClearanceStatusBadge from './ClearanceStatusBadge.jsx'

function officeStageText(status, isHead) {
  if (isHead) {
    if (status === 'head-pending') return 'Awaiting Head Review'
    if (status === 'no-due') return 'Approved by Head'
    if (status === 'head-rejected') return 'Rejected by Head'
    return 'Not Sent to Head'
  }

  if (status === 'head-pending') return 'Awaiting Office Head'
  if (status === 'no-due') return 'Office Cleared'
  if (status === 'due') return 'Due Recorded'
  if (status === 'edit-requested') return 'Student Correction'
  if (status === 'head-rejected') return 'Returned by Office Head'
  return 'Officer Review'
}

export default function ClearanceRequestTable({ requests, onAction, showActions = true }) {
  if (!requests.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D9E3F0] bg-white px-6 py-12 text-center">
        <p className="text-sm font-extrabold text-ink">No clearance applications found.</p>
      </div>
    )
  }

  const firstSummary = getClearanceOfficeSummary(requests[0])
  const isHead = firstSummary.office?.level === 'head'

  return (
    <div className="overflow-hidden rounded-2xl border border-[#DDE6F2] bg-white">
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-[10%]" />
          <col className="w-[19%]" />
          <col className="w-[8%]" />
          <col className="w-[10%]" />
          <col className="w-[10%]" />
          <col className="w-[14%]" />
          <col className="w-[12%]" />
          {showActions && <col className="w-[17%]" />}
        </colgroup>
        <thead className="bg-[#F7F9FC]">
          <tr className="border-b border-[#DDE6F2] text-left">
            {[
              'Request ID',
              'Student',
              'Department',
              'Submitted',
              'My Status',
              'Office Stage',
              'Details',
              ...(showActions ? ['Actions'] : []),
            ].map((heading) => (
              <th key={heading} className="whitespace-nowrap px-1.5 py-2.5 text-[10px] font-black uppercase tracking-[0.05em] text-[#617086]">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => {
            const summary = getClearanceOfficeSummary(request)
            const unit = summary.unit

            return (
              <tr key={request.id} className="border-b border-[#EDF1F6] last:border-b-0 align-middle">
                <td className="whitespace-nowrap px-1.5 py-2.5 text-[11px] font-black text-[#2D68C4]">{request.id}</td>
                <td className="px-1.5 py-2.5">
                  <p className="truncate whitespace-nowrap text-[11px] font-extrabold text-ink">{request.studentName}</p>
                  <p className="mt-0.5 truncate whitespace-nowrap text-[10px] text-muted">{request.studentId}</p>
                </td>
                <td className="whitespace-nowrap px-1.5 py-2.5 text-[11px] font-bold text-ink">{request.departmentCode || '—'}</td>
                <td className="whitespace-nowrap px-1.5 py-2.5 text-[11px] text-muted">{request.submittedAt}</td>
                <td className="whitespace-nowrap px-1.5 py-2.5"><ClearanceStatusBadge status={unit?.status} /></td>
                <td className="px-1.5 py-2.5">
                  <p className="truncate whitespace-nowrap text-[11px] font-extrabold leading-4 text-ink">{officeStageText(unit?.status, isHead)}</p>
                </td>
                <td className="whitespace-nowrap px-1.5 py-2.5">
                  <Link to={`/staff/clearance/applications/${request.id}`} className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-extrabold text-[#2D68C4]">
                    <Eye size={13} />
                    View Details
                  </Link>
                </td>
                {showActions && (
                  <td className="whitespace-nowrap px-1.5 py-2.5">
                    <ClearanceActionPanel request={request} onAction={onAction} compact />
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
