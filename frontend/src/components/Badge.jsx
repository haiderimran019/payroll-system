// Badge: coloured status pill. Owner: Haider
const colors = {
  Active: 'bg-green-100 text-green-800',
  Approved: 'bg-green-100 text-green-800',
  Inactive: 'bg-slate-200 text-slate-700',
  Pending: 'bg-amber-100 text-amber-800',
  Rejected: 'bg-red-100 text-red-800',
}

export default function Badge({ status }) {
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${colors[status] || colors.Inactive}`}>
      {status}
    </span>
  )
}
