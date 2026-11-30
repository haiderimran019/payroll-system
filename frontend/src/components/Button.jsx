// Button: a real <button>, at least 44px tall. Owner: Haider
// variant: "primary" (blue), "secondary" (white), "danger" (red), "success" (green)
const styles = {
  primary: 'bg-brand text-white hover:bg-blue-800',
  secondary: 'bg-white text-slate-700 border border-line hover:bg-slate-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  success: 'bg-green-600 text-white hover:bg-green-700',
}

export default function Button({ variant = 'primary', loading = false, children, className = '', ...props }) {
  return (
    <button
      className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? 'Please wait…' : children}
    </button>
  )
}
