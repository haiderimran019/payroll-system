// Leave Requests: Pending / All tabs with Approve and Reject buttons. Owner: Haider
import { useEffect, useState } from 'react'
import { getLeaves, setLeaveStatus } from '../../api.js'
import Table from '../../components/Table.jsx'
import Badge from '../../components/Badge.jsx'
import Avatar from '../../components/Avatar.jsx'
import Button from '../../components/Button.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

export default function LeaveRequests({ notify }) {
  const [leaves, setLeaves] = useState(null)
  const [tab, setTab] = useState('Pending')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(0)

  function load() {
    getLeaves().then(setLeaves).catch((err) => setError(err.message))
  }
  useEffect(load, [])

  async function decide(leave, status) {
    setBusyId(leave.id)
    setError('')
    try {
      await setLeaveStatus(leave.id, status)
      notify(`Leave for ${leave.name} ${status.toLowerCase()}`)
      load()
    } catch (err) {
      setError(err.message)
    }
    setBusyId(0)
  }

  const shown = leaves ? leaves.filter((l) => tab === 'All' || l.status === 'Pending') : []
  const pendingCount = leaves ? leaves.filter((l) => l.status === 'Pending').length : 0

  const columns = [
    { key: 'name', label: 'Employee', render: (l) => <span className="flex items-center gap-3"><Avatar name={l.name} size={32} /><span><span className="block font-medium">{l.name}</span><span className="block text-xs text-muted">{l.empId}</span></span></span> },
    { key: 'dates', label: 'Dates', render: (l) => `${l.fromDate} → ${l.toDate}` },
    { key: 'days', label: 'Days', align: 'right' },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', render: (l) => <Badge status={l.status} /> },
    {
      key: 'actions', label: 'Actions', render: (l) => l.status === 'Pending' && (
        <div className="flex gap-2">
          <Button variant="success" loading={busyId === l.id} onClick={() => decide(l, 'Approved')}>Approve</Button>
          <Button variant="secondary" className="text-red-600" disabled={busyId === l.id} onClick={() => decide(l, 'Rejected')}>Reject</Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageTitle title="Leave Requests" />
      <Card>
        <div role="tablist" className="flex gap-2 mb-4">
          {['Pending', 'All'].map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`min-h-[44px] px-5 rounded-full text-sm font-medium ${tab === t ? 'bg-navy text-on-navy' : 'bg-card/80 text-slate-700 border border-line'}`}>
              {t === 'Pending' ? `Pending (${pendingCount})` : 'All'}
            </button>
          ))}
        </div>
        <ErrorMessage message={error} />
        {leaves === null ? (!error && <Loading />) : (
          <Table columns={columns} rows={shown} emptyText={tab === 'Pending' ? 'No one is waiting for an answer.' : 'No leave requests yet.'} />
        )}
      </Card>
    </div>
  )
}
