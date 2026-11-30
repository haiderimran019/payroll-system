// Sidebar: dark navy menu on big screens, a top bar with a menu button on phones. Owner: Haider
import { useState } from 'react'

export default function Sidebar({ items, page, onNavigate, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)   // only used on phones

  // Goes to a page and closes the phone menu
  function go(key) {
    onNavigate(key)
    setMenuOpen(false)
  }

  const menu = (
    <nav aria-label="Main menu" className="flex flex-col gap-1">
      {items.map((item) => (
        <button
          key={item.key}
          onClick={() => go(item.key)}
          aria-current={page === item.key ? 'page' : undefined}
          className={`text-left min-h-[44px] px-4 rounded-lg text-sm font-medium transition ${
            page === item.key ? 'bg-brand text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  )

  const userBox = (
    <div className="border-t border-white/10 pt-4 mt-4">
      <p className="text-white text-sm font-semibold">{user.name}</p>
      <p className="text-slate-400 text-xs mb-3 capitalize">{user.role}{user.empId ? ' · ' + user.empId : ''}</p>
      <button onClick={onLogout} className="w-full min-h-[44px] rounded-lg text-sm font-medium text-slate-200 border border-white/20 hover:bg-white/10">
        Log out
      </button>
    </div>
  )

  return (
    <>
      {/* Big screens: fixed sidebar on the left */}
      <aside className="no-print hidden md:flex fixed inset-y-0 left-0 w-60 bg-navy p-4 flex-col">
        <p className="text-white text-lg font-bold px-4 mb-6 mt-2">Payroll Manager</p>
        <div className="flex-1 overflow-y-auto">{menu}</div>
        {userBox}
      </aside>

      {/* Phones: top bar with a menu button */}
      <header className="no-print md:hidden sticky top-0 z-40 bg-navy">
        <div className="flex justify-between items-center px-4 h-14">
          <p className="text-white font-bold">Payroll Manager</p>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label="Open menu"
            className="min-h-[44px] min-w-[44px] text-white text-2xl"
          >
            {menuOpen ? '×' : '☰'}
          </button>
        </div>
        {menuOpen && <div className="px-4 pb-4">{menu}{userBox}</div>}
      </header>
    </>
  )
}
