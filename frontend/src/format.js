// Small helpers for showing money and months nicely. Owner: Haider

// 121442.5 -> "PKR 121,443"
export function formatMoney(amount) {
  return 'PKR ' + Math.round(Number(amount) || 0).toLocaleString('en-US')
}

// 121442.5 -> "PKR 121,442.50" (used on the payslip)
export function formatMoneyExact(amount) {
  return 'PKR ' + (Number(amount) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// "2026-11" -> "November 2026"
export function formatMonth(month) {
  if (!month) return ''
  const [year, m] = month.split('-')
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December']
  return names[Number(m) - 1] + ' ' + year
}

// "2026-11" -> "Nov"
export function shortMonth(month) {
  return formatMonth(month).slice(0, 3)
}
