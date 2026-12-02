// Button: a real <button>, at least 44px tall. Owner: Haider
// variant: "primary" (dark), "accent" (yellow), "secondary" (white), "danger" (red), "success" (green)
const styles = {
  primary: 'bg-navy text-white hover:bg-black',
  accent: 'bg-accent text-navy hover:bg-[#F5C824]',
  secondary: 'bg-white/80 text-slate-800 border border-line hover:bg-white',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  success: 'bg-green-600 text-white hover:bg-green-700',
}

export default function Button({ variant = 'primary', loading = false, children, className = '', ...props }) {
  return (
    <button
      className={`min-h-[44px] px-5 rounded-full text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? 'Please wait…' : children}
    </button>
  )
}
