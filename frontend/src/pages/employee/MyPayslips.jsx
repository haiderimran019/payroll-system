// MyPayslips: list of the logged-in employee's payslips with view/print. Owner: Haider
import { useEffect, useState } from 'react'
import { getMyPayslips } from '../../api.js'
import { formatMoney, formatMonth } from '../../format.js'
import Button from '../../components/Button.jsx'
import Table from '../../components/Table.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

export default function MyPayslips({ openPayslip }) {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getMyPayslips().then(setList).catch((err) => setError(err.message))
  }, [])

  const columns = [
    { key: 'month', label: 'Month', render: (p) => <span className="font-medium">{formatMonth(p.month)}</span> },
    { key: 'gross', label: 'Gross', align: 'right', render: (p) => formatMoney(p.gross) },
    { key: 'totalDeductions', label: 'Deductions', align: 'right', render: (p) => formatMoney(p.totalDeductions) },
    { key: 'netPay', label: 'Net pay', align: 'right', render: (p) => <span className="font-semibold">{formatMoney(p.netPay)}</span> },
    { key: 'view', label: '', render: (p) => <Button variant="secondary" onClick={() => openPayslip(p)}>View / Print</Button> },
  ]

  return (
    <div>
      <PageTitle title="My Payslips" />
      <Card>
        <ErrorMessage message={error} />
        {list === null ? (!error && <Loading />) : (
          <Table columns={columns} rows={list.map((p) => ({ ...p, id: p.month }))} emptyText="You don't have any payslips yet." />
        )}
      </Card>
    </div>
  )
}
