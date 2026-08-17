function classes(status) {
  const value = String(status || '').toLowerCase()
  if (value === 'no-due' || value === 'cleared') return 'border-[#BFE4CC] bg-[#EDF9F1] text-[#24784D]'
  if (value === 'due' || value === 'due exists' || value === 'head-rejected') return 'border-[#F0C4C4] bg-[#FFF1F1] text-[#B33D3D]'
  if (value === 'edit-requested' || value === 'action required') return 'border-[#F1D5A7] bg-[#FFF7E9] text-[#A26613]'
  if (value === 'locked') return 'border-[#DDE4ED] bg-[#F4F6F9] text-[#7C899A]'
  if (value === 'head-pending') return 'border-[#C9D9F0] bg-[#EFF5FD] text-[#2D68C4]'
  return 'border-[#C9D9F0] bg-[#EFF5FD] text-[#2D68C4]'
}

function label(status) {
  const value = String(status || '').toLowerCase()
  if (value === 'no-due') return 'No Due'
  if (value === 'edit-requested') return 'Edit Requested'
  if (value === 'head-pending') return 'Head Review'
  if (value === 'head-rejected') return 'Head Rejected'
  if (value === 'locked') return 'Waiting'
  return status || 'Pending'
}

export default function ClearanceStatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-extrabold ${classes(status)}`}>
      {label(status)}
    </span>
  )
}
