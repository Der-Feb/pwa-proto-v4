import './App.css'

function App() {
  return (
    <main className="install-page">
      <img className="app-icon" src="/icons/icon.svg" alt="" width="72" height="72" />
      <p className="eyebrow">Travol-X</p>
      <h1>Take the experience with you.</h1>
      <p className="intro">Open Travol-X from your home screen for a focused way to explore Rwanda.</p>

      <section aria-labelledby="android-heading">
        <h2 id="android-heading">Android</h2>
        <ol>
          <li>Open this site in Chrome over its secure HTTPS link.</li>
          <li>Tap Chrome’s menu, then choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
          <li>Open Travol-X from the new home-screen icon.</li>
        </ol>
      </section>

      <section aria-labelledby="iphone-heading">
        <h2 id="iphone-heading">iPhone or iPad</h2>
        <ol>
          <li>Open this site in Safari.</li>
          <li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li>
          <li>Tap <strong>Add</strong> to save the Travol-X icon.</li>
        </ol>
      </section>

      <p className="note">Installation is optional. You can use Travol-X directly in your browser.</p>
    </main>
  )
}

export default App
