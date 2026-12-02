// Loading, empty and error messages used on every page. Owner: Haider
export function Loading({ text = 'Loading…' }) {
  return (
    <div className="flex items-center gap-3 text-slate-500 py-10 justify-center" role="status">
      <span className="w-5 h-5 border-2 border-slate-300 border-t-accent rounded-full animate-spin" />
      {text}
    </div>
  )
}

export function ErrorMessage({ message }) {
  if (!message) return null
  return <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 text-sm">{message}</p>
}

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`glass spot rounded-[28px] p-5 md:p-6 ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          {title && <h2 className="text-xs tracking-[0.18em] uppercase font-medium text-muted">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="flex flex-wrap justify-between items-end gap-3 mb-8">
      <div>
        <h1 className="text-4xl md:text-5xl font-light tracking-tight text-navy">{title}</h1>
        {subtitle && <p className="text-muted text-sm mt-2">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
