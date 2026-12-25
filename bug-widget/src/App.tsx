import BugWidget from './BugWidget'

export default function App() {
  return (
    <main>
      <h1>AI Bug Report Widget</h1>
      <p>
        Describe a problem in your own words. AI turns it into a clear bug report
        that you can open as a GitHub issue.
      </p>
      <p>Try it with the button in the bottom-right corner.</p>
      <BugWidget />
    </main>
  )
}
