// Cursor: a soft ring that follows the mouse and grows over buttons and links.
// Only on computers with a mouse; phones and "reduce motion" users don't get it. Owner: Haider
import { useEffect, useRef } from 'react'

export default function Cursor() {
  const ring = useRef(null)

  useEffect(() => {
    const hasMouse = window.matchMedia('(pointer: fine)').matches
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!hasMouse || calm) return

    let mouseX = -100, mouseY = -100   // where the mouse is
    let ringX = -100, ringY = -100     // where the ring is (it follows a bit behind)
    let frame = 0

    function onMove(event) {
      mouseX = event.clientX
      mouseY = event.clientY
      // Grow the ring over anything you can click
      const clickable = event.target.closest('button, a, select, label, [data-hover]')
      ring.current.classList.toggle('big', Boolean(clickable))
    }

    // Each frame, move the ring 20% of the way to the mouse: this makes the smooth "follow"
    function animate() {
      ringX += (mouseX - ringX) * 0.2
      ringY += (mouseY - ringY) * 0.2
      ring.current.style.transform = `translate(${ringX}px, ${ringY}px)`
      frame = requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', onMove)
    frame = requestAnimationFrame(animate)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={ring} className="cursor-ring" aria-hidden="true" />
}
