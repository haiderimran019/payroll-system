// Attendance page: edit present/absent/leave/overtime/bonus for every employee in a month. Owner: Haider
import { useEffect, useState } from 'react'
import { getAttendance, saveAttendance, getDashboard } from '../../api.js'
import { formatMonth } from '../../format.js'
import Input from '../../components/Input.jsx'
import Button from '../../components/Button.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

const FIELDS = [
  { key: 'presentDays', label: 'Present' },
  { key: 'absentDays', label: 'Absent' },
  { key: 'leaveDays', label: 'Leave' },
  { key: 'overtimeHours', label: 'OT hours' },
  { key: 'bonus', label: 'Bonus' },
]

export default function Attendance({ notify }) {
  const [month, setMonth] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [rowErrors, setRowErrors] = useState({})   // empId -> error message
  const [savingId, setSavingId] = useState('')

  // Start on the newest month that has attendance
  useEffect(() => {
    getDashboard().then((d) => setMonth(d.currentMonth)).catch((err) => setError(err.message))
  }, [])

  // Load attendance whenever the month changes
  useEffect(() => {
    if (!month) return
    setData(null)
    setError('')
    getAttendance(month).then(setData).catch((err) => setError(err.message))
  }, [month])

  // Changes one number in one row (only in the browser until Save is clicked)
  function change(empId, field, value) {
    const rows = data.rows.map((r) => (r.empId === empId ? { ...r, [field]: value, changed: true } : r))
    setData({ ...data, rows })
  }

  function totalDays(row) {
    return Number(row.presentDays) + Number(row.absentDays) + Number(row.leaveDays)
  }

  async function saveRow(row) {
    setSavingId(row.empId)
    setRowErrors({ ...rowErrors, [row.empId]: '' })
    try {
      await saveAttendance({
        empId: row.empId, month,
        presentDays: Number(row.presentDays), absentDays: Number(row.absentDays), leaveDays: Number(row.leaveDays),
        overtimeHours: Number(row.overtimeHours), bonus: Number(row.bonus),
      })
      const rows = data.rows.map((r) => (r.empId === row.empId ? { ...r, changed: false, hasRecord: true } : r))
      setData({ ...data, rows })
      notify(`Attendance saved for ${row.name}`)
    } catch (err) {
      setRowErrors({ ...rowErrors, [row.empId]: err.message })
    }
    setSavingId('')
  }

  return (
    <div>
      <PageTitle title="Attendance" subtitle="Each row has to add up to 26 working days." />
      <Card>
        <div className="max-w-xs mb-4">
          <Input id="month" label="Month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
        <ErrorMessage message={error} />
        {data && data.locked && (
          <p className="bg-slate-100 text-slate-700 rounded-2xl px-4 py-3 text-sm mb-4">
            Payroll for {formatMonth(month)} is already processed, so attendance is locked.
          </p>
        )}
        {!data ? (!error && <Loading />) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-slate-500 text-left">
                  <th className="py-3 px-2">Employee</th>
                  {FIELDS.map((f) => <th key={f.key} className="py-3 px-2">{f.label}</th>)}
                  <th className="py-3 px-2">Total</th>
                  <th className="py-3 px-2"></th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => {
                  const wrong = totalDays(row) !== 26
                  return (
                    <tr key={row.empId} className="border-b border-line align-top">
                      <td className="py-2 px-2 whitespace-nowrap">
                        <p className="font-medium">{row.name}</p>
                        <p className="text-xs text-slate-500">{row.empId} · {row.hasRecord ? 'saved' : 'not entered yet'}</p>
                        {rowErrors[row.empId] && <p className="text-xs text-red-600 mt-1">{rowErrors[row.empId]}</p>}
                      </td>
                      {FIELDS.map((f) => (
                        <td key={f.key} className="py-2 px-2">
                          <label className="sr-only" htmlFor={row.empId + f.key}>{f.label} for {row.name}</label>
                          <input id={row.empId + f.key} type="number" min="0" value={row[f.key]} disabled={data.locked}
                            onChange={(e) => change(row.empId, f.key, e.target.value)}
                            className={`min-h-[44px] rounded-xl border border-line bg-card/90 px-2 ${f.key === 'bonus' ? 'w-28' : 'w-20'}`} />
                        </td>
                      ))}
                      <td className={`py-2 px-2 font-semibold ${wrong ? 'text-red-600' : 'text-green-700'}`}>
                        <span className="leading-[44px]">{totalDays(row)}{wrong && ' ≠ 26'}</span>
                      </td>
                      <td className="py-2 px-2">
                        {!data.locked && (
                          <Button variant={row.changed ? 'primary' : 'secondary'} loading={savingId === row.empId}
                            disabled={wrong} onClick={() => saveRow(row)}>Save</Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
