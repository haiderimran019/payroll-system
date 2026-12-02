// =============================================================
// api/assistant.js: a tiny server function (runs on Vercel, not in the browser)
// Owner: Haider
// The page sends { question, context } -> this function asks Google Gemini
// -> sends back { answer }. The Gemini key is read from the GEMINI_API_KEY
// environment variable on the server, so it is never visible in the website.
// Note: this is an EXTRA feature of the web app. All payroll numbers are
// calculated by the C++ code; Gemini only explains them in plain words.
// =============================================================

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

// Rules Gemini must follow when it answers
const INSTRUCTIONS = `You help employees and HR staff understand a payroll app's numbers.
Answer in plain, simple English in at most 5 short sentences. Do not use markdown, bullet symbols or headings.
Only use the numbers given in the DATA section; never invent numbers. Money is in Pakistani rupees (PKR).
If the question is not about this payroll data or these rules, politely say you can only help with payroll questions.
The app's (simplified, not official) payroll rules are:
- 26 working days, 8 hours a day. Hourly rate = basic / 208.
- House rent = 45% of basic. Medical = 10% of basic. Conveyance = PKR 5,000 fixed.
- Overtime pay = hourly rate x 1.5 x overtime hours. Bonus is added if given.
- Gross = basic + house rent + medical + conveyance + overtime + bonus.
- Absent deduction = (basic / 26) x absent days. Approved leave is paid.
- Provident fund = 5% of basic.
- Monthly tax on gross: up to 50,000 = 0; 50,001-100,000 = 2.5% of the amount above 50,000;
  100,001-200,000 = 1,250 + 12.5% above 100,000; above 200,000 = 13,750 + 22.5% above 200,000.
- Net pay = gross - (absent deduction + provident fund + tax).
- Anomaly flags: overtime above 60 hours, net pay more than 30% higher than last month,
  two employees with the same phone, zero or negative pay, days not adding up to 26.`

// Main function: Vercel calls this for every request to /api/assistant
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Use POST' })
    return
  }
  const key = process.env.GEMINI_API_KEY
  if (!key) {
    res.status(500).json({ error: 'The assistant is not set up yet (missing GEMINI_API_KEY).' })
    return
  }

  // Read and check the question and the data sent by the page
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
  const question = String(body.question || '').trim()
  const context = JSON.stringify(body.context || {})
  if (!question) {
    res.status(400).json({ error: 'Please type a question.' })
    return
  }
  if (question.length > 300 || context.length > 6000) {
    res.status(400).json({ error: 'That question is too long.' })
    return
  }

  // Ask Gemini
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
        contents: [{ role: 'user', parts: [{ text: `DATA:\n${context}\n\nQUESTION:\n${question}` }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 400 },
      }),
    })
    const data = await response.json()
    if (!response.ok) {
      res.status(502).json({ error: 'The assistant could not answer right now. Please try again.' })
      console.error('Gemini error', response.status, data.error && data.error.message)
      return
    }
    // Join the text parts of Gemini's first answer
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || []
    const answer = parts.map((p) => p.text || '').join('').trim()
    res.status(200).json({ answer: answer || 'Sorry, I could not find an answer to that.' })
  } catch (err) {
    console.error('Assistant failed', err)
    res.status(502).json({ error: 'The assistant could not answer right now. Please try again.' })
  }
}
