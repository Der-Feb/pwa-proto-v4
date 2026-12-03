# AGENTS.md: Travol-X Mobile + VR

You are helping build the **Travol-X mobile app and Quest VR viewer**: a React + TypeScript + Vite PWA
that lets visitors browse three Rwandan destinations (Volcanoes, Nyungwe, Akagera), look around 360°
media on a phone, and open the same content in Meta Quest Browser via WebXR.
Demo date: **15 December 2026**. Build window: **1–6 December** (exam-first period Dec 7–11).

Read this file fully before doing anything. Then read `TASKS.md` and `SKILLS.md`.

---

## 1. How to read this project (do this every session)

1. Read `AGENTS.md` (this file), then `TASKS.md` to find the current ticket (D1–D8).
2. Read `SKILLS.md` for the design system, patterns and recipes. Follow them; don't invent alternatives.
3. List the tree (`ls`, `git status`, `git log --oneline -10`) before editing. Never assume a file exists.
4. Before changing a file, read it and its direct neighbours (imports, tests, the data it consumes).
5. Search for existing code (`grep -rn`) before writing a new component, hook or helper. Reuse first.
6. Check `package.json` before adding or using any dependency.
7. Content truth lives in `public/content/catalogue.json` (or `src/data/`). Never hard-code destination
   facts, URLs or media statuses in components.

If something is unclear or two instructions conflict, **ask** rather than guess. State your assumption
in one line if you must proceed.

## 2. Scope freeze (hard constraints)

- Keep it a **static, backend-free** app: three destinations from one data file. No server, no database.
- **Out of scope** (do not build, stub or suggest): payments, checkout, hotel booking, sign-in/accounts,
  AI chat, social feed, analytics, multiplayer VR, App Store / Play Store publishing.
- The room (TouchDesigner) and the app share **media**, not runtime state. No live sync unless the owner
  explicitly asks after D1–D8 are done.
- Optional extras (Capacitor APK, offline caching, gyroscope, share link, French) come **only after D1–D8**
  are working and verified.
- No permissions required to browse: no camera, mic, login or location. Motion permission only for
  optional gyroscope look-around.
- Do not rewrite working code to "improve" it unless the ticket says so.

## 3. Truthfulness rules (non-negotiable)

- **Never call a flat MP4 "360".** A 360 asset needs equirectangular content and spherical playback.
- Every media item carries an honest origin label: `authentic`, `licensed_demo`, `ai_reconstructed`,
  or `concept`. Never present generated media as verified real footage.
- Only show a "360" or "VR" button when a media entry has `status: "ready"` and the right `type`.
- Never claim something works that you did not run. Report **tested** vs **untested** explicitly
  (for example "typechecks and builds; not yet tested on a real Quest").
- A laptop browser does not prove Quest success. Quest and phone behaviour must be tested on devices.
- Do not promise six-degrees-of-freedom movement from a panorama; it is rotation only.

## 4. Stack and commands

| Layer | Choice |
| --- | --- |
| UI | React + TypeScript (strict) + Vite |
| Routing | React Router |
| Styling | Tailwind CSS or plain CSS with CSS variables (pick one in D1 and stay consistent) |
| PWA | `vite-plugin-pwa` (manifest + service worker) |
| VR/360 | A-Frame (WebXR) isolated in `src/vr/` |
| Data | Static `catalogue.json` / `destinations-data.ts` |
| Hosting | HTTPS static host (existing Vercel project) |

Required npm scripts (create them in D1 if missing):

```
npm run dev          # local dev server
npm run build        # production build
npm run preview      # serve the production build
npm run typecheck    # tsc -b --noEmit
npm run lint         # eslint
```

**Before every patch commit:** `typecheck` must pass. **Before finishing a ticket or merging:**
`typecheck`, `lint` and `build` must all pass (see section 7).

## 5. Coding rules

- TypeScript `strict: true`. No `any` (use `unknown` and narrow). No `// @ts-ignore` without a comment
  explaining why and a ticket to remove it.
