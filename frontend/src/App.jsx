// =============================================================
// App.jsx: the main component. Decides which page to show.
// Owner: Haider
// No router: a "page" state variable picks the page, and the
// menu items change depending on the role (admin or employee).
// =============================================================
import { useState } from 'react'
import { logout } from './api.js'
import Sidebar from './components/Sidebar.jsx'
import Login from './pages/Login.jsx'
import { PageTitle } from './components/Status.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import Employees from './pages/admin/Employees.jsx'
import Attendance from './pages/admin/Attendance.jsx'
import RunPayroll from './pages/admin/RunPayroll.jsx'
import PayrollHistory from './pages/admin/PayrollHistory.jsx'
import LeaveRequests from './pages/admin/LeaveRequests.jsx'
import Reports from './pages/admin/Reports.jsx'
import PayslipView from './pages/PayslipView.jsx'
import MyDashboard from './pages/employee/MyDashboard.jsx'
import MyPayslips from './pages/employee/MyPayslips.jsx'
import MyLeaves from './pages/employee/MyLeaves.jsx'
import MyProfile from './pages/employee/MyProfile.jsx'

const ADMIN_MENU = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'employees', label: 'Employees' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'run', label: 'Run Payroll' },
  { key: 'history', label: 'Payroll History' },
  { key: 'leaves', label: 'Leave Requests' },
  { key: 'reports', label: 'Reports' },
  { key: 'my-profile', label: 'Account' },
]

const EMPLOYEE_MENU = [
  { key: 'my-dashboard', label: 'My Dashboard' },
  { key: 'my-payslips', label: 'My Payslips' },
  { key: 'my-leaves', label: 'My Leaves' },
  { key: 'my-profile', label: 'My Profile' },
]

// Reads the saved login (if the tab was refreshed)
function savedUser() {
  const text = sessionStorage.getItem('user')
  return text ? JSON.parse(text) : null
}

export default function App() {
  const [user, setUser] = useState(savedUser())
  const [page, setPage] = useState(user && user.role === 'admin' ? 'dashboard' : 'my-dashboard')
  const [payslip, setPayslip] = useState(null)   // payslip being viewed (or null)
  const [toast, setToast] = useState('')

  // Shows a green success message for 4 seconds
  function notify(message) {
    setToast(message)
    setTimeout(() => setToast(''), 4000)
  }

  function handleLogin(loggedInUser) {
    setUser(loggedInUser)
    setPage(loggedInUser.role === 'admin' ? 'dashboard' : 'my-dashboard')
  }

  async function handleLogout() {
    await logout()
    setUser(null)
    setPayslip(null)
  }

  function navigate(key) {
    setPayslip(null)
    setPage(key)
  }

  if (!user) return <Login onLogin={handleLogin} />

  // Picks the component for the current page
  function renderPage() {
    if (payslip) return <PayslipView payslip={payslip} onBack={() => setPayslip(null)} />
    const props = { goTo: navigate, notify, openPayslip: setPayslip, user }
    switch (page) {
      case 'dashboard': return <Dashboard {...props} />
      case 'employees': return <Employees {...props} />
      case 'attendance': return <Attendance {...props} />
      case 'run': return <RunPayroll {...props} />
      case 'history': return <PayrollHistory {...props} />
      case 'leaves': return <LeaveRequests {...props} />
      case 'reports': return <Reports {...props} />
      case 'my-dashboard': return <MyDashboard {...props} />
      case 'my-payslips': return <MyPayslips {...props} />
      case 'my-leaves': return <MyLeaves {...props} />
      case 'my-profile': return <MyProfile {...props} />
    }
    return <PageTitle title="Page not found" />
  }

  return (
    <div className="min-h-screen">
      <Sidebar items={user.role === 'admin' ? ADMIN_MENU : EMPLOYEE_MENU} page={page}
        onNavigate={navigate} user={user} onLogout={handleLogout} />
      <main className="md:ml-60 p-4 md:p-8 max-w-7xl">{renderPage()}</main>
      {toast && (
        <div role="status" className="no-print fixed bottom-4 right-4 left-4 md:left-auto z-50 bg-green-700 text-white px-5 py-3 rounded-lg shadow-lg text-sm font-medium">
          {toast}
        </div>
      )}
    </div>
  )
}
