// Navigation. Owner: Haider
// Big screens: a top bar with pill-shaped menu items (the active one is a dark pill).
// Phones: a small top bar plus a floating bottom tab bar with round icons.
import { useState } from 'react'
import Icon from './Icon.jsx'
import ThemeToggle from './ThemeToggle.jsx'

// The logo: dark rounded square with a yellow "P"
function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span className="w-9 h-9 rounded-xl bg-[#1F1F1F] text-accent font-bold flex items-center justify-center">P</span>
      <span className="font-semibold tracking-wide uppercase text-navy text-sm">Payroll Manager</span>
    </div>
  )
}

export default function Sidebar({ items, page, onNavigate, user, onLogout, dark, onToggleTheme }) {
  const [moreOpen, setMoreOpen] = useState(false)   // phone: full menu sheet
  const tabItems = items.slice(0, 4)                // phone: first 4 pages in the bottom bar

  function go(key) {
    onNavigate(key)
    setMoreOpen(false)
  }

  return (
    <>
      {/* ---------- Big screens: top bar ---------- */}
      <header className="no-print hidden lg:flex items-center justify-between gap-4 px-8 pt-6 max-w-[1400px] mx-auto">
        <Logo />
        <nav aria-label="Main menu" className="glass rounded-full p-1.5 flex gap-1">
          {items.map((item) => (
            <button key={item.key} onClick={() => go(item.key)} aria-current={page === item.key ? 'page' : undefined}
              className={`min-h-[44px] px-4 rounded-full text-sm transition ${
                page === item.key ? 'bg-navy text-on-navy' : 'text-slate-700 hover:bg-card'}`}>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="glass rounded-full pl-2 pr-4 py-1.5 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-accent text-[#1F1F1F] text-sm font-semibold flex items-center justify-center">
              {user.name.charAt(0)}
            </span>
            <span className="text-sm leading-tight">
              <span className="block font-medium">{user.name}</span>
              <span className="block text-xs text-muted capitalize">{user.role}{user.empId ? ' · ' + user.empId : ''}</span>
            </span>
          </div>
          <ThemeToggle dark={dark} onToggle={onToggleTheme} />
          <button onClick={onLogout} aria-label="Log out" title="Log out"
            className="glass w-11 h-11 rounded-full flex items-center justify-center hover:bg-card">
            <Icon name="logout" />
          </button>
        </div>
      </header>

      {/* ---------- Phones and tablets: small top bar ---------- */}
      <header className="no-print lg:hidden flex items-center justify-between px-4 pt-4">
        <Logo />
        <div className="flex gap-2">
          <ThemeToggle dark={dark} onToggle={onToggleTheme} />
          <button onClick={onLogout} aria-label="Log out" className="glass w-11 h-11 rounded-full flex items-center justify-center">
            <Icon name="logout" />
          </button>
        </div>
      </header>

      {/* ---------- Phones and tablets: floating bottom tab bar ---------- */}
      <nav aria-label="Main menu" className="no-print lg:hidden fixed bottom-3 left-3 right-3 z-40 glass rounded-full p-2 flex justify-around">
        {tabItems.map((item) => (
          <button key={item.key} onClick={() => go(item.key)} aria-label={item.label} aria-current={page === item.key ? 'page' : undefined}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition ${
              page === item.key ? 'bg-accent text-[#1F1F1F]' : 'text-slate-600'}`}>
            <Icon name={item.icon} />
          </button>
        ))}
        <button onClick={() => setMoreOpen(true)} aria-label="All pages" className="w-12 h-12 rounded-full flex items-center justify-center text-slate-600">
          <Icon name="menu" />
        </button>
      </nav>

      {/* ---------- Phones: full menu sheet ---------- */}
      {moreOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 bg-black/30 flex items-end" onClick={() => setMoreOpen(false)}>
          <div className="w-full bg-surface rounded-t-[28px] p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <p className="text-xs tracking-widest uppercase text-muted">All pages</p>
              <button onClick={() => setMoreOpen(false)} aria-label="Close menu" className="w-11 h-11 rounded-full flex items-center justify-center">
                <Icon name="close" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {items.map((item) => (
                <button key={item.key} onClick={() => go(item.key)}
                  className={`min-h-[52px] px-4 rounded-2xl flex items-center gap-3 text-sm ${
                    page === item.key ? 'bg-navy text-on-navy' : 'bg-card text-slate-800'}`}>
                  <Icon name={item.icon} /> {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
