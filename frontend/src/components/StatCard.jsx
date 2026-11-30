// StatCard: one big number on the dashboard. Owner: Haider
export default function StatCard({ label, value, hint, warning = false }) {
  return (
    <div className={`rounded-xl border p-5 ${warning ? 'bg-[#FFF7ED] border-orange-200' : 'bg-white border-line'}`}>
      <p className={`text-sm font-medium ${warning ? 'text-[#9A3412]' : 'text-slate-500'}`}>{label}</p>
      <p className={`text-2xl font-bold mt-1 ${warning ? 'text-[#9A3412]' : 'text-slate-900'}`}>{value}</p>
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  )
}
