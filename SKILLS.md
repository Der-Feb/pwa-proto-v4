# SKILLS.md: Travol-X design constraints, patterns and recipes

Reusable knowledge the agent applies when building the Travol-X mobile app. `AGENTS.md` says **what the
rules are**; this file says **how to do the work well**. When a recipe here conflicts with a quick
instinct, follow the recipe.

---

## S1. Design system

**Feel:** premium but accessible tourism. Dark, calm, photography-led, one bright accent.

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#0B1317` | App background |
| `--surface` | `#162328` | Cards, sheets, nav |
| `--accent` | `#B8EF57` | Primary buttons, active states, focus ring |
| `--text` | `#FFFFFF` | Body and headings |
| `--muted` | `#B9CEC2` | Secondary text, captions |
| `--danger` | choose one accessible red | Errors only |

- Define tokens once as CSS variables on `:root` (and Tailwind theme if used). Never hard-code hex values
  in components.
- Text on `--accent` must be dark (`--bg`), not white.
- **Typography:** Inter (or similar readable sans) with a system fallback stack. Strong headings, short
  copy. Body at least 16 px. Support a later French build without layout breakage (allow ~30% longer text).
- **Spacing:** 4 px base scale (4, 8, 12, 16, 24, 32). Generous padding; rounded corners (12 to 16 px on cards).
- **Imagery:** large landscape hero photography, `object-fit: cover`, with a dark gradient scrim so white
  text stays legible. Serve `webp`, with explicit width/height to avoid layout shift.

### Core components (build once, reuse)

- `DestinationCard`: whole card is tappable; hero image, name, one-sentence teaser, availability badge.
- `MediaBadge`: one of `360 video`, `360 image`, `Preview`; plus an origin label chip.
- `OriginLabel`: `Authentic footage` | `Licensed demo` | `AI reconstructed` | `Concept visualization`.
- `PrimaryButton` / `SecondaryButton`: min 48 px height, visible focus state.
- `Loader`, `ErrorState` (with Retry), `EmptyState`, `BottomNav` (max 3 items).

## S2. Layout and responsiveness

- Mobile-first for **360 to 430 px**, then scale up to tablet/desktop with `max-width` containers.
- Thumb-friendly: primary actions in the lower half of the screen; targets at least 48x48 px.
- Bottom navigation, at most 3 items (for example Explore, About, Install).
- Respect safe areas (`env(safe-area-inset-*)`) for the installed PWA.
- No horizontal page scroll. Wide content scrolls inside its own container.
- Support light motion: honour `prefers-reduced-motion` (disable parallax, auto-play carousels, big transitions).

## S3. Accessibility checklist (apply to every screen)

- Contrast meets WCAG AA against `--bg` and `--surface`.
- Every interactive element is a real `<button>` or `<a>` with an accessible name; icons have `aria-label`.
- Visible focus ring (`--accent`, 2 px+ offset). Never `outline: none` without a replacement.
- Images have meaningful `alt` text (decorative ones use `alt=""`).
- Don't rely on colour alone to convey status; pair with text or icon.
- Video: visible play/pause control, captions when there is dialogue.
- Announce loading and errors (`role="status"` / `role="alert"`).

## S4. React and TypeScript patterns

**Media model is a discriminated union.** Handle every variant exhaustively.

```ts
// src/data/media-type.ts
export type Origin = 'authentic' | 'licensed_demo' | 'ai_reconstructed' | 'concept';
export type Status = 'ready' | 'pending_verification' | 'unavailable';

type MediaBase = {
  id: string;
  url: string;
  status: Status;
  origin: Origin;
  rights: string;
  attribution?: string;
};

export type Media =
  | (MediaBase & { type: 'flat_video' })
  | (MediaBase & { type: 'equirectangular_image' })
  | (MediaBase & { type: 'equirectangular_video'; projection: 'mono-360' });

export type Destination = {
  slug: 'akagera' | 'nyungwe' | 'volcanoes';
  name: string;
  description: string;
  cover: string;
  media: Media[];
};
```

**Availability gating lives in one helper**, not scattered in JSX:

```ts
// src/services/availability-util.ts
export const readyMedia = (d: Destination) => d.media.filter(m => m.status === 'ready');
export const has360Image = (d: Destination) =>
  readyMedia(d).some(m => m.type === 'equirectangular_image');
export const has360Video = (d: Destination) =>
  readyMedia(d).some(m => m.type === 'equirectangular_video');
```

Show **Explore in 360°** only if `has360Image || has360Video`; show **Experience in VR** only if a ready
360 item exists and the device context makes sense.

**Other patterns**

- Pages are thin: read route param, call `load-content-service`, render components. Logic goes in hooks/services.
- Route constants in one file (`/`, `/explore`, `/destinations/:slug`, `/view/:slug`, `/vr/:slug`, `/about`,
  `/credits`, `/install`). Unknown slug renders a friendly not-found, never a crash.
- Wrap viewer routes in an error boundary with a Retry and Back action.
- Lazy-load viewer and VR routes with `React.lazy` + `Suspense` so Explore stays light.
- Derive UI state (badges, buttons) from data; do not duplicate it in component state.
- Prefer composition over config-heavy mega-components.

