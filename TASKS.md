# Travol-X Mobile + VR Tasks

This plan covers Derick's mobile PWA and Quest Browser work. The TouchDesigner immersive room is a separate module and owner. All three modules can share the same approved destination media; they do not depend on live runtime syncing for the prototype.

## Product flow for this prototype

Visitors browse destination previews in the mobile PWA, add a VR experience to a cart, complete a simulated purchase, and receive a QR code that opens the selected experience in Quest Browser. The QR can include the destination and a demo ticket identifier (and, if agreed, a demo duration). It must not include personal or payment details. Without a backend, the ticket and time allowance are for demonstration only and cannot securely verify payment, prevent reuse, or enforce access across devices.

The same equirectangular 360 video file may be shown as a flat rectangular video on an ordinary device and mapped to a sphere in the VR viewer. A normal flat video is never presented as 360 media. Media is not marked ready until its source, rights, projection, and playback have been checked on intended devices.

## Task order and dependencies

Tasks follow the order below because each stage supplies the foundation or content needed by the next. Work can proceed with clearly labeled placeholders while the team prepares real media. We will finish and check one task before moving to the next, and report device-specific checks separately from desktop builds.

| Order | Task | Work and dependency | Done when |
| --- | --- | --- | --- |
| D1 | App and PWA foundation | React, TypeScript, Vite, routes, shared layout, theme, manifest, icons, service worker, and install guide. Bun is the primary package manager; keep `package.json` scripts usable through `bun run`. | App builds; routes load directly; PWA manifest and service worker are generated; install guidance is present. |
| D2 | Destination catalogue and Explore | One structured data source for Volcanoes, Nyungwe, and Akagera, including teaser, media metadata, origin, rights, and verification status. Render destination cards from that source. | All three destinations render from data, with honest availability and origin labels. |
| D3 | Destination preview and detail | Add destination routes and a preview/detail page. Preview assets can be normal video or images and must be labeled accurately. Add the cart action for a destination's VR experience when that product entry is available. | Cards open the matching detail page; missing destinations and missing media have clear states; actions reflect catalogue availability. |
| D4 | Phone media player | Build an accessible player with user-initiated playback, play/pause, seek, loading, error, retry, duration display, and a custom in-app loading treatment. Load media on demand; show skeleton/grey placeholders while images load, lazy-load offscreen destination cards, and do not fetch every destination's media on app launch. Handle slow, interrupted, and offline requests with clear status and retry while keeping text/details usable. | A supplied preview plays on desktop and phone after a user action; media is fetched only when needed; loading, unsupported, offline, and failed states are handled. |
| D5 | Cart and simulated checkout | Add/remove selected VR experiences, show the selection, and provide a clearly labeled simulated purchase. No real payment, account, or personal data collection. | Visitor can add a destination, review/remove it, and complete a demo purchase with an explicit no-real-charge message. |
| D6 | Demo ticket and QR handoff | Generate a QR link for the purchased destination and optional agreed demo duration. Keep the link free of personal/payment details. Show the URL as text and provide a copy action as fallback. | QR scans to the matching Quest URL; the code works as a demo handoff only. Any time limit is labeled simulated and starts according to the agreed demo behavior. |
| D7 | Quest Browser 360 viewer | Lazily load A-Frame on the viewer route. Map verified equirectangular video onto a sphere; require a user action to start playback and a separate user action to enter WebXR. Include recenter, loading/buffering/error states, and unsupported-browser fallback. Support very large video assets with progressive delivery, without requiring the whole file before playback; handle seeking and buffering without restarting a full download. Provide available quality variants and let visitors select quality; prefer a lower-bandwidth option when the connection is constrained, with manual override and a clear indication of the active quality. | Same destination opens from the QR URL in Quest Browser and plays/enters VR on a real Quest. Large media starts progressively, supports seeking without a full-file download, and quality changes work on intended devices. Until device tests pass, mark it unverified. |
| D8 | Hosting, reliability, and handoff | HTTPS deploy, deep links, final error and no-media states, media credits, README, phone/Quest tests, demo runbook, and short backup recording. | Build checks pass; links and fallback are documented; tested devices/results and remaining limitations are recorded. |

## How we will work through them

