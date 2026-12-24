// Employees page: search, filter, sort, add, edit, deactivate. Owner: Haider
import { useEffect, useState } from 'react'
import { getEmployees, deactivateEmployee } from '../../api.js'
import { formatMoney } from '../../format.js'
import Table from '../../components/Table.jsx'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Modal, { ConfirmDialog } from '../../components/Modal.jsx'
import Input, { Select } from '../../components/Input.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'
import EmployeeForm, { DEPARTMENTS } from './EmployeeForm.jsx'
import Avatar from '../../components/Avatar.jsx'

export default function Employees({ notify }) {
  const [list, setList] = useState(null)
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('')
  const [sort, setSort] = useState('name')
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)     // null = closed, {} = add, employee = edit
  const [toDeactivate, setToDeactivate] = useState(null)
  const [busy, setBusy] = useState(false)

  // Reload the list whenever search, department or sort changes
  function load() {
    setError('')
    getEmployees(search, dept, sort).then(setList).catch((err) => setError(err.message))
  }
  useEffect(load, [search, dept, sort])

  function handleSaved(saved) {
    notify(editing.id ? `Saved changes for ${saved.name}` : `Added ${saved.name} as ${saved.id} (login: ${saved.id.toLowerCase()} / pass123)`)
    setEditing(null)
    load()
  }

  async function confirmDeactivate() {
    setBusy(true)
    try {
      await deactivateEmployee(toDeactivate.id)
      notify(`${toDeactivate.name} was deactivated`)
      load()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
    setToDeactivate(null)
  }

  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'name', label: 'Name', render: (e) => (
        <span className="flex items-center gap-3">
          <Avatar name={e.name} />
          <span><span className="block font-medium">{e.name}</span><span className="block text-xs text-muted">{e.designation}</span></span>
        </span>
      ),
    },
    { key: 'department', label: 'Department' },
    { key: 'basicSalary', label: 'Basic salary', align: 'right', render: (e) => formatMoney(e.basicSalary) },
    { key: 'joinDate', label: 'Joined' },
    { key: 'active', label: 'Status', render: (e) => <Badge status={e.active ? 'Active' : 'Inactive'} /> },
    {
      key: 'actions', label: 'Actions', render: (e) => (
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setEditing(e)}>Edit</Button>
          {e.active && <Button variant="secondary" className="text-red-600" onClick={() => setToDeactivate(e)}>Deactivate</Button>}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageTitle title="Employees" subtitle={list ? `${list.length} ${list.length === 1 ? 'person' : 'people'}` : ''}
        action={<Button onClick={() => setEditing({})}>+ Add employee</Button>} />
      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <Input id="search" label="Search by name" placeholder="e.g. Ayesha" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select id="dept" label="Department" value={dept} onChange={(e) => setDept(e.target.value)}
            options={[{ value: '', label: 'All departments' }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))]} />
          <Select id="sort" label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}
            options={[{ value: 'name', label: 'Name (A–Z)' }, { value: 'salary', label: 'Salary (high → low)' }, { value: 'joinDate', label: 'Join date (oldest first)' }]} />
        </div>
        <ErrorMessage message={error} />
        {list === null ? (!error && <Loading />) : <Table columns={columns} rows={list} emptyText="No employees match your search" />}
      </Card>

      {editing && (
        <Modal title={editing.id ? 'Edit ' + editing.id : 'Add employee'} onClose={() => setEditing(null)}>
          <EmployeeForm employee={editing.id ? editing : null} onSaved={handleSaved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {toDeactivate && (
        <ConfirmDialog title="Deactivate employee?" variant="danger" confirmText="Deactivate" loading={busy}
          message={`${toDeactivate.name} will no longer be included in payroll. Their history is kept.`}
          onConfirm={confirmDeactivate} onCancel={() => setToDeactivate(null)} />
      )}
    </div>
  )
}