## S5. Catalogue and content conventions

- One `catalogue.json` powers Explore, Detail, Viewer and VR. Validate it on load (shape check) and fail
  gracefully with a clear message, not a white screen.
- Entry starts as `pending_verification`. A human sets `ready` only after an on-device playback check.
- Keep URLs relative to `/content/<slug>/...` so the same files can be hosted elsewhere later.
- The example record in the build spec is a **schema**, not proof the file exists.

## S6. A-Frame and WebXR recipes (Quest + phone)

Isolation rules:

- A-Frame is imported **only** in `src/vr/` and **lazily**. Keep complex WebXR DOM out of normal pages.
- Declare custom elements for TypeScript once (verify with `npm run typecheck` for your React types version):

```ts
// src/vr/aframe-type.d.ts
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
type AEl = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'a-scene': AEl; 'a-assets': AEl; 'a-sky': AEl;
      'a-videosphere': AEl; 'a-entity': AEl; 'a-camera': AEl;
    }
  }
}
```

Scene recipes:

- **Still panorama:** `<a-sky src="/content/<slug>/panorama-360.webp">` (equirectangular 2:1).
- **360 video:** define a `<video>` inside `<a-assets>` (with `playsinline`, `crossorigin="anonymous"`,
  `preload="metadata"`, `loop` as needed), reference it from `<a-videosphere src="#vid">`.
- **Look controls:** drag-to-look on phone/desktop; gyroscope is optional and needs permission.
- **Recenter:** provide a visible control that resets camera rotation.

Gesture and permission rules (hard):

- Never call `video.play()` before a user tap. Show a large **Tap to Play** overlay first.
- Never request immersive mode on load. Request `immersive-vr` **only after** the user presses **Enter VR**.
- Feature-detect first: `navigator.xr?.isSessionSupported('immersive-vr')`. If unsupported, hide Enter VR
  and keep the 2D look-around with a short explanation.
- Clean up on unmount: pause video, remove listeners, dispose of scene elements to avoid leaks.
- Quest needs a **secure context (HTTPS)**. Test on a real Quest, not just a laptop.

Quest handoff page (`/vr/:slug` instructions): show the exact HTTPS URL, a **Copy link** button, and plain
steps to open it in Meta Quest Browser. Add a QR code only after it has been scanned and tested. A phone
button cannot push playback into a separate Quest session; do not imply it can.

## S7. Mobile video behaviour

- Use `playsinline`, a poster image, and `preload="metadata"`. Mute by default where autoplay is needed;
  otherwise require tap.
- Keep preview videos short and compressed; stream from static hosting; never block page load on video.
- Show a loading indicator, a timeout message, and a Retry. Handle `error` and `stalled` events.
- 360 video test order: 1920x960, H.264, 30 fps on a real phone and a real Quest, then increase only if smooth.

## S8. PWA recipe

- Use `vite-plugin-pwa` to generate the manifest and service worker.
- Manifest: `name`, `short_name`, `start_url: "/"`, `display: "standalone"`, `theme_color` and
  `background_color` from tokens, icons at 192x192 and 512x512 (plus a maskable icon).
- **Precache the app shell only.** Do not precache large videos or panoramas; cache media on demand and
  only after baseline playback is stable.
- Provide an **/install** page: on Android Chrome, capture `beforeinstallprompt` and fire it from an
  Install button; on iOS Safari show the manual **Share to Add to Home Screen** steps.
- Installation is optional. If it is unreliable, the HTTPS site is the product.

## S9. Failure states (every one must have a designed screen/message)

Offline or media unavailable; WebXR unsupported; browser can't play video; motion permission denied;
loading timeout; unknown slug; catalogue failed to load. Each needs plain-language text and a next action
(Retry, Back, or Open in browser).

## S10. Copy and labels

Approved starter copy (English MVP):

- Splash promise: "Explore Rwanda before you travel. Experience more, from anywhere."
- Home headline: "Discover Rwanda, wherever you are."
- Subheading: "Explore the places that make Rwanda unforgettable, before your next journey."
- Volcanoes: "Mountain landscapes and unforgettable nature."
- Nyungwe: "Step into a world of rich rainforest scenery."
- Akagera: "Explore the open savannah and remarkable wildlife."
- Disclosure badges: use only the accurate one of **AI reconstructed**, **Concept visualization**,
  **Authentic footage**, **Licensed demo**.

Rules: short sentences, no superlative claims you can't back up, never describe generated media as real.

## S11. Testing recipes

- **Every ticket:** run `typecheck`, `lint`, `build`; open `npm run preview` and click the new path.
- **Responsive:** check 360, 390, 430 px and a desktop width.
- **Phone:** real Android Chrome over the HTTPS link; check install option and 360 drag-to-look.
- **Quest:** open `/vr/:slug` in Meta Quest Browser; test Start, Enter VR, pause/play, recenter, Back.
- **Failure drills:** go offline, use a bad slug, rename a media file, deny motion permission.
- Record the results (device, browser, pass/fail) in the PR or `TASKS.md` notes.
