// Loading, empty and error messages used on every page. Owner: Haider
export function Loading({ text = 'Loading…' }) {
  return (
    <div className="flex items-center gap-3 text-slate-500 py-10 justify-center" role="status">
      <span className="w-5 h-5 border-2 border-slate-300 border-t-brand rounded-full animate-spin" />
      {text}
    </div>
  )
}

export function ErrorMessage({ message }) {
  if (!message) return null
  return <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{message}</p>
}

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`bg-white border border-line rounded-xl p-5 ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          {title && <h2 className="font-semibold text-slate-900">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="flex flex-wrap justify-between items-end gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-slate-500 text-sm mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
