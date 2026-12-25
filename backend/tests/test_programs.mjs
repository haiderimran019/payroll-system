// =============================================================
// File: test_programs.mjs
// What it does: Starts the real server and the real console app on
//               a temporary copy of the data, then uses them the way
//               a person would. The CSV files in data/ never change.
// Owner: Haider
// Run from the backend folder, after building: node tests/test_programs.mjs
// (run_tests.sh builds everything and then runs this file)
// =============================================================
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

let passed = 0, failed = 0

// Prints PASS or FAIL for one check, like the C++ tests do
function check(ok, name) {
  console.log((ok ? 'PASS: ' : 'FAIL: ') + name)
  if (ok) passed++
  else failed++
}

// Asks the computer for a port nobody is using
function freePort() {
  return new Promise((done) => {
    const probe = createServer()
    probe.listen(0, () => {
      const { port } = probe.address()
      probe.close(() => done(port))
    })
  })
}

const folder = mkdtempSync(join(tmpdir(), 'payroll-test-'))
cpSync('data', join(folder, 'data'), { recursive: true })
const port = await freePort()
const base = `http://localhost:${port}`
let server

// Starts the server and waits until the health check answers
async function startServer() {
  server = spawn(resolve('server'), { cwd: folder, env: { ...process.env, PORT: String(port) }, stdio: 'ignore' })
  for (let i = 0; i < 50; i++) {
    const answer = await fetch(base + '/api/health').then((r) => r.text()).catch(() => '')
    if (answer === 'ok') return
    await new Promise((done) => setTimeout(done, 100))
  }
  throw new Error('The server did not start')
}

// Sends one request. Returns the status, the raw text and the JSON (if there is any)
async function call(method, path, token, body) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body),
  })
  const text = await response.text()
  let data = null
  try { data = JSON.parse(text) } catch { /* not JSON, for example the CSV export */ }
  return { status: response.status, text, data }
}

async function login(username, password) {
  return call('POST', '/api/login', null, { username, password })
}

