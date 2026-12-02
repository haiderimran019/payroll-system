// =============================================================
// App.jsx: the main component. Decides which page to show.
// Owner: Haider
// No router: a "page" state variable picks the page, and the
// menu items change depending on the role (admin or employee).
// =============================================================
import { useState, useEffect } from 'react'
import { logout } from './api.js'
import Sidebar from './components/Sidebar.jsx'
import Login from './pages/Login.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import Cursor from './components/Cursor.jsx'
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
  { key: 'dashboard', label: 'Dashboard', icon: 'home' },
  { key: 'employees', label: 'Employees', icon: 'people' },
  { key: 'attendance', label: 'Attendance', icon: 'calendar' },
  { key: 'run', label: 'Run Payroll', icon: 'play' },
  { key: 'history', label: 'History', icon: 'history' },
  { key: 'leaves', label: 'Leaves', icon: 'leave' },
  { key: 'reports', label: 'Reports', icon: 'chart' },
  { key: 'my-profile', label: 'Account', icon: 'user' },
]

const EMPLOYEE_MENU = [
  { key: 'my-dashboard', label: 'Home', icon: 'home' },
  { key: 'my-payslips', label: 'Payslips', icon: 'wallet' },
  { key: 'my-leaves', label: 'Leaves', icon: 'leave' },
  { key: 'my-profile', label: 'Profile', icon: 'user' },
]

// Reads the saved login (if the tab was refreshed)
function savedUser() {
  const text = sessionStorage.getItem('user')
  return text ? JSON.parse(text) : null
}

// Reads the saved theme, or uses the computer's setting the first time
function savedTheme() {
  try {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
  } catch {
    // storage blocked: fall back to the system setting
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export default function App() {
  const [dark, setDark] = useState(savedTheme())

  // Whenever "dark" changes: add/remove the "dark" class on <html> and remember the choice
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      // storage blocked: the theme still works for this visit
    }
  }, [dark])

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

  // Spotlight: tell the card under the mouse where the mouse is (used by the .spot CSS glow)
  useEffect(() => {
    function onMove(event) {
      const card = event.target.closest('.spot')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--x', event.clientX - box.left + 'px')
      card.style.setProperty('--y', event.clientY - box.top + 'px')
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const toggleTheme = () => setDark(!dark)

  if (!user) {
    return (
      <>
        <div className="no-print fixed top-4 right-4 z-40"><ThemeToggle dark={dark} onToggle={toggleTheme} /></div>
        <Login onLogin={handleLogin} />
        <Cursor />
      </>
    )
  }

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
        onNavigate={navigate} user={user} onLogout={handleLogout} dark={dark} onToggleTheme={toggleTheme} />
      <main key={payslip ? 'payslip' : page} className="fade-up px-4 pt-6 pb-28 lg:px-8 lg:pt-10 lg:pb-12 max-w-[1400px] mx-auto">{renderPage()}</main>
      <Cursor />
      {toast && (
        <div role="status" className="no-print fixed bottom-24 lg:bottom-6 right-4 left-4 md:left-auto z-50 bg-navy text-on-navy px-5 py-3 rounded-full shadow-lg text-sm font-medium">
          {toast}
        </div>
      )}
    </div>
  )
}
