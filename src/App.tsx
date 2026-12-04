import { type FormEvent, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useParams } from 'react-router-dom'
import { destinations, destinationBySlug } from './data/destinations-data'
import MediaPlayer from './components/MediaPlayer'
import './App.css'

interface LocalUser {
  name: string
  email: string
  cardLastFour: string
  cardExpiry: string
}

const localUserKey = 'travolx-demo-user'

function readLocalUser(): LocalUser | null {
  const saved = localStorage.getItem(localUserKey)
  if (!saved) return null
  try {
    const user: unknown = JSON.parse(saved)
    if (typeof user === 'object' && user !== null && 'name' in user && 'email' in user && 'cardLastFour' in user && 'cardExpiry' in user) {
      return user as LocalUser
    }
  } catch {
    localStorage.removeItem(localUserKey)
  }
  return null
}

interface AccountPageProps {
  onLogin: (user: LocalUser) => void
}

function AccountPage({ onLogin }: AccountPageProps) {
  const [isRegistering, setIsRegistering] = useState(true)
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const existing = readLocalUser()
    if (!isRegistering) {
      if (!existing || existing.email !== email) {
        setMessage('No local demo profile matches that email. Create one first.')
        return
      }
      onLogin(existing)
      return
    }

    const cardNumber = String(form.get('cardNumber') ?? '').replace(/\s/g, '')
    const expiry = String(form.get('expiry') ?? '')
    if (!/^\d{16}$/.test(cardNumber)) {
      setMessage('Enter a 16-digit demo card number. Do not use a real payment card.')
      return
    }
    const user: LocalUser = {
      name: String(form.get('name') ?? '').trim(),
      email,
      cardLastFour: cardNumber.slice(-4),
      cardExpiry: expiry,
    }
    localStorage.setItem(localUserKey, JSON.stringify(user))
    onLogin(user)
  }

  return (
    <section className="account-page" aria-labelledby="account-heading">
      <p className="eyebrow">Demo account</p>
      <h1 id="account-heading">{isRegistering ? 'Create your profile' : 'Welcome back'}</h1>
      <p className="detail-teaser">This local demo profile stays in this browser and is not a secure account.</p>
      <form className="account-form" onSubmit={handleSubmit}>
        {isRegistering && <label>Name<input name="name" autoComplete="name" required /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} required minLength={4} /></label>
        {isRegistering && <fieldset><legend>Demo payment card</legend><p>Use a fake 16-digit number. Number and security code are never saved.</p>
          <label>Card number<input name="cardNumber" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" required /></label>
          <label>Expiry<input name="expiry" placeholder="MM/YY" required /></label>
          <label>Security code<input name="securityCode" inputMode="numeric" autoComplete="off" minLength={3} maxLength={4} required /></label>
        </fieldset>}
        {message && <p className="form-message" role="alert">{message}</p>}
        <button className="primary-action" type="submit">{isRegistering ? 'Create demo profile' : 'Log in'}</button>
      </form>
      <button className="text-button" type="button" onClick={() => { setIsRegistering(!isRegistering); setMessage('') }}>
        {isRegistering ? 'Already registered? Log in' : 'New here? Create a profile'}
      </button>
    </section>
  )
}

interface SiteHeaderProps {
  cartCount: number
  isLoggedIn: boolean
}

function SiteHeader({ cartCount, isLoggedIn }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Travol-X home">
        <img src="/icons/icon.svg" alt="" width="40" height="40" />
        <span>Travol-X</span>
      </Link>
      <nav className="header-actions" aria-label="Main navigation">
        {isLoggedIn ? <Link className="cart-link" to="/cart">Cart <span>{cartCount}</span></Link> : <Link className="cart-link" to="/account">Register / Log in</Link>}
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
  isLoggedIn: boolean
}

function DestinationDetailPage({ onAddToCart, cartSlugs, isLoggedIn }: DestinationDetailPageProps) {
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
        {isLoggedIn ? (
          <button className="primary-action" type="button" onClick={() => onAddToCart(destination.slug)} disabled={isInCart}>
            {isInCart ? 'Added to cart' : 'Add VR experience to cart'}
          </button>
        ) : <Link className="primary-action account-cta" to="/account">Log in to add to cart</Link>}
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
  const [user, setUser] = useState<LocalUser | null>(() => readLocalUser())
  const addToCart = (slug: string) => setCartSlugs((current) => current.includes(slug) ? current : [...current, slug])
  const removeFromCart = (slug: string) => setCartSlugs((current) => current.filter((item) => item !== slug))

  return (
    <BrowserRouter>
      <main className="explore-page">
        <SiteHeader cartCount={cartSlugs.length} isLoggedIn={user !== null} />
        <Routes>
          <Route path="/" element={<ExplorePage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailPage onAddToCart={addToCart} cartSlugs={cartSlugs} isLoggedIn={user !== null} />} />
          <Route path="/cart" element={<CartPage cartSlugs={cartSlugs} onRemove={removeFromCart} />} />
          <Route path="/install" element={<InstallPage />} />
          <Route path="/account" element={<AccountPage onLogin={setUser} />} />
          <Route path="*" element={<DestinationDetailPage onAddToCart={addToCart} cartSlugs={cartSlugs} isLoggedIn={user !== null} />} />
        </Routes>
        <footer className="site-footer"><span>Explore Rwanda before you travel.</span><Link to="/install">Add to your home screen</Link></footer>
      </main>
    </BrowserRouter>
  )
}

export default App