async function testServer() {
  // Login and permissions
  check((await login('admin', 'wrong')).status === 401, 'wrong password gives 401')
  const admin = (await login('admin', 'admin123')).data.token
  const emp = (await login('emp001', 'pass123')).data.token
  check(Boolean(admin && emp), 'admin and employee can log in')
  check((await call('GET', '/api/admin/dashboard')).status === 401, 'no token gives 401')
  check((await call('GET', '/api/admin/dashboard', emp)).status === 403, 'employee cannot open admin data')
  const mine = (await call('GET', '/api/me/payslips', emp)).data
  check(mine.length === 2 && mine.every((p) => p.empId === 'EMP001'), 'employee sees only their own payslips')

  // Employees
  const found = (await call('GET', '/api/admin/employees?search=ayesha&dept=Engineering', admin)).data
  check(found.length === 1 && found[0].id === 'EMP002', 'search and department filter work together')
  const person = { name: 'Test Person', department: 'HR', designation: 'Assistant', basicSalary: 50000, phone: '0300-0000000', joinDate: '2026-11-01' }
  check((await call('POST', '/api/admin/employees', admin, { ...person, joinDate: '20,1-0a-zz' })).status === 400, 'broken join date refused')
  check((await call('POST', '/api/admin/employees', admin, person)).data.id === 'EMP051', 'new employee gets EMP051')
  const added = await login('emp051', 'pass123')
  check(added.status === 200, 'new employee can log in')
  await call('DELETE', '/api/admin/employees/EMP051', admin)
  check((await call('GET', '/api/me', added.data.token)).status === 401, 'deactivating an employee logs them out')
  check((await login('emp051', 'pass123')).status === 403, 'deactivated employee cannot log in')

  // Attendance and payroll
  const row = { empId: 'EMP001', month: '2026-11', presentDays: 25, absentDays: 1, leaveDays: 1, overtimeHours: 0, bonus: 0 }
  check((await call('POST', '/api/admin/attendance', admin, row)).status === 400, '27 days refused')
  const run = (await call('POST', '/api/admin/payroll/run', admin, { month: '2026-11' })).data
  check(run.created === 47 && run.flags.length === 3, 'November payroll: 47 payslips and 3 flags')
  const net = run.rows.reduce((sum, r) => sum + r.netPay, 0)
  check(Math.abs(net - run.totals.net) < 0.01, 'net total equals the sum of the payslips')
  check((await call('POST', '/api/admin/payroll/run', admin, { month: '2026-11' })).status === 400, 'November cannot run twice')
  check((await call('POST', '/api/admin/attendance', admin, { ...row, presentDays: 24 })).status === 400, 'attendance is locked after payroll')
  check((await call('GET', '/api/admin/flags?month=2026-11', admin)).data.length === 3, 'flags can be read again later')
  const csv = (await call('GET', '/api/admin/export/payroll?month=2026-11', admin)).text.trim().split('\n')
  check(csv.length === 48 && csv.every((line) => line.split(',').length === 15), 'CSV export: header + 47 rows, 15 columns each')

  // An older month that is run late must still be shown in date order
  await call('POST', '/api/admin/attendance', admin, { ...row, month: '2026-08', presentDays: 24 })
  await call('POST', '/api/admin/payroll/run', admin, { month: '2026-08' })
  const months = (await call('GET', '/api/admin/dashboard', admin)).data.monthTotals.map((m) => m.month)
  check(months.join() === '2026-08,2026-09,2026-10,2026-11', 'dashboard months are in date order')
  const recent = (await call('GET', '/api/me/dashboard', emp)).data.recentPayslips.map((p) => p.month)
  check(recent.join() === '2026-11,2026-10,2026-09', 'recent payslips are the newest three')

  // Leave
  const leave = await call('POST', '/api/me/leaves', emp, { fromDate: '2027-12-31', toDate: '2028-01-01', reason: 'Trip, family' })
  check(leave.data.days === 2, 'leave over new year counts 2 days')
  check((await call('PUT', '/api/admin/leaves/' + leave.data.id, admin, { status: 'Approved' })).status === 200, 'admin approves leave')
  check((await call('PUT', '/api/admin/leaves/' + leave.data.id, admin, { status: 'Rejected' })).status === 400, 'a decided leave cannot change')

  // Restart: everything must come back from the CSV files
  server.kill()
  await new Promise((done) => server.once('exit', done))
  await startServer()
  check((await call('GET', '/api/me', emp)).status === 401, 'a restart ends old logins')
  const again = (await login('emp001', 'pass123')).data.token
  const saved = (await call('GET', '/api/me/leaves', again)).data.find((l) => l.id === leave.data.id)
  check(saved && saved.status === 'Approved' && saved.reason === 'Trip  family', 'leave survives a restart')
  check((await call('GET', '/api/me/payslips', again)).data.length === 4, 'payslips survive a restart')
}

function testConsole() {
  const play = (lines) => spawnSync(resolve('payroll_console'), {
    cwd: folder, input: lines.join('\n') + '\n', encoding: 'utf8', timeout: 10000,
  })
  const normal = play(['admin', 'admin123', 'abc', '-', '2', 'ayesha', '0', 'quit'])
  check(normal.status === 0 && normal.stdout.includes('Ayesha Butt'), 'console: admin can search and quit')
  check(normal.stdout.split('Invalid input').length === 3, 'console: "abc" and "-" are not menu choices')
  const cut = play(['admin', 'admin123'])
  check(cut.status === 0 && cut.stdout.includes('Input ended'), 'console: stops when the input ends')
  check(play(['emp051', 'pass123', 'quit']).stdout.includes('no longer active'), 'console: deactivated employee refused')
}

const before = readFileSync('data/payroll.csv', 'utf8')
try {
  await startServer()
  await testServer()
  testConsole()
  check(readFileSync('data/payroll.csv', 'utf8') === before, 'the real data folder was not changed')
} catch (err) {
  check(false, err.message)
} finally {
  if (server) server.kill()
  rmSync(folder, { recursive: true, force: true })
}
console.log(`${passed} passed, ${failed} failed`)
process.exitCode = failed === 0 ? 0 : 1
