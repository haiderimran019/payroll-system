// Admin Dashboard: greeting, quick actions, clickable stat cards, department costs,
// attendance dot grid and anomaly flags. Owner: Haider
import { useEffect, useState } from 'react'
import { getDashboard, getAttendance } from '../../api.js'
import { formatMoney, formatMonth } from '../../format.js'
import StatCard from '../../components/StatCard.jsx'
import Button from '../../components/Button.jsx'
import Avatar from '../../components/Avatar.jsx'
import Assistant from '../../components/Assistant.jsx'
import { Loading, ErrorMessage, Card } from '../../components/Status.jsx'

// "Good morning" / "Good afternoon" / "Good evening" from the computer's clock
function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

// Colour of one attendance dot: yellow = full month, light = 1 day off, dark = 2+ days absent
function dotColor(row) {
  if (!row.hasRecord) return 'bg-[#E4E3DF] dark:bg-[#3A3A37]'
  if (row.absentDays >= 2) return 'bg-navy'
  if (row.absentDays === 1 || row.leaveDays > 0) return 'bg-[#FFE89A]'
  return 'bg-accent'
}

export default function Dashboard({ goTo }) {
  const [data, setData] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [error, setError] = useState('')
  const [grown, setGrown] = useState(false)   // bars start at 0 and grow once this is true

  useEffect(() => {
    getDashboard()
      .then((d) => {
        setData(d)
        setTimeout(() => setGrown(true), 50)   // let the bars draw at 0 first, then grow
        return getAttendance(d.currentMonth)
      })
      .then((a) => setAttendance(a.rows))
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <ErrorMessage message={error} />
  if (!data) return <Loading />

  const biggest = Math.max(...data.costByDepartment.map((d) => d.total), 1)
  const totalCost = data.costByDepartment.reduce((sum, d) => sum + d.total, 0) || 1
  const fullMonth = attendance.filter((r) => r.hasRecord && r.absentDays === 0 && r.leaveDays === 0).length

  return (
    <div>
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-muted">{greeting()}, Admin</p>
          <h1 className="text-4xl md:text-5xl font-light tracking-tight">Payroll</h1>
          <p className="text-muted text-sm mt-2">Working on {formatMonth(data.currentMonth)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => goTo('attendance')}>+ Attendance</Button>
          <Button variant="secondary" onClick={() => goTo('employees')}>+ Employee</Button>
          {!data.currentMonthLocked && <Button variant="accent" onClick={() => goTo('run')}>Run {formatMonth(data.currentMonth).split(' ')[0]} payroll</Button>}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active employees" number={data.activeEmployees} hint="see the list" onClick={() => goTo('employees')} />
        <StatCard label="Last payroll cost" number={data.lastPayrollCost} format={formatMoney} highlight
          hint={formatMonth(data.payrollMonth) + ', before deductions'} onClick={() => goTo('history')} />
        <StatCard label="Overtime this month" number={data.overtimeHours} format={(n) => Math.round(n) + ' h'}
          hint="across all staff" onClick={() => goTo('attendance')} />
        <StatCard label="Flags to check" number={data.flags.length} warning={data.flags.length > 0}
          hint={data.flags.length ? 'scroll down to see them' : 'all clear'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title={'Cost by department · ' + formatMonth(data.payrollMonth)}>
          <div className="space-y-4">
            {data.costByDepartment.map((d) => (
              <div key={d.department} data-hover>
                <div className="flex justify-between items-center text-sm mb-1.5">
                  <span>{d.department}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-muted">{formatMoney(d.total)}</span>
                    <span className="bg-accent text-[#1F1F1F] text-xs px-2 py-0.5 rounded-full">{Math.round((d.total / totalCost) * 100)}%</span>
                  </span>
                </div>
                {/* Striped track with a yellow bar that grows to its width */}
                <div className="h-3 hatch rounded-full overflow-hidden">
                  <div className="h-3 bg-accent rounded-full grow" style={{ width: grown ? (d.total / biggest) * 100 + '%' : '0%' }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title={'Attendance · ' + formatMonth(data.currentMonth)}>
          <p className="text-5xl font-light tracking-tight">
            {fullMonth}<span className="text-2xl text-muted"> / {attendance.length}</span>
          </p>
          <p className="text-sm text-muted mb-4">didn't miss a single day</p>
          {/* One dot per employee; hover a dot to see who it is */}
          <div className="grid grid-cols-10 gap-1.5">
            {attendance.map((r, i) => (
              <span key={r.empId} data-hover title={`${r.name}: ${r.presentDays} present, ${r.absentDays} absent, ${r.leaveDays} leave`}
                style={{ animationDelay: i * 15 + 'ms' }}
                className={`pop-in aspect-square rounded-full transition-transform hover:scale-150 ${dotColor(r)}`} />
            ))}
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted mt-4">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-accent" />Full month</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#FFE89A]" />1 day off</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-navy" />2+ absent</span>
          </div>
        </Card>

        <Card title="Flags"
          action={<button onClick={() => goTo('leaves')} className="min-h-[44px] text-sm underline underline-offset-4">
            {data.pendingLeaves} leave request{data.pendingLeaves === 1 ? '' : 's'} waiting
          </button>}>
          {data.flags.length === 0 ? (
            <p className="text-muted text-sm">Nothing unusual in this month's numbers.</p>
          ) : (
            <ul className="space-y-2">
              {data.flags.map((f, i) => (
                <li key={i} style={{ animationDelay: i * 80 + 'ms' }}
                  className="fade-up flex gap-3 items-start bg-[#FFF7ED] text-[#9A3412] dark:bg-[#3A2312] dark:text-[#FDBA74] rounded-2xl px-3 py-3 text-sm">
                  <Avatar name={f.name} size={32} />
                  <span>
                    <span className="font-medium">{f.name}</span> <span className="opacity-70">{f.empId}</span>
                    <span className="block mt-0.5">{f.message}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6">
        <Assistant title={'Ask about ' + formatMonth(data.currentMonth)}
          context={{ month: data.currentMonth, activeEmployees: data.activeEmployees, payrollMonth: data.payrollMonth,
            lastPayrollCost: data.lastPayrollCost, overtimeHours: data.overtimeHours, pendingLeaves: data.pendingLeaves,
            costByDepartment: data.costByDepartment, monthTotals: data.monthTotals, flags: data.flags }}
          suggestions={['Summarise this month', 'Which flag should I check first?', 'Which department costs the most?']} />
      </div>
    </div>
  )
}
