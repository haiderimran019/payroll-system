// Run Payroll page: pick a month, check it, run it, see results and flags. Owner: Haider
import { useEffect, useState } from 'react'
import { getAttendance, getPayroll, runPayroll, getDashboard } from '../../api.js'
import { formatMoney, formatMonth } from '../../format.js'
import Input from '../../components/Input.jsx'
import Button from '../../components/Button.jsx'
import Table from '../../components/Table.jsx'
import { ConfirmDialog } from '../../components/Modal.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

export default function RunPayroll({ notify, openPayslip }) {
  const [month, setMonth] = useState('')
  const [preview, setPreview] = useState(null)   // { ready, locked }
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    getDashboard().then((d) => setMonth(d.currentMonth)).catch((err) => setError(err.message))
  }, [])

  // When the month changes: count employees with attendance and check if the month is locked
  useEffect(() => {
    if (!month) return
    setPreview(null)
    setResult(null)
    setError('')
    Promise.all([getAttendance(month), getPayroll(month)])
      .then(([att, pay]) => setPreview({ ready: att.rows.filter((r) => r.hasRecord).length, locked: pay.locked }))
      .catch((err) => setError(err.message))
  }, [month])

  async function handleRun() {
    setRunning(true)
    setError('')
    try {
      const data = await runPayroll(month)
      setResult(data)
      setPreview({ ...preview, locked: true })
      notify(`Payroll for ${formatMonth(month)} created for ${data.created} employees`)
    } catch (err) {
      setError(err.message)
    }
    setRunning(false)
    setConfirming(false)
  }

  const columns = [
    { key: 'empId', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'gross', label: 'Gross', align: 'right', render: (r) => formatMoney(r.gross) },
    { key: 'totalDeductions', label: 'Deductions', align: 'right', render: (r) => formatMoney(r.totalDeductions) },
    { key: 'netPay', label: 'Net pay', align: 'right', render: (r) => <span className="font-semibold">{formatMoney(r.netPay)}</span> },
    { key: 'view', label: '', render: (r) => <Button variant="secondary" onClick={() => openPayslip(r)}>View</Button> },
  ]

  return (
    <div>
      <PageTitle title="Run Payroll" subtitle="Creates a payslip for every active employee with attendance." />
      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-56"><Input id="run-month" label="Month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></div>
          {preview && !preview.locked && (
            <Button onClick={() => setConfirming(true)} disabled={preview.ready === 0}>Run payroll</Button>
          )}
        </div>
        <div className="mt-4">
          {!preview && !error && <Loading text="Checking month…" />}
          {preview && preview.locked && !result && (
            <p className="bg-slate-100 text-slate-700 rounded-2xl px-4 py-3 text-sm font-medium">
              Already processed: payroll for {formatMonth(month)} is locked. See Payroll History.
            </p>
          )}
          {preview && !preview.locked && (
            <p className="text-sm text-slate-600">
              {preview.ready} employee{preview.ready === 1 ? '' : 's'} have attendance for {formatMonth(month)} and will be paid.
            </p>
          )}
          <ErrorMessage message={error} />
        </div>
      </Card>

      {result && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <Card><p className="text-sm text-slate-500">Total gross</p><p className="text-xl font-bold">{formatMoney(result.totals.gross)}</p></Card>
            <Card><p className="text-sm text-slate-500">Total deductions</p><p className="text-xl font-bold">{formatMoney(result.totals.deductions)}</p></Card>
            <Card><p className="text-sm text-slate-500">Total net pay</p><p className="text-xl font-bold">{formatMoney(result.totals.net)}</p></Card>
          </div>
          {result.flags.length > 0 && (
            <Card title={`Anomaly flags (${result.flags.length})`} className="mb-6">
              <ul className="space-y-2">
                {result.flags.map((f, i) => (
                  <li key={i} className="bg-[#FFF7ED] text-[#9A3412] dark:bg-[#3A2312] dark:text-[#FDBA74] rounded-2xl px-4 py-3 text-sm">
                    <span className="font-semibold">{f.empId} · {f.name}</span>: {f.message}
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card title={`Payslips created (${result.created})`}>
            <Table columns={columns} rows={result.rows} />
          </Card>
        </>
      )}

      {confirming && (
        <ConfirmDialog title={`Run payroll for ${formatMonth(month)}?`} confirmText="Yes, run payroll" loading={running}
          message={`This creates ${preview.ready} payslips. After this the month is locked and cannot be run again.`}
          onConfirm={handleRun} onCancel={() => setConfirming(false)} />
      )}
    </div>
  )
}
