// Avatar: a round badge with someone's initials, in a colour picked from their name. Owner: Haider
const COLORS = ['#FFD54A', '#C8E6A0', '#BFD7FF', '#F8C4D8', '#D7C8FF', '#FFC9A3', '#A8E0D8']

export default function Avatar({ name = '?', size = 36 }) {
  const parts = name.trim().split(' ')
  const initials = (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
  // Add up the letter codes so the same name always gets the same colour
  let total = 0
  for (let i = 0; i < name.length; i++) total += name.charCodeAt(i)
  return (
    <span aria-hidden="true" style={{ width: size, height: size, background: COLORS[total % COLORS.length], fontSize: size * 0.38 }}
      className="rounded-full inline-flex items-center justify-center font-medium text-[#1F1F1F] shrink-0">
      {initials}
    </span>
  )
}
