// Assistant: a small "ask a question" box powered by Gemini (extra feature). Owner: Haider
// context = the numbers on the page (sent with the question)
// suggestions = ready-made questions shown as chips
import { useState } from 'react'
import { askAssistant } from '../api.js'
import Button from './Button.jsx'
import { Card } from './Status.jsx'

export default function Assistant({ title, context, suggestions = [] }) {
  const [question, setQuestion] = useState('')
  const [chat, setChat] = useState([])        // list of { question, answer }
  const [error, setError] = useState('')
  const [asking, setAsking] = useState(false)

  // Sends a question (typed, or from a chip) and adds the answer to the chat
  async function ask(text) {
    const q = text.trim()
    if (!q || asking) return
    setAsking(true)
    setError('')
    setQuestion('')
    try {
      const answer = await askAssistant(q, context)
      setChat([...chat, { question: q, answer }])
    } catch (err) {
      setError(err.message)
      setQuestion(q)   // give the question back so it can be sent again
    }
    setAsking(false)
  }

  return (
    <Card title={title} className="no-print">
      {chat.length === 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {suggestions.map((s) => (
            <button key={s} onClick={() => ask(s)} disabled={asking}
              className="min-h-[40px] px-4 rounded-full text-sm bg-card border border-line hover:bg-accent hover:text-[#1F1F1F] hover:border-accent transition disabled:opacity-50">
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-3 mb-4" aria-live="polite">
        {chat.map((c, i) => (
          <div key={i} className="fade-up space-y-2">
            <p className="ml-auto w-fit max-w-[85%] bg-navy text-on-navy rounded-2xl rounded-br-md px-4 py-2 text-sm">{c.question}</p>
            <p className="w-fit max-w-[90%] bg-card border border-line rounded-2xl rounded-bl-md px-4 py-3 text-sm leading-relaxed whitespace-pre-line">{c.answer}</p>
          </div>
        ))}
        {asking && <p className="text-sm text-muted">Working it out…</p>}
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); ask(question) }} className="flex gap-2">
        <label htmlFor={'ask-' + title} className="sr-only">Your question</label>
        <input id={'ask-' + title} value={question} maxLength={300} onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type a question…"
          className="flex-1 min-h-[44px] px-4 rounded-full border border-line bg-card/90 text-sm" />
        <Button type="submit" loading={asking} disabled={!question.trim()}>Ask</Button>
      </form>
      <p className="text-xs text-muted mt-3">Answers come from Google Gemini and can be wrong. The numbers above are calculated by our C++ code.</p>
    </Card>
  )
}
