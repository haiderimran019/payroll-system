// Add / edit employee form (shown inside a Modal). Owner: Haider
import { useState } from 'react'
import { addEmployee, editEmployee } from '../../api.js'
import Input, { Select } from '../../components/Input.jsx'
import Button from '../../components/Button.jsx'
import { ErrorMessage } from '../../components/Status.jsx'

export const DEPARTMENTS = ['Engineering', 'Sales', 'Operations', 'Finance', 'HR']

const EMPTY = { name: '', department: 'Engineering', designation: '', basicSalary: '', phone: '', joinDate: '' }

// Checks the form in the browser before sending (the C++ code checks again)
function validate(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Name is required'
  if (!form.designation.trim()) errors.designation = 'Designation is required'
  if (!(Number(form.basicSalary) > 0)) errors.basicSalary = 'Salary must be more than 0'
  if (!/^03\d{2}-\d{7}$/.test(form.phone)) errors.phone = 'Use the format 03xx-xxxxxxx'
  if (!form.joinDate) errors.joinDate = 'Join date is required'
  return errors
}

export default function EmployeeForm({ employee, onSaved, onCancel }) {
  const [form, setForm] = useState(employee ? { ...employee } : EMPTY)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  // Updates one field when the user types
  function change(field, value) {
    setForm({ ...form, [field]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSaving(true)
    setServerError('')
    try {
      const data = { ...form, basicSalary: Number(form.basicSalary) }
      const saved = employee ? await editEmployee(employee.id, data) : await addEmployee(data)
      onSaved(saved)
    } catch (err) {
      setServerError(err.message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input id="name" label="Full name" value={form.name} error={errors.name} onChange={(e) => change('name', e.target.value)} />
      <Select id="department" label="Department" value={form.department}
        options={DEPARTMENTS.map((d) => ({ value: d, label: d }))} onChange={(e) => change('department', e.target.value)} />
      <Input id="designation" label="Designation" value={form.designation} error={errors.designation}
        onChange={(e) => change('designation', e.target.value)} />
      <Input id="basicSalary" label="Basic salary (PKR)" type="number" min="1" value={form.basicSalary}
        error={errors.basicSalary} onChange={(e) => change('basicSalary', e.target.value)} />
      <Input id="phone" label="Phone" placeholder="0300-1234567" value={form.phone} error={errors.phone}
        onChange={(e) => change('phone', e.target.value)} />
      <Input id="joinDate" label="Join date" type="date" value={form.joinDate} error={errors.joinDate}
        onChange={(e) => change('joinDate', e.target.value)} />
      <ErrorMessage message={serverError} />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>{employee ? 'Save changes' : 'Add employee'}</Button>
      </div>
    </form>
  )
}
