// Admin Dashboard: greeting, quick actions, stat cards, department costs,
// attendance dot grid and anomaly flags. Owner: Haider
import { useEffect, useState } from 'react'
import { getDashboard, getAttendance } from '../../api.js'
import { formatMoney, formatMonth } from '../../format.js'
import StatCard from '../../components/StatCard.jsx'
import Button from '../../components/Button.jsx'
import { Loading, ErrorMessage, Card } from '../../components/Status.jsx'

// Colour of one attendance dot: yellow = full month, light = 1 day missed, dark = 2+ days absent
function dotColor(row) {
  if (!row.hasRecord) return 'bg-[#E4E3DF]'
  if (row.absentDays >= 2) return 'bg-navy'
  if (row.absentDays === 1 || row.leaveDays > 0) return 'bg-[#FFE89A]'
  return 'bg-accent'
}

export default function Dashboard({ goTo }) {
  const [data, setData] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [error, setError] = useState('')

  // Load the dashboard numbers, then this month's attendance for the dot grid
  useEffect(() => {
    getDashboard()
      .then((d) => {
        setData(d)
        return getAttendance(d.currentMonth)
      })
      .then((a) => setAttendance(a.rows))
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <ErrorMessage message={error} />
  if (!data) return <Loading />

  const biggest = Math.max(...data.costByDepartment.map((d) => d.total), 1)
  const fullMonth = attendance.filter((r) => r.hasRecord && r.absentDays === 0 && r.leaveDays === 0).length

  return (
    <div>
      {/* Greeting + quick actions */}
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-muted">Hello, Admin</p>
          <h1 className="text-4xl md:text-5xl font-light tracking-tight">Payroll overview</h1>
          <p className="text-muted text-sm mt-2">Current month: {formatMonth(data.currentMonth)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => goTo('attendance')}>Add attendance</Button>
          <Button variant="secondary" onClick={() => goTo('employees')}>Add employee</Button>
          {!data.currentMonthLocked && <Button variant="accent" onClick={() => goTo('run')}>Run payroll</Button>}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active employees" value={data.activeEmployees} hint="on the payroll" />
        <StatCard label="Last payroll cost" value={formatMoney(data.lastPayrollCost)} hint={formatMonth(data.payrollMonth) + ' · gross'} highlight />
        <StatCard label="Overtime hours" value={data.overtimeHours} hint={formatMonth(data.currentMonth)} />
        <StatCard label="Anomaly flags" value={data.flags.length} hint="need a look" warning={data.flags.length > 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title={'Cost by department · ' + formatMonth(data.payrollMonth)}>
          <div className="space-y-4">
            {data.costByDepartment.map((d) => (
              <div key={d.department}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span>{d.department}</span>
                  <span className="text-muted">{formatMoney(d.total)}</span>
                </div>
                {/* Plain div bar on a striped track: width = share of the biggest department */}
                <div className="h-3 hatch rounded-full overflow-hidden">
                  <div className="h-3 bg-accent rounded-full" style={{ width: (d.total / biggest) * 100 + '%' }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title={'Attendance · ' + formatMonth(data.currentMonth)}>
          <p className="text-5xl font-light tracking-tight">
            {attendance.length ? Math.round((fullMonth / attendance.length) * 100) : 0}<span className="text-2xl text-muted">%</span>
          </p>
          <p className="text-sm text-muted mb-4">came every working day</p>
          {/* One dot per employee */}
          <div className="grid grid-cols-10 gap-1.5" aria-label="Attendance dots, one per employee">
            {attendance.map((r) => (
              <span key={r.empId} title={`${r.name}: ${r.presentDays} present, ${r.absentDays} absent`}
                className={`aspect-square rounded-full ${dotColor(r)}`} />
            ))}
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted mt-4">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-accent" />Full month</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#FFE89A]" />1 day off</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-navy" />2+ absent</span>
          </div>
        </Card>

        <Card title="Anomaly flags"
          action={<button onClick={() => goTo('leaves')} className="min-h-[44px] text-sm underline underline-offset-4">
            {data.pendingLeaves} pending leave{data.pendingLeaves === 1 ? '' : 's'}
          </button>}>
          {data.flags.length === 0 ? (
            <p className="text-muted text-sm">No flags this month. Everything looks normal.</p>
          ) : (
            <ul className="space-y-2">
              {data.flags.map((f, i) => (
                <li key={i} className="bg-[#FFF7ED] text-[#9A3412] dark:bg-[#3A2312] dark:text-[#FDBA74] rounded-2xl px-4 py-3 text-sm">
                  <span className="font-medium">{f.empId} · {f.name}</span>
                  <span className="block mt-0.5">{f.message}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
