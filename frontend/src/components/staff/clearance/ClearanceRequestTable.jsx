import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getClearanceOfficeSummary } from '../../../services/clearanceRequestStore.js'
import ClearanceActionPanel from './ClearanceActionPanel.jsx'
import ClearanceStatusBadge from './ClearanceStatusBadge.jsx'

export default function ClearanceRequestTable({ requests, onAction, showActions = true }) {
  if (!requests.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D9E3F0] bg-white px-6 py-12 text-center">
        <p className="text-sm font-extrabold text-ink">No clearance applications found.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#DDE6F2] bg-white">
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-[8%]" />
          <col className="w-[14%]" />
          <col className="w-[7%]" />
          <col className="w-[9%]" />
          <col className="w-[9%]" />
          <col className={showActions ? 'w-[14%]' : 'w-[25%]'} />
          <col className={showActions ? 'w-[10%]' : 'w-[18%]'} />
          {showActions && <col className="w-[29%]" />}
        </colgroup>
        <thead className="bg-[#F7F9FC]">
          <tr className="border-b border-[#DDE6F2] text-left">
            {['Request ID', 'Student', 'Department', 'Submitted', 'My Status', 'Overall Progress', 'Details', ...(showActions ? ['Actions'] : [])].map((heading) => (
              <th key={heading} className="px-2.5 py-4 text-[10px] font-black uppercase tracking-[0.07em] text-[#617086]">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => {
            const summary = getClearanceOfficeSummary(request)
            const state = request.clearanceProgress || {}
            const parallelText = `${state.parallelNoDue || 0}/${state.parallelTotal || 6} No Due`
            const overallText = state.fullyCleared
              ? 'Clearance Completed'
              : state.parallelComplete
                ? 'Awaiting Department'
                : parallelText

            return (
              <tr key={request.id} className="border-b border-[#EDF1F6] last:border-b-0 align-top">
                <td className="break-words px-2.5 py-5 text-xs font-black text-[#2D68C4]">{request.id}</td>
                <td className="px-2.5 py-5">
                  <p className="break-words text-xs font-extrabold text-ink">{request.studentName}</p>
                  <p className="mt-1 break-words text-[11px] text-muted">{request.studentId}</p>
                </td>
                <td className="break-words px-2.5 py-5 text-xs font-bold text-ink">{request.departmentCode || '—'}</td>
                <td className="px-2.5 py-5 text-xs text-muted">{request.submittedAt}</td>
                <td className="px-2.5 py-5"><ClearanceStatusBadge status={summary.unit?.status} /></td>
                <td className="px-2.5 py-5">
                  <p className="text-xs font-extrabold text-ink">{overallText}</p>
                  <p className="mt-1 text-[11px] leading-4 text-muted">{request.currentStage}</p>
                </td>
                <td className="px-2.5 py-5">
                  <Link to={`/staff/clearance/applications/${request.id}`} className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-extrabold text-[#2D68C4]">
                    <Eye size={15} />
                    View Details
                  </Link>
                </td>
                {showActions && (
                  <td className="px-2.5 py-5">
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
