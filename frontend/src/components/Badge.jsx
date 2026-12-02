// Badge: coloured status pill. Owner: Haider
const colors = {
  Active: 'bg-[#E6F4EA] text-[#1E6B34] dark:bg-[#16321F] dark:text-[#8EE0A6]',
  Approved: 'bg-[#E6F4EA] text-[#1E6B34] dark:bg-[#16321F] dark:text-[#8EE0A6]',
  Inactive: 'bg-[#EEEDEA] text-[#555555] dark:bg-[#2E2E2C] dark:text-[#B5B4AE]',
  Pending: 'bg-accent-soft text-[#7A5B00] dark:text-accent',
  Rejected: 'bg-[#FDECEC] text-[#A12626] dark:bg-[#3A1717] dark:text-[#F4A3A3]',
}

export default function Badge({ status }) {
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${colors[status] || colors.Inactive}`}>
      {status}
    </span>
  )
}
