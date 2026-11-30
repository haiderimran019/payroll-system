// Admin Dashboard: stat cards, cost by department chart, anomaly flags. Owner: Haider
import { useEffect, useState } from 'react'
import { getDashboard } from '../../api.js'
import { formatMoney, formatMonth } from '../../format.js'
import StatCard from '../../components/StatCard.jsx'
import Button from '../../components/Button.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

export default function Dashboard({ goTo }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  // Load the dashboard numbers once when the page opens
  useEffect(() => {
    getDashboard().then(setData).catch((err) => setError(err.message))
  }, [])

  if (error) return <ErrorMessage message={error} />
  if (!data) return <Loading />

  // Biggest department cost = 100% bar width
  const biggest = Math.max(...data.costByDepartment.map((d) => d.total), 1)

  return (
    <div>
      <PageTitle
        title="Dashboard"
        subtitle={'Current month: ' + formatMonth(data.currentMonth)}
        action={!data.currentMonthLocked && <Button onClick={() => goTo('run')}>Run payroll for {formatMonth(data.currentMonth)}</Button>}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active employees" value={data.activeEmployees} />
        <StatCard label="Last payroll cost" value={formatMoney(data.lastPayrollCost)} hint={formatMonth(data.payrollMonth) + ' · gross'} />
        <StatCard label="Overtime hours" value={data.overtimeHours} hint={formatMonth(data.currentMonth)} />
        <StatCard label="Anomaly flags" value={data.flags.length} hint={formatMonth(data.currentMonth)} warning={data.flags.length > 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={'Cost by department · ' + formatMonth(data.payrollMonth)}>
          <div className="space-y-3">
            {data.costByDepartment.map((d) => (
              <div key={d.department}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{d.department}</span>
                  <span className="text-slate-600">{formatMoney(d.total)}</span>
                </div>
                {/* A plain div bar: width is a percentage of the biggest cost */}
                <div className="h-3 bg-slate-100 rounded-full">
                  <div className="h-3 bg-brand rounded-full" style={{ width: (d.total / biggest) * 100 + '%' }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Anomaly flags"
          action={<button onClick={() => goTo('leaves')} className="min-h-[44px] text-sm text-brand font-semibold">
            {data.pendingLeaves} pending leave request{data.pendingLeaves === 1 ? '' : 's'} →
          </button>}
        >
          {data.flags.length === 0 ? (
            <p className="text-slate-500 text-sm">No flags this month. Everything looks normal.</p>
          ) : (
            <ul className="space-y-2">
              {data.flags.map((f, i) => (
                <li key={i} className="bg-[#FFF7ED] text-[#9A3412] rounded-lg px-4 py-3 text-sm">
                  <span className="font-semibold">{f.empId} · {f.name}</span>: {f.message}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
