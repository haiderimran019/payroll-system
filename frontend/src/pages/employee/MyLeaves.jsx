// MyLeaves: request a leave and see the status of past requests. Owner: Haider
import { useEffect, useState } from 'react'
import { getMyLeaves, requestLeave } from '../../api.js'
import Input from '../../components/Input.jsx'
import Button from '../../components/Button.jsx'
import Badge from '../../components/Badge.jsx'
import Table from '../../components/Table.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

const EMPTY = { fromDate: '', toDate: '', reason: '' }

export default function MyLeaves({ notify }) {
  const [list, setList] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function load() {
    getMyLeaves().then(setList).catch((err) => setError(err.message))
  }
  useEffect(load, [])

  async function handleSubmit(event) {
    event.preventDefault()
    const found = {}
    if (!form.fromDate) found.fromDate = 'Pick a start date'
    if (!form.toDate) found.toDate = 'Pick an end date'
    if (form.fromDate && form.toDate && form.toDate < form.fromDate) found.toDate = 'End date must be after the start date'
    if (!form.reason.trim()) found.reason = 'Please give a reason'
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSaving(true)
    setError('')
    try {
      const leave = await requestLeave(form)
      notify(`Leave request sent for ${leave.days} day${leave.days === 1 ? '' : 's'}`)
      setForm(EMPTY)
      load()
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return (
    <div>
      <PageTitle title="My Leaves" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Request leave">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input id="fromDate" label="From" type="date" value={form.fromDate} error={errors.fromDate}
              onChange={(e) => setForm({ ...form, fromDate: e.target.value })} />
            <Input id="toDate" label="To" type="date" value={form.toDate} error={errors.toDate}
              onChange={(e) => setForm({ ...form, toDate: e.target.value })} />
            <Input id="reason" label="Reason" value={form.reason} error={errors.reason} maxLength={100}
              onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            <ErrorMessage message={error} />
            <Button type="submit" loading={saving} className="w-full">Send request</Button>
          </form>
        </Card>
        <Card title="My requests" className="lg:col-span-2">
          {list === null ? (!error && <Loading />) : (
            <Table
              columns={[
                { key: 'dates', label: 'Dates', render: (l) => `${l.fromDate} → ${l.toDate}` },
                { key: 'days', label: 'Days', align: 'right' },
                { key: 'reason', label: 'Reason' },
                { key: 'status', label: 'Status', render: (l) => <Badge status={l.status} /> },
              ]}
              rows={list}
              emptyText="You haven't requested any leave yet."
            />
          )}
        </Card>
      </div>
    </div>
  )
}
