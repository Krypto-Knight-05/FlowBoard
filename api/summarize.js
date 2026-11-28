// Vercel Serverless Function — Gemini AI Proxy
// POST /api/summarize
// Body: { board: BoardSnapshot }
// Returns: AI Summary JSON

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return res.status(500).json({ message: 'GEMINI_API_KEY is not configured on the server.' })
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).json({ message: 'Invalid JSON request body.' })
    }
  }

  const { board } = body || {}
  if (!board || !board.title || !Array.isArray(board.lists)) {
    return res.status(400).json({ message: 'Invalid board snapshot.' })
  }

  if (board.lists.length === 0) {
    return res.status(400).json({ message: 'Board has no lists to summarize.' })
  }

  const totalCards = board.lists.reduce((sum, l) => sum + l.cards.length, 0)
  if (totalCards === 0) {
    return res.status(400).json({ message: 'Board has no cards to summarize.' })
  }

  const prompt = buildPrompt(board)

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 35000)

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                healthStatus: {
                  type: 'STRING',
                  enum: ['On Track', 'At Risk', 'Blocked'],
                },
                executiveSummary: { type: 'STRING' },
                bottlenecks: { type: 'ARRAY', items: { type: 'STRING' } },
                nextSteps: { type: 'ARRAY', items: { type: 'STRING' } },
                flaggedCards: { type: 'ARRAY', items: { type: 'STRING' } },
              },
              required: ['healthStatus', 'executiveSummary', 'bottlenecks', 'nextSteps', 'flaggedCards'],
            },
          },
        }),
      }
    )

    if (!geminiRes.ok) {
      const errText = await geminiRes.text()
      console.error('[Summarize] Gemini API error:', errText)
      let detail = 'AI service returned an error. Please try again.'
      try {
        const errJson = JSON.parse(errText)
        if (errJson?.error?.message) detail = errJson.error.message
      } catch {}
      return res.status(502).json({ message: detail })
    }

    const geminiData = await geminiRes.json()
    const raw = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!raw) {
      return res.status(502).json({ message: 'AI service returned an empty response.' })
    }

    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    const parsed = JSON.parse(cleaned)
    return res.status(200).json(parsed)
  } catch (err) {
    console.error('[Summarize] Error:', err)
    const msg =
      err?.name === 'AbortError'
        ? 'AI request timed out. Please try again.'
        : (err?.message || 'Internal server error. Please try again.').replaceAll(apiKey, '[REDACTED]')
    return res.status(500).json({ message: msg })
  } finally {
    clearTimeout(timeoutId)
  }
}

function buildPrompt(board) {
  const today = new Date().toISOString().split('T')[0]
  const boardText = board.lists
    .map((list) => {
      const cards = list.cards
        .map((c) => {
          const parts = [`- ${c.title}`]
          if (c.priority) parts.push(`[${c.priority} priority]`)
          if (c.dueDate) {
            const overdue = c.dueDate < today
            parts.push(`[due: ${c.dueDate}${overdue ? ' OVERDUE' : ''}]`)
          }
          if (Array.isArray(c.labels) && c.labels.length) parts.push(`[labels: ${c.labels.join(', ')}]`)
          if (c.description) parts.push(`\n  Description: ${c.description.slice(0, 120)}`)
          return parts.join(' ')
        })
        .join('\n')
      return `### ${list.title} (${list.cards.length} cards)\n${cards || '(empty)'}`
    })
    .join('\n\n')

  return `You are a senior engineering manager reviewing a project board snapshot for a quick standup. Today's date is ${today}.

Board: "${board.title}"

${boardText}

Analyze this board and return a JSON summary following the schema exactly. Be specific — reference actual list names and card titles. Keep the executiveSummary to 2-3 sentences max. Provide 2-4 bottlenecks, 3 nextSteps ranked by urgency, and flag any cards that are overdue or high-priority and stalled.`
}
