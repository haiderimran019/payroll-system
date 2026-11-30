// MyProfile: shows the employee's details and lets them change their password. Owner: Haider
import { useEffect, useState } from 'react'
import { getMe, changePassword } from '../../api.js'
import { formatMoney } from '../../format.js'
import Input from '../../components/Input.jsx'
import Button from '../../components/Button.jsx'
import Badge from '../../components/Badge.jsx'
import { Loading, ErrorMessage, Card, PageTitle } from '../../components/Status.jsx'

// Change password form (also used by nobody else, kept here to stay simple)
function PasswordForm({ notify }) {
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const found = {}
    if (!form.oldPassword) found.oldPassword = 'Enter your current password'
    if (form.newPassword.length < 6) found.newPassword = 'At least 6 characters'
    if (form.confirm !== form.newPassword) found.confirm = 'Passwords do not match'
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSaving(true)
    setError('')
    try {
      await changePassword(form.oldPassword, form.newPassword)
      notify('Password changed')
      setForm({ oldPassword: '', newPassword: '', confirm: '' })
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input id="oldPassword" label="Current password" type="password" value={form.oldPassword} error={errors.oldPassword}
        autoComplete="current-password" onChange={(e) => setForm({ ...form, oldPassword: e.target.value })} />
      <Input id="newPassword" label="New password" type="password" value={form.newPassword} error={errors.newPassword}
        autoComplete="new-password" onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
      <Input id="confirm" label="Confirm new password" type="password" value={form.confirm} error={errors.confirm}
        autoComplete="new-password" onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
      <ErrorMessage message={error} />
      <Button type="submit" loading={saving}>Change password</Button>
    </form>
  )
}

export default function MyProfile({ notify, user }) {
  const [me, setMe] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // Admin has no employee profile, only the password form
    if (user.role === 'admin') return
    getMe().then(setMe).catch((err) => setError(err.message))
  }, [user.role])

  const details = me && [
    ['Employee ID', me.id], ['Username', me.username], ['Department', me.department],
    ['Designation', me.designation], ['Basic salary', formatMoney(me.basicSalary)],
    ['Phone', me.phone], ['Joined', me.joinDate],
  ]

  return (
    <div>
      <PageTitle title={user.role === 'admin' ? 'Account' : 'My Profile'} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {user.role !== 'admin' && (
          <Card title={me ? me.name : 'Details'} action={me && <Badge status={me.active ? 'Active' : 'Inactive'} />}>
            <ErrorMessage message={error} />
            {!me ? (!error && <Loading />) : (
              <dl className="divide-y divide-line text-sm">
                {details.map(([label, value]) => (
                  <div key={label} className="flex justify-between py-3">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Card>
        )}
        <Card title="Change password"><PasswordForm notify={notify} /></Card>
      </div>
    </div>
  )
}
