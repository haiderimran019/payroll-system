// =============================================================
// api.js: EVERY call to the C++ backend lives in this file.
// Owner: Haider
// How it works: each function calls request(), which uses fetch()
// to talk to server_main.cpp and returns the JSON answer.
// =============================================================

// Backend address comes from the VITE_API_URL environment variable
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// Our C++ server answers "ok" on /api/health. Login checks this first, so a password is
// never sent if the server is asleep or if another website answers on that address.
async function checkServer() {
  const answer = await fetch(BASE_URL + '/api/health').then((r) => r.text()).catch(() => '')
  if (answer !== 'ok') {
    throw new Error('The payroll server is not online right now. Try again in a minute, or run the project on your computer (see the README).')
  }
}

// The login token is kept in sessionStorage (cleared when the tab closes)
export function getToken() {
  return sessionStorage.getItem('token')
}

// Sends one request and returns the JSON. Throws an Error with the server's message if it fails.
async function request(method, path, body) {
  const options = { method, headers: { 'Content-Type': 'application/json' } }
  const token = getToken()
  if (token) options.headers.Authorization = 'Bearer ' + token
  if (body) options.body = JSON.stringify(body)

  let response
  try {
    response = await fetch(BASE_URL + path, options)
  } catch {
    throw new Error('Cannot reach the server. It may be waking up, please try again in a minute.')
  }
  const data = await response.json().catch(() => ({}))
  if (response.status === 401 && path !== '/api/login') {
    sessionStorage.clear()          // token expired: go back to login
    window.location.reload()
  }
  if (!response.ok) throw new Error(data.error || 'Something went wrong')
  return data
}

// ---------- Login ----------
export async function login(username, password) {
  await checkServer()
  const data = await request('POST', '/api/login', { username, password })
  sessionStorage.setItem('token', data.token)
  sessionStorage.setItem('user', JSON.stringify(data))
  return data
}
export async function logout() {
  await request('POST', '/api/logout').catch(() => {})
  sessionStorage.clear()
}
export const changePassword = (oldPassword, newPassword) =>
  request('POST', '/api/change-password', { oldPassword, newPassword })

// ---------- Admin ----------
export const getDashboard = () => request('GET', '/api/admin/dashboard')
export const getEmployees = (search, dept, sort) =>
  request('GET', `/api/admin/employees?search=${encodeURIComponent(search)}&dept=${encodeURIComponent(dept)}&sort=${sort}`)
export const addEmployee = (employee) => request('POST', '/api/admin/employees', employee)
export const editEmployee = (id, employee) => request('PUT', '/api/admin/employees/' + id, employee)
export const deactivateEmployee = (id) => request('DELETE', '/api/admin/employees/' + id)
export const getAttendance = (month) => request('GET', '/api/admin/attendance?month=' + month)
export const saveAttendance = (row) => request('POST', '/api/admin/attendance', row)
export const runPayroll = (month) => request('POST', '/api/admin/payroll/run', { month })
export const getPayroll = (month) => request('GET', '/api/admin/payroll?month=' + month)
export const getFlags = (month) => request('GET', '/api/admin/flags?month=' + month)
export const getLeaves = () => request('GET', '/api/admin/leaves')
export const setLeaveStatus = (id, status) => request('PUT', '/api/admin/leaves/' + id, { status })

// Downloads the payroll CSV (needs the token, so we fetch it and save the file ourselves)
export async function exportPayrollCsv(month) {
  const response = await fetch(BASE_URL + '/api/admin/export/payroll?month=' + month, {
    headers: { Authorization: 'Bearer ' + getToken() },
  })
  if (!response.ok) throw new Error('Export failed')
  const blob = await response.blob()
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'payroll-' + month + '.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

// ---------- Employee (self service) ----------
export const getMe = () => request('GET', '/api/me')
export const getMyDashboard = () => request('GET', '/api/me/dashboard')
export const getMyPayslips = () => request('GET', '/api/me/payslips')
export const getMyLeaves = () => request('GET', '/api/me/leaves')
export const requestLeave = (leave) => request('POST', '/api/me/leaves', leave)

// ---------- Gemini assistant (extra feature) ----------
// Calls our own server function /api/assistant (same website), which talks to Gemini.
export async function askAssistant(question, context) {
  let response
  try {
    response = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, context }),
    })
  } catch {
    throw new Error('Cannot reach the assistant. Check your internet connection.')
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'The assistant could not answer.')
  return data.answer
}
