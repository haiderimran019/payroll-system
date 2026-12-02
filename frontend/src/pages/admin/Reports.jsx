// Reports: month-to-month payroll cost bars, department cost table, top 5 overtime earners. Owner: Haider
import { useEffect, useState } from 'react'
import { getDashboard, getPayroll } from '../../api.js'
import { formatMoney, formatMonth, shortMonth } from '../../format.js'
import Table from '../../components/Table.jsx'
import Avatar from '../../components/Avatar.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

export default function Reports() {
  const [dash, setDash] = useState(null)
  const [payroll, setPayroll] = useState(null)
  const [error, setError] = useState('')

  // Load the dashboard (month totals) and then the newest payroll month
  useEffect(() => {
    getDashboard()
      .then((d) => {
        setDash(d)
        return getPayroll(d.payrollMonth)
      })
      .then(setPayroll)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <ErrorMessage message={error} />
  if (!dash || !payroll) return <Loading />

  const biggest = Math.max(...dash.monthTotals.map((m) => m.total), 1)
  // Top 5 overtime earners: copy the rows, sort by overtime pay, keep 5
  const topOvertime = [...payroll.rows].sort((a, b) => b.overtimePay - a.overtimePay).slice(0, 5)
  const deptTotal = dash.costByDepartment.reduce((sum, d) => sum + d.total, 0)

  return (
    <div>
      <PageTitle title="Reports" subtitle="Costs are gross pay (before deductions)." />
      <Card title="Total payroll cost by month" className="mb-6">
        <div className="flex items-end gap-6 h-56 pt-4">
          {dash.monthTotals.map((m, i) => (
            <div key={m.month} className="fade-up flex-1 flex flex-col items-center justify-end h-full max-w-32" style={{ animationDelay: i * 120 + 'ms' }}>
              <p className="text-xs font-semibold text-slate-700 mb-1">{formatMoney(m.total)}</p>
              {/* Plain div bar: height is a percentage of the biggest month */}
              <div className={`w-full rounded-2xl ${i === dash.monthTotals.length - 1 ? 'bg-accent' : 'bg-navy'}`} style={{ height: (m.total / biggest) * 80 + '%' }} data-hover title={formatMoney(m.total)} />
              <p className="text-sm text-slate-600 mt-2">{shortMonth(m.month)}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={'Department cost · ' + formatMonth(dash.payrollMonth)}>
          <Table
            columns={[
              { key: 'department', label: 'Department' },
              { key: 'total', label: 'Cost', align: 'right', render: (d) => formatMoney(d.total) },
              { key: 'share', label: 'Share', align: 'right', render: (d) => Math.round((d.total / deptTotal) * 100) + '%' },
            ]}
            rows={dash.costByDepartment.map((d) => ({ ...d, id: d.department }))}
          />
        </Card>
        <Card title={'Top 5 overtime earners · ' + formatMonth(dash.payrollMonth)}>
          <Table
            columns={[
              { key: 'name', label: 'Employee', render: (r) => <span className="flex items-center gap-3"><Avatar name={r.name} size={32} /><span className="font-medium">{r.name}</span></span> },
              { key: 'department', label: 'Department' },
              { key: 'overtimePay', label: 'Overtime pay', align: 'right', render: (r) => formatMoney(r.overtimePay) },
            ]}
            rows={topOvertime}
            emptyText="No payroll yet"
          />
        </Card>
      </div>
    </div>
  )
}
