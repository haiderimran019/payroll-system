// Modal: a pop-up box. ConfirmDialog asks "are you sure?". Owner: Haider
// Keyboard: focus moves into the box, Tab stays inside it, Escape closes it,
// and focus goes back to the button that opened it.
// createPortal puts the box directly in <body>. Inside <main>, the page's slide-in animation
// would make "fixed" mean "middle of the whole page" instead of "middle of the screen".
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Button from './Button.jsx'

export default function Modal({ title, onClose, children }) {
  const box = useRef(null)

  useEffect(() => {
    const opener = document.activeElement
    box.current.focus()
    return () => opener.focus()
  }, [])

  function handleKey(event) {
    if (event.key === 'Escape') onClose()
    if (event.key !== 'Tab') return
    const items = box.current.querySelectorAll('button:not(:disabled), input, select')
    const first = items[0], last = items[items.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div
        ref={box}
        tabIndex={-1}
        onKeyDown={handleKey}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-surface rounded-[28px] w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-2xl outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="min-h-[44px] min-w-[44px] text-2xl text-slate-500">×</button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  )
}

export function ConfirmDialog({ title, message, confirmText, variant = 'primary', loading, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-slate-600 mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant={variant} loading={loading} onClick={onConfirm}>{confirmText}</Button>
      </div>
    </Modal>
  )
}
