// CountUp: shows a number counting up from 0 when the page opens. Owner: Haider
import { useEffect, useState } from 'react'

export default function CountUp({ value, format = (n) => Math.round(n).toLocaleString('en-US'), duration = 900 }) {
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value)
      return
    }
    let frame = 0
    const start = performance.now()
    // Every frame: work out how far through the animation we are (0 to 1) and show that share of the value
    function step(now) {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)   // fast at first, slow at the end
      setShown(value * eased)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return <>{format(shown)}</>
}
