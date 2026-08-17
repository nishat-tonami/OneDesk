import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import SuperAdminActionPanel from './SuperAdminActionPanel.jsx'
import SuperAdminStatusBadge from './SuperAdminStatusBadge.jsx'

export default function SuperAdminRequestTable({ requests, onAction }) {
  if (!requests.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D9E3F0] bg-white px-6 py-12 text-center">
        <p className="text-sm font-extrabold text-ink">No applications found.</p>
        <p className="mt-1 text-xs text-muted">Applications matching this view will appear here.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E0E8F3] bg-white">
      <div className="w-full overflow-hidden">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[8%]" />
            <col className="w-[12%]" />
            <col className="w-[7%]" />
            <col className="w-[11%]" />
            <col className="w-[9%]" />
            <col className="w-[8%]" />
            <col className="w-[45%]" />
          </colgroup>
          <thead className="bg-[#F7F9FC]">
            <tr className="border-b border-[#E3EAF3] text-[10px] font-black uppercase tracking-[0.06em] text-muted">
              <th className="px-2 py-3">Request ID</th>
              <th className="px-2 py-3">Student</th>
              <th className="px-2 py-3">Department</th>
              <th className="px-2 py-3">Current Stage</th>
              <th className="px-2 py-3">Status</th>
              <th className="px-2 py-3">Submitted</th>
              <th className="px-2 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={`${request.documentType}-${request.id}`} className="border-b border-[#EDF1F6] last:border-b-0 align-middle">
                <td className="px-2 py-3">
                  <p className="whitespace-nowrap text-[11px] font-black text-primary">{request.id}</p>
                  <p className="mt-0.5 whitespace-nowrap text-[10px] font-bold text-muted">{request.documentType}</p>
                </td>
                <td className="px-2 py-3">
                  <p className="truncate whitespace-nowrap text-[10px] font-extrabold text-ink" title={request.studentName}>{request.studentName}</p>
                  <p className="mt-0.5 whitespace-nowrap text-[10px] text-muted">{request.studentId}</p>
                </td>
                <td className="px-2 py-3 text-[11px] font-bold text-ink whitespace-nowrap">{request.departmentCode || request.department || '—'}</td>
                <td className="px-2 py-3">
                  <p className="truncate whitespace-nowrap text-[10px] font-extrabold text-ink" title={request.currentStage || '—'}>{request.currentStage || '—'}</p>
                </td>
                <td className="px-2 py-3"><SuperAdminStatusBadge status={request.status} /></td>
                <td className="px-2 py-3 whitespace-nowrap text-[10px] font-bold text-muted">{request.submittedAt || '—'}</td>
                <td className="px-2 py-3">
                  <div className="flex flex-nowrap items-center gap-0.5 whitespace-nowrap">
                    <Link
                      to={`/staff/super-admin/requests/${encodeURIComponent(request.id)}`}
                      className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-[#BFD1EF] bg-white px-1.5 text-[9px] font-extrabold text-primary hover:bg-[#F3F7FE]"
                    >
                      <Eye size={11} /> View Details
                    </Link>
                    <SuperAdminActionPanel
                      compact
                      request={request}
                      onAction={(action, note) => onAction?.(request.id, action, note)}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
