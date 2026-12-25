// Runs on Netlify's server, so the API key never reaches the browser.
const fail = (error, status) => Response.json({ error }, { status })

export default async (req) => {
  if (req.method !== 'POST') return fail('Use POST', 405)

  const body = await req.json().catch(() => ({}))
  const description = String(body.description ?? '').trim()
  if (!description || description.length > 2000)
    return fail('Write 1 to 2000 characters.', 400)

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
    return Response.json(JSON.parse(data.candidates[0].content.parts[0].text))
  } catch (e) {
    console.error(e)
    return fail('AI request failed. Try again.', 502)
  }
}

export const config = { path: '/api/report' }