1. Complete D1 foundation and verify the local production build.
2. Create D2 catalogue data and use it for the Explore cards; do not embed destination facts or media status in page components.
3. Complete D3 detail pages and preview layout. Integrate supplied media only after its source, rights, and format are known.
4. Implement D4 playback controls and states. Test with a clearly labeled sample; do not mark content ready without the intended-device check.
5. Build D5 checkout as a simulation only, then D6 QR generation and scanning. Agree the QR fields before encoding them; initially use destination slug plus a random demo ticket ID. Add duration only when the demo timing behavior is settled.
6. Build D7 around the same catalogue media and handoff URL. Verify the headset route on a real Quest; desktop testing alone is not Quest verification.
7. Finish D8 hosting, accessibility and failure checks, documentation, and demo evidence.

## Media loading, bandwidth, and long experiences

- Show a Travol-X loading experience for app/page transitions and a separate in-player loading or buffering state. Keep both branded, accessible to screen readers, and avoid locking the whole app behind a video fetch.
- Load the app shell and text first. Fetch destination cover images lazily as they approach the viewport, use small responsive image variants where available, and show a neutral grey skeleton that fades into the image when ready. Fetch preview video metadata only on the detail page and start media bytes only after playback is requested. Never precache long videos in the PWA service worker.
- Treat low or unstable bandwidth as a normal condition: show buffering progress, preserve the current playback position after recoverable failures, offer retry, and keep destination names and descriptions available when media is offline. Do not automatically restart a failed video at zero.
- For very large video files, use a streaming format/host that serves chunks progressively (such as HLS/DASH) or supports verified HTTP byte-range requests. Video durations of two or six hours are examples of possible content, not fixed requirements or limits. Do not put large videos into the app bundle or require a complete download before playback. Check hosting support, codec/device compatibility, seeking, and segment behavior before selecting the delivery approach.
- Keep quality choices data-driven from variants that actually exist (for example low, medium, high). If adaptive streaming is available, use its bandwidth adaptation and expose a manual quality selector. If only separate files exist, provide manual choices and a conservative default; never show a quality option without a real variant. Show the selected quality and handle a failed switch without losing the session position.
- Large-media checks must cover buffering recovery, seeking across the video, quality switching, repeated segment loading, and memory stability on phone and Quest. Record actual device/browser results; desktop success alone does not verify Quest playback.

At each step, keep the app runnable, run `bun run typecheck` before a patch commit, and run typecheck, lint, and build at task completion when the needed tooling is available. Clearly report checks that could not run. Do not commit generated `dist/` output or temporary TypeScript build files.

## Current status

- D1: PWA config, icons, and Explore screen exist. Production build generates the manifest and service worker. The install page has an Android browser prompt when available and manual iPhone steps; real-device installation is not recorded.
- D2: Three destinations render from `src/data/destinations-data.ts`, but media origin, rights, attribution, and verification status are not represented in the data yet.
- D3: Destination detail routes, flat preview videos, and cart actions exist. Media provenance and rights remain unverified.
- D4: Player supports user-initiated playback, seek, replay, volume, standard fullscreen, loading/error messages, and retry from the prior position. iPhone fullscreen, phone playback, offline recovery, and responsive device checks are not recorded.
- D5-D6: A local simulated checkout and QR handoff exist in the current code. The checkout flow includes account and card-detail collection, which conflicts with the static prototype boundaries above and must not be treated as an approved product requirement.
- D7: `/vr/:slug` currently plays the flat preview video with a standard video element. There is no verified equirectangular panorama, A-Frame viewer, or real Quest test; the route is not a 360/VR experience yet.
- D8: Hosting, credits, runbook, and device evidence are not recorded as complete.
- Checks: `bun run typecheck` and `bun run build` pass on 13 December 2026. `bun run lint` fails because the checkout has no local ESLint dependency or configuration. Phone and Quest behavior remain untested.

## Explicit prototype boundaries

- The physical immersive room, mobile PWA, and Quest experience are three distinct modules.
- The QR purchase flow is simulated in this prototype. Real payment verification, accounts, secure entitlements, single-use ticket enforcement, and trustworthy duration limits require a backend and are not implemented by a static PWA alone.
- No destination media is authentic or ready merely because a placeholder exists. Use accurate origin labels and source/rights metadata.
- Do not claim phone or Quest device success until tested on those devices.
