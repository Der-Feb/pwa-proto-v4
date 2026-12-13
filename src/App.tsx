import { type FormEvent, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CreditCard, Download, Eye, Moon, Plus, ShoppingCart, Sun, Trash2, UserRound, X } from 'lucide-react'
import { destinations, destinationBySlug } from './data/destinations-data'
import MediaPlayer from './components/MediaPlayer'
import { generateBrandedQr } from './services/generate-branded-qr-service'
import './App.css'

interface LocalUser {
  id: string
  name: string
  email: string
  cardLastFour: string
  cardExpiry: string
}

interface DeferredInstallPrompt extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const localUserKey = 'travolx-user'
const localCartKey = 'travolx-cart'
const localPurchasesKey = 'travolx-purchases'

function readPurchases(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(localPurchasesKey) ?? '{}')
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return []
    const purchases = (value as Record<string, unknown>)[readLocalUser()?.id ?? '']
    return Array.isArray(purchases) && purchases.every((id) => typeof id === 'string') ? purchases : []
  } catch {
    return []
  }
}

function savePurchases(userId: string, destinationIds: string[]) {
  let saved: Record<string, string[]> = {}
  try {
    const value: unknown = JSON.parse(localStorage.getItem(localPurchasesKey) ?? '{}')
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      saved = Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].every((id) => typeof id === 'string')))
    }
  } catch {
    saved = {}
  }
  saved[userId] = [...new Set([...(saved[userId] ?? []), ...destinationIds])]
  localStorage.setItem(localPurchasesKey, JSON.stringify(saved))
}

function readCart(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(localCartKey) ?? '[]')
    return Array.isArray(value) && value.every((slug) => typeof slug === 'string') ? value : []
  } catch {
    return []
  }
}

function readLocalUser(): LocalUser | null {
  const saved = localStorage.getItem(localUserKey)
  if (!saved) return null
  try {
    const user: unknown = JSON.parse(saved)
    if (typeof user === 'object' && user !== null && 'id' in user && 'name' in user && 'email' in user && 'cardLastFour' in user && 'cardExpiry' in user) {
      return user as LocalUser
    }
  } catch {
    localStorage.removeItem(localUserKey)
  }
  return null
}

interface AccountPageProps {
  onLogin: (user: LocalUser) => void
  initialMode: 'register' | 'login'
}

