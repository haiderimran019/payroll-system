// StatCard: one big number on a dashboard. Owner: Haider
// number + format: the number counts up when the page opens
// onClick: the whole card becomes a button that lifts on hover
// warning = orange card (anomaly flags), highlight = yellow card
import CountUp from './CountUp.jsx'

export default function StatCard({ label, value, number, format, hint, warning = false, highlight = false, onClick }) {
  let style = 'glass'
  if (warning) style = 'bg-[#FFF7ED] border border-orange-200 dark:bg-[#3A2312] dark:border-[#5C3517]'
  if (highlight) style = 'bg-accent border border-accent text-[#1F1F1F]'
  const labelColor = warning ? 'text-[#9A3412] dark:text-[#FDBA74]' : highlight ? 'text-[#1F1F1F]/75' : 'text-muted'
  const valueColor = warning ? 'text-[#9A3412] dark:text-[#FDBA74]' : highlight ? 'text-[#1F1F1F]' : 'text-navy'

  const content = (
    <>
      <span className="flex justify-between items-start gap-2">
        <span className={`text-sm ${labelColor}`}>{label}</span>
        {onClick && <span aria-hidden="true" className={`text-lg leading-none ${labelColor}`}>↗</span>}
      </span>
      <span className={`block text-3xl font-light tracking-tight mt-3 ${valueColor}`}>
        {number !== undefined ? <CountUp value={number} format={format} /> : value}
      </span>
      {hint && <span className={`block text-xs mt-2 ${labelColor}`}>{hint}</span>}
    </>
  )

  const classes = `spot rounded-[28px] p-5 md:p-6 text-left w-full ${style}`
  if (onClick) {
    return <button onClick={onClick} className={`${classes} lift cursor-pointer`}>{content}</button>
  }
  return <div className={classes}>{content}</div>
}
