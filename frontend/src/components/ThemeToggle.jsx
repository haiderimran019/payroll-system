// ThemeToggle: round sun/moon button that switches light and dark mode. Owner: Haider
import Icon from './Icon.jsx'

export default function ThemeToggle({ dark, onToggle }) {
  return (
    <button onClick={onToggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'} aria-pressed={dark}
      className="glass w-11 h-11 rounded-full flex items-center justify-center hover:bg-card">
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  )
}
