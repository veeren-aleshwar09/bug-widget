// Runs on Vercel's server, so the API key never reaches the browser.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' })

  const description = String(req.body?.description ?? '').trim()
  if (!description || description.length > 2000)
    return res.status(400).json({ error: 'Write 1 to 2000 characters.' })

  const prompt = `Turn this user complaint into a bug report. Do not invent facts.
Reply as JSON: {"title": string, "steps": string[], "expected": string, "actual": string, "severity": "low"|"medium"|"high"}.
If something is unknown, write "Not provided".
Complaint: ${JSON.stringify(description)}`

  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest'
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      },
    )
    const data = await r.json()
    if (!r.ok) throw new Error(data.error?.message)
    res.status(200).json(JSON.parse(data.candidates[0].content.parts[0].text))
  } catch (e) {
    console.error(e)
    res.status(502).json({ error: 'AI request failed. Try again.' })
  }
}
