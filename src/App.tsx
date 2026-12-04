import { useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useParams } from 'react-router-dom'
import { destinations, destinationBySlug } from './data/destinations-data'
import MediaPlayer from './components/MediaPlayer'
import './App.css'

interface SiteHeaderProps {
  cartCount: number
}

function SiteHeader({ cartCount }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Travol-X home">
        <img src="/icons/icon.svg" alt="" width="40" height="40" />
        <span>Travol-X</span>
      </Link>
      <nav className="header-actions" aria-label="Main navigation">
        <Link className="cart-link" to="/cart">Cart <span>{cartCount}</span></Link>
        <Link className="install-link" to="/install">Install</Link>
      </nav>
    </header>
  )
}

function DestinationArt({ slug, coverUrl, number }: { slug: string; coverUrl: string; number?: string }) {
  return (
    <div className={`card-art destination-card-${slug}`}>
      <img src={coverUrl} alt="" loading="lazy" />
      {number && <span className="card-number">{number}</span>}
    </div>
  )
}

function ExplorePage() {
  return (
    <>
      <section className="welcome" aria-labelledby="welcome-heading">
        <p className="eyebrow">A preview of Rwanda</p>
        <h1 id="welcome-heading">Discover Rwanda, wherever you are.</h1>
        <p>Explore the places that make Rwanda unforgettable, before your next journey.</p>
      </section>
      <section className="destination-section" aria-labelledby="destinations-heading">
        <div className="section-heading">
          <div><p className="eyebrow">Choose a destination</p><h2 id="destinations-heading">Explore Rwanda</h2></div>
          <span className="destination-count">03 places</span>
        </div>
        <div className="destination-grid">
          {destinations.map((destination, index) => (
            <article className="destination-card" key={destination.slug}>
              <DestinationArt slug={destination.slug} coverUrl={destination.coverUrl} number={`0${index + 1}`} />
              <div className="card-copy">
                <p className="availability"><span className="availability-dot" />{destination.availability}</p>
                <h3>{destination.name}</h3>
                <p className="teaser">{destination.teaser}</p>
                <Link className="card-action" to={`/destinations/${destination.slug}`}>
                  Discover <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

interface DestinationDetailPageProps {
  onAddToCart: (slug: string) => void
  cartSlugs: string[]
}

function DestinationDetailPage({ onAddToCart, cartSlugs }: DestinationDetailPageProps) {
  const { slug } = useParams()
  const destination = destinationBySlug(slug)
  const isInCart = destination ? cartSlugs.includes(destination.slug) : false

  if (!destination) {
    return <section className="detail-panel"><p className="eyebrow">Destination unavailable</p><h1>We couldn’t find that place.</h1><Link className="card-action" to="/">Back to Explore</Link></section>
  }

  return (
    <section className="detail-page" aria-labelledby="detail-heading">
      <Link className="back-link" to="/">← Back to Explore</Link>
      <DestinationArt slug={destination.slug} coverUrl={destination.coverUrl} />
      <div className="detail-copy">
        <p className="eyebrow">Rwanda · Destination preview</p>
        <h1 id="detail-heading">{destination.name}</h1>
        <p className="detail-teaser">{destination.teaser}</p>
        <MediaPlayer src={destination.previewVideoUrl} title={`${destination.name} video preview`} />
        <div className="media-empty" role="status">
          <span className="availability-dot" />
          <div><strong>VR media is not available yet</strong><p>This preview is a flat video. It will not open in 360° or VR mode.</p></div>
        </div>
        <button className="primary-action" type="button" onClick={() => onAddToCart(destination.slug)} disabled={isInCart}>
          {isInCart ? 'Added to cart' : 'Add VR experience to cart'}
        </button>
      </div>
    </section>
  )
}

interface CartPageProps {
  cartSlugs: string[]
  onRemove: (slug: string) => void
}

function CartPage({ cartSlugs, onRemove }: CartPageProps) {
  const cartDestinations = destinations.filter((destination) => cartSlugs.includes(destination.slug))
  return (
    <section className="cart-page" aria-labelledby="cart-heading">
      <p className="eyebrow">Your selection</p>
      <h1 id="cart-heading">VR experience cart</h1>
      {cartDestinations.length === 0 ? (
        <div className="media-empty"><div><strong>Your cart is empty</strong><p>Choose a destination to add its VR experience.</p><Link className="card-action" to="/">Explore destinations</Link></div></div>
      ) : (
        <ul className="cart-items">
          {cartDestinations.map((destination) => (
            <li key={destination.slug}>
              <div><strong>{destination.name}</strong><p>{destination.teaser}</p></div>
              <button className="text-button" type="button" onClick={() => onRemove(destination.slug)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <p className="demo-notice">Checkout will be a simulation. No real payment will be taken.</p>
    </section>
  )
}

function InstallPage() {
  return (
    <section className="install-guide">
      <p className="eyebrow">Optional install</p><h1>Take the experience with you.</h1>
      <p className="detail-teaser">You can use Travol-X directly in your browser.</p>
      <h2>Android</h2><p>Open this site in Chrome, open the browser menu, then choose Install app or Add to Home screen.</p>
      <h2>iPhone or iPad</h2><p>Open this site in Safari, tap Share, then choose Add to Home Screen.</p>
    </section>
  )
}

function App() {
  const [cartSlugs, setCartSlugs] = useState<string[]>([])
  const addToCart = (slug: string) => setCartSlugs((current) => current.includes(slug) ? current : [...current, slug])
  const removeFromCart = (slug: string) => setCartSlugs((current) => current.filter((item) => item !== slug))

  return (
    <BrowserRouter>
      <main className="explore-page">
        <SiteHeader cartCount={cartSlugs.length} />
        <Routes>
          <Route path="/" element={<ExplorePage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailPage onAddToCart={addToCart} cartSlugs={cartSlugs} />} />
          <Route path="/cart" element={<CartPage cartSlugs={cartSlugs} onRemove={removeFromCart} />} />
          <Route path="/install" element={<InstallPage />} />
          <Route path="*" element={<DestinationDetailPage onAddToCart={addToCart} cartSlugs={cartSlugs} />} />
        </Routes>
        <footer className="site-footer"><span>Explore Rwanda before you travel.</span><Link to="/install">Add to your home screen</Link></footer>
      </main>
    </BrowserRouter>
  )
}

export default App