- Function components and hooks only. One exported component per file. Props typed with an interface.
- Keep components small. Split when a file passes ~150 lines or does two jobs.
- Data flows through `src/services/load-content-service.ts`. Pages never fetch or parse raw JSON themselves.
- Media types are a **discriminated union** (see `SKILLS.md`); handle every case exhaustively.
- No magic strings for routes, slugs, colours or labels: use constants and design tokens.
- Handle loading, empty, error and unsupported states for every async or device-dependent feature.
- No `console.log` left in committed code (use `console.warn/error` for real problems only).
- No dead code, commented-out blocks or unused imports.
- Comments explain **why**, not what. Public helpers get a one-line doc comment.
- Do not add a dependency for something achievable in ~20 lines. Every new dependency needs a one-line
  justification in the commit message, an exact pinned version, and a bundle-size check.
- Load heavy libraries (A-Frame) **lazily**, only on VR/viewer routes.
- Performance budget: Explore page interactive fast on a mid-range Android on mobile data; never bundle
  large video; no multi-gigabyte or 8K assets in the PWA.

## 6. File and folder rules

Follow the agreed tree exactly:

```
travolx-mobile/
  public/
    icons/
    content/            # catalogue.json + per-destination media (small, licensed test media only)
    manifest.webmanifest
  src/
    app/                # router, layout, navigation
    components/         # DestinationCard, MediaBadge, Loader, ...
    pages/              # Explore, Detail, Viewer, VRHandoff, About, Install
    vr/                 # A-Frame scene and image/video loaders (only place A-Frame is imported)
    data/               # types + destinations/media manifest
    services/           # load-content-service, availability-util
    styles/
  AGENTS.md  SKILLS.md  TASKS.md  README.md
```

- **File names say what the file does and its category.** The name is `<what-it-does>-<category>.<ext>`:
  - Pages and components are `PascalCase` ending in their category: `LoginPage.tsx`, `ExplorePage.tsx`,
    `DestinationCard.tsx`, `MediaBadge.tsx`, `PrimaryButton.tsx`.
  - Everything else is `kebab-case` ending in its category: `auth-util.ts`, `load-content-service.ts`,
    `availability-util.ts`, `media-query-hook.ts`, `media-type.ts`, `copy-data.ts`, `routes-const.ts`,
    `aframe-type.d.ts`, `page-layout-style.css`.
  - Categories to use: `util`, `service`, `hook`, `type`, `const`, `data`, `style`, `config`, `test`.
    Add a new category only if none fits, and list it here.
  - Folders are `kebab-case`. Content folders use the destination slug (`akagera`, `nyungwe`, `volcanoes`).
  - Do not use vague names (`helpers.ts`, `utils.ts`, `index2.tsx`, `temp.ts`, `new-file.ts`).
- Slug is the single stable ID per destination and must match the room's naming.
- Media lives only under `public/content/<slug>/`. Standard names: `cover.webp`, `preview-flat.mp4`,
  `panorama-360.webp`, `panorama-360.mp4`.
- **Never delete, rename or move files you did not create** without asking first.
- Do not create files outside the tree above. If you think a new top-level folder is needed, ask.
- Never commit: `node_modules/`, `dist/`, `.env*`, secrets, OS junk, or any file over ~5 MB.
  Large media goes to separate static hosting; commit only small test samples.
- Keep `README.md` current: how to run, build, deploy, test on Quest, and where content comes from.

## 7. Git rules

