// StatCard: one big number on the dashboard. Owner: Haider
// warning = orange card (used for anomaly flags), highlight = yellow card
export default function StatCard({ label, value, hint, warning = false, highlight = false }) {
  let style = 'glass'
  if (warning) style = 'bg-[#FFF7ED] border border-orange-200'
  if (highlight) style = 'bg-accent border border-accent'
  return (
    <div className={`rounded-[28px] p-5 md:p-6 ${style}`}>
      <p className={`text-sm ${warning ? 'text-[#9A3412]' : highlight ? 'text-navy/80' : 'text-muted'}`}>{label}</p>
      <p className={`text-3xl font-light tracking-tight mt-2 ${warning ? 'text-[#9A3412]' : 'text-navy'}`}>{value}</p>
      {hint && <p className={`text-xs mt-2 ${warning ? 'text-[#9A3412]' : highlight ? 'text-navy/70' : 'text-muted'}`}>{hint}</p>}
    </div>
  )
}
