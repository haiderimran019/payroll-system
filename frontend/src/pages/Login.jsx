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
          <div className="w-14 h-14 bg-[#1F1F1F] rounded-2xl text-accent text-2xl font-bold flex items-center justify-center mx-auto">P</div>
          <h1 className="text-4xl font-light tracking-tight mt-4">Payroll Manager</h1>
          <p className="text-muted text-sm mt-1">Salaries, attendance and leave in one place</p>
        </div>
        <form onSubmit={handleSubmit} className="glass rounded-[28px] p-6 space-y-4">
          <Input id="username" label="Username" value={username} autoComplete="username"
            onChange={(e) => setUsername(e.target.value)} />
          <Input id="password" label="Password" type="password" value={password} autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)} />
          <ErrorMessage message={error} />
          <Button type="submit" loading={saving} className="w-full">Sign in</Button>
        </form>
        <div className="mt-4 glass rounded-[28px] p-5 text-sm">
          <p className="text-xs tracking-[0.18em] uppercase text-muted mb-2">Demo accounts</p>
          <p className="text-slate-600">Admin: <code className="bg-accent-soft px-1.5 rounded">admin</code> / <code className="bg-accent-soft px-1.5 rounded">admin123</code></p>
          <p className="text-slate-600 mt-1">Employee: <code className="bg-accent-soft px-1.5 rounded">emp001</code> / <code className="bg-accent-soft px-1.5 rounded">pass123</code></p>
        </div>
      </div>
    </main>
  )
}