- `main` is always deployable. Never force-push. Never rewrite shared history.
- Work on a branch per ticket: `feat/d4-image-viewer`, `fix/quest-recenter`, `chore/pwa-icons`.
- **Every commit message starts with a type prefix.** Format: `type(scope): short summary`.
  - Allowed types: `feat` (new behaviour), `fix` (bug fix), `refactor` (no behaviour change), `style`
    (formatting/CSS only), `docs`, `test`, `perf`, `build` (deps, Vite, config), `chore` (housekeeping),
    `revert`, `wip` (see below).
  - Scope is optional but preferred: `viewer`, `vr`, `pwa`, `explore`, `catalogue`, `nav`, `a11y`.
  - Summary: lowercase, imperative ("add", not "added"), max 72 characters, no trailing period.
  - Examples: `feat(viewer): add equirectangular image sphere`,
    `fix(vr): request immersive-vr only on click`, `chore: add gitignore for dist`.
  - A commit without a valid prefix is not allowed; amend it before moving on.
- One logical change per commit. Reference the ticket in the body (`Refs D4`).
- **Commit after every patch command.** Each time you apply a patch or edit (`apply_patch`, a file edit,
  a scripted change), commit it immediately, before starting the next one. Never batch several patches
  into one commit and never leave uncommitted changes between patches.
- Run `npm run typecheck` before each patch commit. Run the full `typecheck`, `lint` and `build` at the
  end of every ticket and before anything is merged to `main`.
- If a patch is one step of a larger change and knowingly leaves the build broken, prefix the commit with
  `wip:` and fix it in the next patch. Never merge `wip:` commits to `main` without a green build.
- Review `git diff` for the patch before committing; remove stray debug changes.
- **Do not push, merge, tag, rebase or delete branches unless the user asks.** Commit locally and report.
- Lockfile (`package-lock.json`) is committed. Do not upgrade dependencies as a side effect of a task.

## 8. Language and copy rules

- UI language: **English for MVP**. Put all user-facing strings in one place (`src/data/copy-data.ts`) so
  French can be added later without touching components.
- Tone: premium, warm, short. One-sentence teasers, no jargon, no hype claims.
- Use the approved starter copy from `SKILLS.md`. Do not invent facts about Rwanda; if a fact is needed,
  use only what is in the catalogue or ask.
- Always use the honest disclosure label for each media item (see Truthfulness rules).
- Code, identifiers, comments and commit messages are in English.

## 9. Content and media rules

- Asset acceptance (before `status: "ready"`): readable file, correct projection, origin labelled,
  source attribution, rights verified, hosted URL works, **plays on the intended device**.
- Entries default to `pending_verification`. Only a human flips an entry to `ready` after a device test.
- Video: H.264 + AAC MP4. 360 video starts at 1920x960, 30 fps, and is raised only after Quest verifies.
- Still panoramas: 2:1 JPG/PNG/WebP with real equirectangular content.
- Credits page must list media source and AI-reconstruction labels.

## 10. Definition of done (per ticket)

A ticket is done only when **all** are true:

1. Its DONE condition in `TASKS.md` is met and demonstrated.
2. `typecheck`, `lint`, `build` pass.
3. Loading, error and unsupported states exist and were exercised.
4. It works at 360 to 430 px wide and on desktop/tablet.
5. Accessibility basics hold (see `SKILLS.md`).
6. You wrote down what was **tested, on which device**, and what is **not yet tested**.

## 11. How to work

- Plan briefly, then make the smallest change that satisfies the ticket.
- Work on one ticket at a time, in order D1 to D8, unless told otherwise.
- At the end of each task report: what changed, files touched, commands run and results, what is
  untested, and any assumption or question. Keep it short.
- If a requirement can't be demonstrated yet, mark it **planned**, not complete.
- When blocked by missing content (real 360 image/video, rights info), say so and use clearly labelled
  placeholders; never fake a "ready" asset.

## 12. Never do

- Never start a second project or restart working code from scratch.
- Never add sign-in, payments, analytics, tracking, or a backend.
- Never present AI or placeholder media as authentic.
- Never request `immersive-vr` or call `video.play()` without a user gesture.
- Never import A-Frame outside `src/vr/`.
- Never use `localStorage` for anything important or personal; the app stores no user data.
- Never expose secrets, keys or tokens in the repo.
