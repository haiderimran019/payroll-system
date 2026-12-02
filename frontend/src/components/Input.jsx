// Input and Select: every field has a <label> and an error line under it. Owner: Haider
export default function Input({ label, error, id, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        id={id}
        className={`w-full min-h-[44px] px-4 rounded-2xl border bg-white/90 text-sm ${error ? 'border-red-500' : 'border-line'}`}
        {...props}
      />
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  )
}

export function Select({ label, id, options, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <select id={id} className="w-full min-h-[44px] px-4 rounded-2xl border border-line bg-white/90 text-sm" {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}
