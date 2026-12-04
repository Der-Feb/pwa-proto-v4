import { destinations } from './data/destinations-data'
import './App.css'

function App() {
  return (
    <main className="explore-page">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Travol-X home">
          <img src="/icons/icon.svg" alt="" width="40" height="40" />
          <span>Travol-X</span>
        </a>
        <a className="install-link" href="/install">Install</a>
      </header>

      <section className="welcome" aria-labelledby="welcome-heading">
        <p className="eyebrow">A preview of Rwanda</p>
        <h1 id="welcome-heading">Discover Rwanda, wherever you are.</h1>
        <p>Explore the places that make Rwanda unforgettable, before your next journey.</p>
      </section>

      <section className="destination-section" aria-labelledby="destinations-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Choose a destination</p>
            <h2 id="destinations-heading">Explore Rwanda</h2>
          </div>
          <span className="destination-count">03 places</span>
        </div>
        <div className="destination-grid">
          {destinations.map((destination, index) => (
            <article className={`destination-card destination-card-${destination.slug}`} key={destination.slug}>
              <div className="card-art" aria-hidden="true">
                <span className="card-number">0{index + 1}</span>
                <span className="landscape-shape" />
              </div>
              <div className="card-copy">
                <p className="availability"><span className="availability-dot" />{destination.availability}</p>
                <h3>{destination.name}</h3>
                <p className="teaser">{destination.teaser}</p>
                <span className="card-action" aria-label={`${destination.name} details coming soon`}>
                  Discover <span aria-hidden="true">↗</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <span>Explore Rwanda before you travel.</span>
        <a href="/install">Add to your home screen</a>
      </footer>
    </main>
  )
}

export default App