function AccountPage({ onLogin, initialMode }: AccountPageProps) {
  const navigate = useNavigate()
  const [isRegistering, setIsRegistering] = useState(initialMode === 'register')
  const [message, setMessage] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const existing = readLocalUser()
    if (!isRegistering) {
      if (!existing || existing.email !== email) {
        setMessage('No account matches that email. Please register first.')
        return
      }
      setIsSubmitting(true)
      window.setTimeout(() => {
        onLogin(existing)
        navigate('/')
      }, 500)
      return
    }

    const cardNumber = String(form.get('cardNumber') ?? '').replace(/\s/g, '')
    const expiry = String(form.get('expiry') ?? '')
    if (!/^\d{16}$/.test(cardNumber)) {
      setMessage('Enter a valid 16-digit card number.')
      return
    }
    const user: LocalUser = {
      id: typeof globalThis.crypto?.randomUUID === 'function'
        ? globalThis.crypto.randomUUID()
        : `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
      name: String(form.get('name') ?? '').trim(),
      email,
      cardLastFour: cardNumber.slice(-4),
      cardExpiry: expiry,
    }
    localStorage.setItem(localUserKey, JSON.stringify(user))
    setIsSubmitting(true)
    window.setTimeout(() => {
      onLogin(user)
      navigate('/')
    }, 500)
  }

  return (
    <section className="account-page" aria-labelledby="account-heading">
      <h1 id="account-heading">{isRegistering ? 'Register' : 'Log in'}</h1>
      <p className="detail-teaser">Create an account to add experiences to your cart.</p>
      <form className="account-form" onSubmit={handleSubmit}>
        {isRegistering && <label>Name<input name="name" autoComplete="name" required /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} required minLength={4} /></label>
        {isRegistering && <fieldset><legend>Payment card</legend><p>Card details are used for checkout.</p>
          <label>Card number<input name="cardNumber" type="text" inputMode="numeric" autoComplete="off" maxLength={19} value={cardNumber} onChange={(event) => setCardNumber(event.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '))} placeholder="4242 4242 4242 4242" required /></label>
          <label>Expiry<input name="expiry" placeholder="MM/YY" required /></label>
          <label>Security code<input name="securityCode" inputMode="numeric" autoComplete="off" minLength={3} maxLength={4} required /></label>
        </fieldset>}
        {message && <p className="form-message" role="alert">{message}</p>}
        <button className="primary-action" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : isRegistering ? 'Register' : 'Log in'}</button>
      </form>
      <button className="account-switch" type="button" onClick={() => { setIsRegistering(!isRegistering); setMessage('') }}>
        {isRegistering ? 'Already registered? Log in' : 'New here? Register'}
      </button>
    </section>
  )
}

interface SiteHeaderProps {
  cartCount: number
  isLoggedIn: boolean
}

function SiteHeader({ cartCount, isLoggedIn }: SiteHeaderProps) {
  const location = useLocation()
  const showInstall = location.pathname === '/' || location.pathname.startsWith('/destinations/')
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Travol-X home">
        <img src="/icons/icon.svg" alt="" width="40" height="40" />
        <span>Travol-X</span>
      </Link>
      <nav className="header-actions" aria-label="Main navigation">
        {isLoggedIn ? <><Link className="cart-link" to="/cart" aria-label={`Cart, ${cartCount} items`}><ShoppingCart aria-hidden="true" size={20} /><span>{cartCount}</span></Link><Link className="profile-link" to="/profile" aria-label="Profile"><UserRound aria-hidden="true" size={20} /></Link></> : <Link className="cart-link" to="/register" aria-label="Register"><UserRound aria-hidden="true" size={20} /></Link>}
        {showInstall && <Link className="install-link" to="/install" aria-label="Install Travol-X" title="Install"><Download aria-hidden="true" size={19} /></Link>}
      </nav>
    </header>
  )
}

function DestinationArt({ slug, coverUrl, number }: { slug: string; coverUrl: string; number?: string }) {
  const [imageState, setImageState] = useState<'loading' | 'loaded' | 'error'>('loading')
  return (
    <div className={`card-art destination-card-${slug} cover-${imageState}`}>
      {imageState !== 'error' && <img src={coverUrl} alt="" loading="lazy" decoding="async" onLoad={() => setImageState('loaded')} onError={() => setImageState('error')} />}
      {imageState === 'loading' && <span className="cover-skeleton" aria-hidden="true" />}
      {imageState === 'error' && <span className="cover-error" role="status">Image unavailable</span>}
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
        <div className="home-destination-preview" aria-hidden="true">{destinations.map((destination, index) => <div key={destination.slug} className={`home-preview-card home-preview-card-${index + 1}`}><img src={destination.coverUrl} alt="" loading="lazy" decoding="async" /></div>)}</div>
        <Link className="primary-action home-destinations-link" to="/destinations">Browse destinations <span aria-hidden="true">↗</span></Link>
      </section>
    </>
  )
}

function DestinationsPage() {
  const [query, setQuery] = useState('')
  const filtered = destinations.filter((destination) => `${destination.name} ${destination.teaser}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="destinations-page" aria-labelledby="destinations-heading">
    <p className="eyebrow">Choose a destination</p><h1 id="destinations-heading">Explore Rwanda</h1>
    <label className="destination-search">Search destinations<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try Volcanoes or rainforest" /></label>
    {filtered.length ? <div className="destination-grid">{filtered.map((destination, index) => <article className="destination-card" key={destination.slug}>
      <DestinationArt slug={destination.slug} coverUrl={destination.coverUrl} number={`0${index + 1}`} />
      <div className="card-copy"><p className="availability"><span className="availability-dot" />{destination.availability}</p><h2>{destination.name}</h2><p className="teaser">{destination.teaser}</p><Link className="card-action" to={`/destinations/${destination.slug}`}>Discover <span aria-hidden="true">↗</span></Link></div>
    </article>)}</div> : <p role="status">No destinations match “{query}”.</p>}
  </section>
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
  const [activeTab, setActiveTab] = useState<'details' | 'access'>('details')
  const [accessQr, setAccessQr] = useState('')
  const hasAccess = destination ? readPurchases().includes(destination.id) : false

  useEffect(() => {
    if (!destination || !hasAccess) {
      setAccessQr('')
      return
    }
    const url = `${window.location.origin}/vr/${destination.slug}`
    void generateBrandedQr(url).then(setAccessQr).catch(() => setAccessQr(''))
  }, [destination, hasAccess])

  if (!destination) {
    return <section className="detail-panel"><p className="eyebrow">Destination unavailable</p><h1>We couldn’t find that place.</h1><Link className="card-action" to="/destinations">Back to Explore</Link></section>
  }

  return (
    <section className="detail-page" aria-labelledby="detail-heading">
      <div className="detail-toolbar">
        <Link className="back-link" to="/destinations">← Back to Explore</Link>
        {isLoggedIn && (isInCart ? (
          <Link className="detail-cart-link" to="/cart" aria-label="Open cart" title="Open cart"><ShoppingCart aria-hidden="true" size={22} /></Link>
        ) : (
          <button className="detail-cart-link" type="button" onClick={() => onAddToCart(destination.slug)} aria-label={`Add ${destination.name} to cart`} title="Add to cart"><Plus aria-hidden="true" size={22} /></button>
        ))}
      </div>
      <DestinationArt slug={destination.slug} coverUrl={destination.coverUrl} />
      <div className="destination-tabs" role="tablist" aria-label={`${destination.name} information`}>
        <button type="button" role="tab" aria-selected={activeTab === 'details'} onClick={() => setActiveTab('details')}>Details</button>
        {hasAccess && <button type="button" role="tab" aria-selected={activeTab === 'access'} onClick={() => setActiveTab('access')}>My access</button>}
      </div>
      {activeTab === 'access' && hasAccess ? <section className="saved-access" role="tabpanel">
        <p className="eyebrow">Purchased experience</p>
        <h2>{destination.name} in VR</h2>
        {accessQr ? <img className="branded-qr-image" src={accessQr} alt={`Branded QR code to open ${destination.name} in VR`} /> : <p role="status">Preparing access QR…</p>}
        <a href={`/vr/${destination.slug}`}>Open VR experience</a>
      </section> : <div role="tabpanel">
      <div className="detail-copy">
        <p className="eyebrow">Rwanda · Destination preview</p>
        <h1 id="detail-heading">{destination.name}</h1>
        <p className="detail-teaser">{destination.teaser}</p>
        <MediaPlayer
          src={destination.previewVideoUrl}
          title={`${destination.name} video preview`}
          poster={destination.coverUrl}
          previewSeconds={5}
          paywallHref={hasAccess ? `/vr/${destination.slug}` : isLoggedIn ? '/cart' : '/account'}
          paywallLabel={hasAccess ? 'Open full experience' : isLoggedIn ? 'Go to cart and pay' : 'Log in to continue'}
          completionMessage={hasAccess ? 'Your purchased experience is ready.' : isLoggedIn ? 'Go to your cart to pay and unlock the full experience.' : 'Log in to add this experience to your cart and continue.'}
          onPaywallNavigate={!hasAccess && isLoggedIn ? () => onAddToCart(destination.slug) : undefined}
        />
        <p className="destination-description">{destination.teaser} Take a closer look at the scenery in the preview video and decide whether this is a place you’d like to explore further. More verified destination details and VR access will be added as the experience grows.</p>
      </div>
      </div>}
    </section>
  )
}

function VrExperiencePage() {
  const { slug } = useParams()
  const destination = destinationBySlug(slug)
  if (!destination) return <section className="detail-panel"><h1>Experience unavailable</h1><p>This destination could not be found.</p><Link className="card-action" to="/destinations">Back to Explore</Link></section>
  return (
    <section className="vr-page" aria-labelledby="vr-heading">
      <Link className="back-link" to={`/destinations/${destination.slug}`}>← Back to {destination.name}</Link>
      <p className="eyebrow">VR experience</p>
      <h1 id="vr-heading">{destination.name}</h1>
      {destination.previewVideoUrl ? <MediaPlayer src={destination.previewVideoUrl} title={`${destination.name} VR experience`} /> : <div className="media-empty" role="status"><strong>No asset available</strong><p>A video for this experience has not been added yet.</p></div>}
      <p className="demo-notice">Open this page in a supported headset browser to continue.</p>
    </section>
  )
}

interface CartPageProps {
  cartSlugs: string[]
  onRemove: (slug: string) => void
  user: LocalUser | null
}

function CartPage({ cartSlugs, onRemove, user }: CartPageProps) {
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [purchaseComplete, setPurchaseComplete] = useState(false)
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({})
  const cartDestinations = destinations.filter((destination) => cartSlugs.includes(destination.slug))

  async function completePurchase() {
    setIsProcessing(true)
    window.setTimeout(async () => {
      const codes: Record<string, string> = {}
      for (const destination of cartDestinations) {
        const url = `${window.location.origin}/vr/${destination.slug}`
        codes[destination.slug] = await generateBrandedQr(url)
      }
      if (user) savePurchases(user.id, cartDestinations.map((destination) => destination.id))
      setQrCodes(codes)
      setIsProcessing(false)
      setPurchaseComplete(true)
    }, 700)
  }

  return (
    <section className="cart-page" aria-labelledby="cart-heading">
      <p className="eyebrow">Your selection</p>
      <h1 id="cart-heading">VR experience cart</h1>
      {cartDestinations.length === 0 ? (
        <div className="media-empty"><div><strong>Your cart is empty</strong><p>Choose a destination to add its VR experience.</p><Link className="card-action" to="/destinations">Explore destinations</Link></div></div>
      ) : (
        <>
        <ul className="cart-items">
          {cartDestinations.map((destination) => (
            <li key={destination.slug}>
              <div><strong>{destination.name}</strong><p>{destination.teaser}</p></div>
              <div className="cart-item-actions">
                <Link className="cart-icon-action" to={`/destinations/${destination.slug}`} title={`View ${destination.name} details`} aria-label={`View ${destination.name} details`}><Eye aria-hidden="true" size={19} /><span>Details</span></Link>
                <button className="cart-icon-action remove-cart-item" type="button" onClick={() => onRemove(destination.slug)} title="Remove from cart" aria-label={`Remove ${destination.name} from cart`}><Trash2 aria-hidden="true" size={19} /><span>Remove</span></button>
              </div>
            </li>
          ))}
        </ul>
        <button className="primary-action checkout-action" type="button" onClick={() => { setCheckoutOpen(true); setPurchaseComplete(false) }} disabled={!user}>
          <CreditCard aria-hidden="true" size={19} />Continue to payment
        </button>
        </>
      )}
      {checkoutOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !isProcessing) setCheckoutOpen(false) }}>
        <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
          <button className="modal-close" type="button" onClick={() => setCheckoutOpen(false)} aria-label="Close payment"><X size={20} /></button>
          {purchaseComplete ? <>
            <p className="eyebrow">Purchase complete</p><h2 id="checkout-title">You’re all set</h2>
            <p>Your simulated payment was successful. No money was charged.</p>
            <div className="purchase-qr-list">{cartDestinations.map((destination) => {
              const url = `${window.location.origin}/vr/${destination.slug}`
              return <article className="purchase-qr" key={destination.id}>
                <h3>{destination.name}</h3>
                {qrCodes[destination.slug] ? <img className="branded-qr-image" src={qrCodes[destination.slug]} alt={`Branded QR code opening ${destination.name} in VR`} /> : <p role="status">Preparing your QR code…</p>}
                <a href={url}>{url}</a>
              </article>
            })}</div>
            <button className="primary-action" type="button" onClick={() => setCheckoutOpen(false)}>Done</button>
          </> : <>
            <p className="eyebrow">Checkout</p><h2 id="checkout-title">Confirm your selection</h2>
            <ul className="checkout-summary">{cartDestinations.map((destination) => <li key={destination.id}>{destination.name}</li>)}</ul>
            <div className="saved-card"><CreditCard aria-hidden="true" size={20} /><span>•••• {user?.cardLastFour ?? '••••'} · {user?.cardExpiry ?? 'Saved card'}</span></div>
            <p className="demo-notice">This is a simulated payment. Your card will not be charged.</p>
            <button className="primary-action" type="button" onClick={completePurchase} disabled={isProcessing || !user}>{isProcessing ? 'Processing…' : 'Confirm simulated payment'}</button>
          </>}
        </section>
      </div>}
    </section>
  )
}

