// MyDashboard: latest net pay, this month's attendance, leave balance, last 3 payslips. Owner: Haider
import { useEffect, useState } from 'react'
import { getMyDashboard } from '../../api.js'
import { formatMoney, formatMonth } from '../../format.js'
import StatCard from '../../components/StatCard.jsx'
import Button from '../../components/Button.jsx'
import Table from '../../components/Table.jsx'
import CountUp from '../../components/CountUp.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

export default function MyDashboard({ openPayslip, goTo }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getMyDashboard().then(setData).catch((err) => setError(err.message))
  }, [])

  if (error) return <ErrorMessage message={error} />
  if (!data) return <Loading />

  const latest = data.recentPayslips[0]
  const att = data.attendance

  return (
    <div>
      <PageTitle title={'Hi, ' + data.name.split(' ')[0]} subtitle={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} />

      {/* Big number + split bar: present / absent / leave days this month */}
      {att && (
        <Card className="mb-6">
          <p className="text-4xl md:text-5xl font-light tracking-tight">
            <CountUp value={att.presentDays * 8} /> hrs <span className="text-muted">/</span> {latest ? <CountUp value={latest.netPay} format={formatMoney} /> : '—'}
          </p>
          <p className="text-sm text-muted mt-1 mb-5">Hours worked in {formatMonth(data.attendanceMonth)}, and your last take-home pay</p>
          <div className="flex gap-2 text-sm">
            <div className="bg-accent text-[#1F1F1F] rounded-full min-h-[48px] px-4 flex items-center" style={{ flex: att.presentDays }}>
              {att.presentDays} present
            </div>
            {att.absentDays > 0 && (
              <div className="bg-navy text-on-navy rounded-full min-h-[48px] px-4 flex items-center" style={{ flex: Math.max(att.absentDays, 4) }}>
                {att.absentDays} absent
              </div>
            )}
            {att.leaveDays > 0 && (
              <div className="hatch rounded-full min-h-[48px] px-4 flex items-center" style={{ flex: Math.max(att.leaveDays, 4) }}>
                {att.leaveDays} leave
              </div>
            )}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard label="Latest net pay" value={latest ? formatMoney(latest.netPay) : '—'} hint={latest ? formatMonth(latest.month) : 'No payslips yet'} />
        <StatCard label={'Attendance · ' + formatMonth(data.attendanceMonth)}
          value={att ? `${att.presentDays} / 26 days` : 'Not entered'}
          hint={att ? `${att.absentDays} absent · ${att.leaveDays} leave · ${att.overtimeHours} OT hours` : ''} />
        <StatCard label="Leave balance" value={`${data.leave.balance} days`}
          hint={`${data.leave.used} of ${data.leave.allowed} used · ${data.leave.pending} pending`} />
      </div>
      <Card title="Last payslips" action={<Button variant="secondary" onClick={() => goTo('my-payslips')}>See all</Button>}>
        <Table
          columns={[
            { key: 'month', label: 'Month', render: (p) => formatMonth(p.month) },
            { key: 'gross', label: 'Gross', align: 'right', render: (p) => formatMoney(p.gross) },
            { key: 'netPay', label: 'Net pay', align: 'right', render: (p) => <span className="font-semibold">{formatMoney(p.netPay)}</span> },
            { key: 'view', label: '', render: (p) => <Button variant="secondary" onClick={() => openPayslip(p)}>View</Button> },
          ]}
          rows={data.recentPayslips.map((p) => ({ ...p, id: p.month }))}
          emptyText="No payslips yet"
        />
      </Card>
    </div>
  )
}
