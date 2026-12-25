import { useState } from 'react'

type Report = {
  title: string
  steps: string[]
  expected: string
  actual: string
  severity: 'low' | 'medium' | 'high'
}

// Change this to your own repository: "username/repo"
const REPO = 'veeren-aleshwar09/bug-widget'

export default function BugWidget() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generate() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: text }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setReport(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  function issueUrl(r: Report) {
    const body = [
      '## Steps to reproduce',
      ...r.steps.map((s, i) => `${i + 1}. ${s}`),
      `\n**Expected:** ${r.expected}`,
      `**Actual:** ${r.actual}`,
      `**Severity:** ${r.severity}`,
      `**Page:** ${location.href}`,
      `**Browser:** ${navigator.userAgent}`,
    ].join('\n')
    return `https://github.com/${REPO}/issues/new?${new URLSearchParams({ title: r.title, body })}`
  }

  return (
    <div className="widget">
      {open && (
        <div className="panel">
          <textarea
            aria-label="Describe the bug"
            rows={4}
            maxLength={2000}
            placeholder="What went wrong?"
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setReport(null)
            }}
          />
          <button onClick={generate} disabled={!text.trim() || loading}>
            {loading ? 'Writing report…' : 'Create report'}
          </button>
          {error && <p role="alert">{error}</p>}
          {report && (
            <div>
              <h3>{report.title}</h3>
              <span className={`tag ${report.severity}`}>{report.severity}</span>
              <ol>
                {report.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              <p><b>Expected:</b> {report.expected}</p>
              <p><b>Actual:</b> {report.actual}</p>
              <a href={issueUrl(report)} target="_blank" rel="noreferrer">
                Open as GitHub issue
              </a>
            </div>
          )}
        </div>
      )}
      <button onClick={() => setOpen(!open)}>🐞 Report bug</button>
    </div>
  )
}