interface ProfilePageProps {
  user: LocalUser | null
  onLogout: () => void
  darkMode: boolean
  onToggleTheme: () => void
}

function ProfilePage({ user, onLogout, darkMode, onToggleTheme }: ProfilePageProps) {
  if (!user) return <section className="profile-page"><h1>Log in to view your profile</h1><Link className="card-action" to="/account">Log in</Link></section>
  return (
    <section className="profile-page" aria-labelledby="profile-heading">
      <p className="eyebrow">Your profile</p>
      <h1 id="profile-heading">{user.name}</h1>
      <dl className="profile-details">
        <div><dt>Email</dt><dd>{user.email}</dd></div>
        <div><dt>Account ID</dt><dd>{user.id}</dd></div>
        <div><dt>Payment card</dt><dd>•••• {user.cardLastFour} · expires {user.cardExpiry}</dd></div>
      </dl>
      <section className="profile-settings" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading">Appearance</h2>
        <p>{darkMode ? 'Dark mode' : 'Light mode'}</p>
        <button className="profile-logout" type="button" onClick={onToggleTheme} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
          {darkMode ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
          Switch to {darkMode ? 'light' : 'dark'} mode
        </button>
      </section>
      <button className="profile-logout" type="button" onClick={onLogout}>Log out</button>
    </section>
  )
}

interface InstallPageProps {
  installPrompt: DeferredInstallPrompt | null
  installMessage: string
  onInstall: () => void
}

function InstallPage({ installPrompt, installMessage, onInstall }: InstallPageProps) {
  return (
    <section className="install-guide">
      <p className="eyebrow">Optional install</p><h1>Take the experience with you.</h1>
      <p className="detail-teaser">You can use Travol-X directly in your browser.</p>
      <h2>Android</h2>
      {installPrompt ? <button className="primary-action" type="button" onClick={onInstall}>Install Travol-X</button> : <p>In Chrome, open the browser menu and choose Install app or Add to Home screen when available.</p>}
      <h2>iPhone or iPad</h2><p>Open this site in Safari, tap Share, then choose Add to Home Screen.</p>
      {installMessage && <p role="status">{installMessage}</p>}
    </section>
  )
}

function App() {
  const [cartSlugs, setCartSlugs] = useState<string[]>(() => readCart())
  const [user, setUser] = useState<LocalUser | null>(() => readLocalUser())
  const [installPrompt, setInstallPrompt] = useState<DeferredInstallPrompt | null>(null)
  const [installMessage, setInstallMessage] = useState('')
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('travolx-theme') !== 'light')
  const toggleTheme = () => setDarkMode((current) => {
    localStorage.setItem('travolx-theme', current ? 'light' : 'dark')
    return !current
  })
  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
  }, [darkMode])
  useEffect(() => {
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as DeferredInstallPrompt)
    }
    const handleInstalled = () => {
      setInstallPrompt(null)
      setInstallMessage('Travol-X is installed.')
    }
    window.addEventListener('beforeinstallprompt', captureInstallPrompt)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', captureInstallPrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])
  const installApp = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    setInstallPrompt(null)
    setInstallMessage(outcome === 'accepted' ? 'Travol-X is installed.' : 'Install was cancelled. You can use the browser menu later.')
  }
  const updateCart = (updater: (current: string[]) => string[]) => setCartSlugs((current) => {
    const next = updater(current)
    localStorage.setItem(localCartKey, JSON.stringify(next))
    return next
  })
  const addToCart = (slug: string) => updateCart((current) => current.includes(slug) ? current : [...current, slug])
  const removeFromCart = (slug: string) => updateCart((current) => current.filter((item) => item !== slug))
  const logout = () => {
    localStorage.removeItem(localUserKey)
    setUser(null)
  }

  return (
    <BrowserRouter>
      <main className="explore-page">
        <SiteHeader cartCount={cartSlugs.length} isLoggedIn={user !== null} />
        <Routes>
          <Route path="/" element={<ExplorePage />} />
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailPage onAddToCart={addToCart} cartSlugs={cartSlugs} isLoggedIn={user !== null} />} />
          <Route path="/cart" element={<CartPage cartSlugs={cartSlugs} onRemove={removeFromCart} user={user} />} />
          <Route path="/vr/:slug" element={<VrExperiencePage />} />
          <Route path="/profile" element={<ProfilePage user={user} onLogout={logout} darkMode={darkMode} onToggleTheme={toggleTheme} />} />
          <Route path="/install" element={<InstallPage installPrompt={installPrompt} installMessage={installMessage} onInstall={() => void installApp()} />} />
          <Route path="/account" element={<AccountPage onLogin={setUser} initialMode="login" />} />
          <Route path="/register" element={<AccountPage onLogin={setUser} initialMode="register" />} />
          <Route path="*" element={<DestinationDetailPage onAddToCart={addToCart} cartSlugs={cartSlugs} isLoggedIn={user !== null} />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
