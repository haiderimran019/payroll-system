// Login page: one form for everyone. The role (admin/employee) comes from the account. Owner: Haider
import { useState } from 'react'
import { login } from '../api.js'
import Input from '../components/Input.jsx'
import Button from '../components/Button.jsx'
import { ErrorMessage } from '../components/Status.jsx'

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Sends username + password to the server
  async function handleSubmit(event) {
    event.preventDefault()   // stop the page from reloading
    if (!username || !password) {
      setError('Please enter your username and password')
      return
    }
    setSaving(true)
    setError('')
    try {
      const user = await login(username.trim().toLowerCase(), password)
      onLogin(user)
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-brand rounded-xl text-white text-xl font-bold flex items-center justify-center mx-auto">P</div>
          <h1 className="text-2xl font-bold mt-3">Payroll Manager</h1>
          <p className="text-slate-500 text-sm">Sign in to continue</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white border border-line rounded-xl p-6 space-y-4">
          <Input id="username" label="Username" value={username} autoComplete="username"
            onChange={(e) => setUsername(e.target.value)} />
          <Input id="password" label="Password" type="password" value={password} autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)} />
          <ErrorMessage message={error} />
          <Button type="submit" loading={saving} className="w-full">Sign in</Button>
        </form>
        <div className="mt-4 bg-white border border-line rounded-xl p-4 text-sm">
          <p className="font-semibold mb-2">Demo accounts</p>
          <p className="text-slate-600">Admin: <code className="bg-slate-100 px-1 rounded">admin</code> / <code className="bg-slate-100 px-1 rounded">admin123</code></p>
          <p className="text-slate-600 mt-1">Employee: <code className="bg-slate-100 px-1 rounded">emp001</code> / <code className="bg-slate-100 px-1 rounded">pass123</code></p>
        </div>
      </div>
    </main>
  )
}
