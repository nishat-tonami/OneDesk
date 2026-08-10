export default function StatusBadge({ status }) {
  const styles = {
    'In Progress': 'bg-[#EEF4FF] text-[#2D68C4]',
    'Ready for Collection': 'bg-[#EAF8F0] text-[#258357]',
    Collected: 'bg-[#F0F2F5] text-[#637083]',
    Returned: 'bg-[#FFF4E5] text-[#A46516]',
    Rejected: 'bg-[#FFF0F0] text-[#B24747]',
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
        styles[status] || 'bg-[#F0F2F5] text-[#637083]'
      }`}
    >
      {status}
    </span>
  )
}
