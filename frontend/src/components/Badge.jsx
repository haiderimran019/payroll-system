// Badge: coloured status pill. Owner: Haider
const colors = {
  Active: 'bg-[#E6F4EA] text-[#1E6B34]',
  Approved: 'bg-[#E6F4EA] text-[#1E6B34]',
  Inactive: 'bg-[#EEEDEA] text-[#555555]',
  Pending: 'bg-accent-soft text-[#7A5B00]',
  Rejected: 'bg-[#FDECEC] text-[#A12626]',
}

export default function Badge({ status }) {
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${colors[status] || colors.Inactive}`}>
      {status}
    </span>
  )
}
