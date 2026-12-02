// Payroll History: payroll register for a month, totals row, view payslip, export CSV. Owner: Haider
import { useEffect, useState } from 'react'
import { getPayroll, getDashboard, exportPayrollCsv } from '../../api.js'
import { formatMoney, formatMonth } from '../../format.js'
import Input from '../../components/Input.jsx'
import Button from '../../components/Button.jsx'
import Table from '../../components/Table.jsx'
import Avatar from '../../components/Avatar.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

export default function PayrollHistory({ openPayslip, notify }) {
  const [month, setMonth] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState(false)

  // Start on the newest month that has payroll
  useEffect(() => {
    getDashboard().then((d) => setMonth(d.payrollMonth || d.currentMonth)).catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    if (!month) return
    setData(null)
    setError('')
    getPayroll(month).then(setData).catch((err) => setError(err.message))
  }, [month])

  async function handleExport() {
    setExporting(true)
    try {
      await exportPayrollCsv(month)
      notify(`Downloaded payroll-${month}.csv`)
    } catch (err) {
      setError(err.message)
    }
    setExporting(false)
  }

  const columns = [
    { key: 'empId', label: 'ID' },
    { key: 'name', label: 'Name', render: (r) => <span className="flex items-center gap-3"><Avatar name={r.name} size={32} /><span className="font-medium">{r.name}</span></span> },
    { key: 'department', label: 'Department' },
    { key: 'basic', label: 'Basic', align: 'right', render: (r) => formatMoney(r.basic) },
    { key: 'gross', label: 'Gross', align: 'right', render: (r) => formatMoney(r.gross) },
    { key: 'tax', label: 'Tax', align: 'right', render: (r) => formatMoney(r.tax) },
    { key: 'totalDeductions', label: 'Deductions', align: 'right', render: (r) => formatMoney(r.totalDeductions) },
    { key: 'netPay', label: 'Net pay', align: 'right', render: (r) => <span className="font-semibold">{formatMoney(r.netPay)}</span> },
    { key: 'view', label: '', render: (r) => <Button variant="secondary" onClick={() => openPayslip(r)}>View payslip</Button> },
  ]

  // Totals row at the bottom of the table
  const footer = data && data.rows.length > 0 && (
    <tr className="font-bold border-t-2 border-line">
      <td className="py-3 px-3" colSpan={4}>Total ({data.rows.length} employees)</td>
      <td className="py-3 px-3 text-right">{formatMoney(data.totals.gross)}</td>
      <td className="py-3 px-3"></td>
      <td className="py-3 px-3 text-right">{formatMoney(data.totals.deductions)}</td>
      <td className="py-3 px-3 text-right">{formatMoney(data.totals.net)}</td>
      <td></td>
    </tr>
  )

  return (
    <div>
      <PageTitle title="Payroll History" subtitle={month ? formatMonth(month) : ''}
        action={data && data.rows.length > 0 && <Button variant="secondary" loading={exporting} onClick={handleExport}>Export CSV</Button>} />
      <Card>
        <div className="max-w-xs mb-4">
          <Input id="history-month" label="Month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
        <ErrorMessage message={error} />
        {!data ? (!error && <Loading />) : (
          <Table columns={columns} rows={data.rows} footer={footer}
            emptyText={`No payroll has been run for ${formatMonth(month)} yet.`} />
        )}
      </Card>
    </div>
  )
}
