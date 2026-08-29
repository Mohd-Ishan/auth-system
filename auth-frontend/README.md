# NovaID — Auth Frontend

A premium, animated authentication frontend (React + Vite + Tailwind + Framer Motion) built against the companion Node/Express/MongoDB auth backend. Verified with a clean production build (`vite build` — 492 modules, no errors) and a relative-import integrity check (every `./`/`../` import resolves to a real file).

---

## 1. Design system (why it looks the way it does)

**Subject & audience:** a SaaS product with an anime companion mascot baked into onboarding — audience skews gamer/tech, so the auth flow itself is the "hero," not a form bolted onto a marketing site.

| Token | Value |
|---|---|
| `void` (bg) | `#06060B` |
| `void-card` | `#0F0F1A` |
| `signal-violet` | `#7C5CFF` |
| `signal-cyan` | `#33F2E0` |
| `signal-pink` | `#FF5C8A` |
| `ink` / `ink-muted` / `ink-faint` | `#F5F5FA` / `#8A8AA3` / `#54546B` |

**Type:** `Sora` (display — geometric, slightly technical) + `Inter` (body) + `JetBrains Mono` (eyebrows, labels, error codes — gives the HUD/terminal feel that separates this from a generic dashboard).

**Layout:** split-screen — the companion character occupies the left 50% on desktop inside a glowing "stage" with parallax and idle motion; the glass auth card floats on the right. On mobile the character compresses to a small glowing avatar above the form so it's still present without eating the viewport.

**Signature element:** the companion reacts to the interface — idle breathing loop, cursor-tracked parallax tilt, and its glow intensifies when the user hovers the primary CTA (`excited` prop threaded from each page). This is the one place the design spends its "boldness"; everything else (inputs, cards, copy) stays disciplined and quiet.

---

## 2. Folder Structure

```
auth-frontend/
├── index.html
├── vite.config.js
├── tailwind.config.js         # design tokens: colors, fonts, custom keyframes
├── postcss.config.js
├── .env.example
└── src/
    ├── main.jsx
    ├── App.jsx                 # routes + animated route switching + Toaster
    ├── index.css                # base styles, .glass-panel/.glass-input/.btn-* utilities
    ├── api/
    │   ├── axiosClient.js       # axios instance, silent refresh-token retry queue
    │   └── authApi.js            # one function per backend endpoint
    ├── context/AuthContext.jsx  # session state, silent refresh on load
    ├── hooks/useAuth.js
    ├── lib/
    │   ├── validators.js         # zod schemas (mirrors backend password policy)
    │   └── utils.js                # cn(), applyServerFieldErrors()
    ├── components/
    │   ├── RequireAuth.jsx       # protected-route guard
    │   ├── GuestOnly.jsx          # redirects logged-in users away from auth pages
    │   ├── ui/
    │   │   ├── Button.jsx, Input.jsx, Checkbox.jsx, Card.jsx, Divider.jsx
    │   │   ├── PasswordStrengthMeter.jsx, Spinner.jsx, FullScreenLoader.jsx
    │   ├── layout/
    │   │   ├── AuthLayout.jsx     # split-screen shell used by every auth page
    │   │   ├── CompanionStage.jsx # anime character: parallax, breathing, blink, glow
    │   │   └── BackgroundFX.jsx    # gradient mesh + grid + floating particles
    │   └── motion/
    │       ├── variants.js         # shared Framer Motion variants
    │       └── PageTransition.jsx
    └── pages/
        ├── LoginPage.jsx, RegisterPage.jsx
        ├── ForgotPasswordPage.jsx, ResetPasswordPage.jsx
        ├── EmailSentPage.jsx, VerifyEmailPage.jsx   # loading/success/failed states live here
        ├── DashboardPage.jsx        # minimal protected landing target after login
        └── NotFoundPage.jsx
```

---

## 3. Install & Run

```bash
cd auth-frontend
npm install
cp .env.example .env      # point VITE_API_BASE_URL at your backend
npm run dev                 # http://localhost:5173
```

Production build (already verified in this environment):
```bash
npm run build
npm run preview
```

---

## 4. Login/Register/AuthLayout redesign (config-driven premium UI)

`AuthLayout` was redesigned into a single, fullscreen, centered premium layout — no split-screen option. It's entirely driven by config objects, so switching backgrounds/theme/brand/logo never touches component code:

```jsx
import { backgrounds } from '../config/backgrounds';
import { overlays } from '../config/overlay';

<AuthLayout
  background={backgrounds.forest}   // or backgrounds.mountains / .city / .cyber (video)
  overlay={overlays.cinematic}        // or .subtle / .none
  theme="dark"                          // or "light"
>
```

- **`src/config/backgrounds.js`** — preset library; add real files under `public/backgrounds/` and reference them from a preset instead of hardcoding paths inline. Video presets support `loop`/`muted`/`autoplay`/`playsInline`/`playbackRate`, all overridable per preset or per call.
- **`src/config/overlay.js`** — preset overlays (`color`/`opacity`/`blur`/`gradient`) for background readability.
- **`src/config/brand.js`** / **`src/config/logo.js`** — single source of truth for the name/slogan and logo mark. Logo defaults to a text/monogram fallback so nothing looks unfinished before you have real brand assets; point `logo.src` at a real file to swap it in.
- **Theme**: `theme="dark"|"light"` sets `data-theme` on the layout root; every themed value (card surface, border, shadow, text, input background) comes from CSS custom properties in `index.css` (`[data-theme='dark']` / `[data-theme='light']`) — components read `var(--auth-*)`, they never branch on the theme prop directly.
- **New button variants** — `src/components/ui/AuthButton.jsx` (`variant="solid"|"glass"|"outline"|"gradient"`), used by Login/Register. This is a **separate component** from the original `Button.jsx`, which is untouched and still powers every other page.
- **Floating-label inputs** — `src/components/ui/FloatingInput.jsx`, a new component used only by Login/Register. The original `Input.jsx` is untouched and still used by Forgot/Reset Password.
- **`src/components/ui/AuthCard.jsx`** — the new premium glass card (420–460px desktop, 380px+ tablet, full-width-with-margins mobile).

**What did not change:** the entire auth logic layer — `useForm`/Zod schemas, `authApi.js`, `axiosClient.js`'s refresh/retry queue, `AuthContext`, routing/guards, Google auth wiring, toast/error handling, the shake-on-error animation — is byte-for-byte identical to before in Login/Register; only their JSX markup changed. Every other page (Forgot/Reset Password, Email Sent, Verify Email, Dashboard, 404) is completely untouched and still imports the original `Card`/`Input`/`Button` components, so their appearance and behavior are unaffected — they just now render inside the new single-layout `AuthLayout` instead of the old split-screen one, since `AuthLayout` is shared.

**Note on the character/3D system:** the split-screen `CompanionStage`/`Model3D` components from the previous iteration are still in the codebase (`src/components/layout/`) but are no longer wired into `AuthLayout`, per this redesign's "single layout, no split option" requirement. They're dead code for now (confirmed via a fresh build: the Three.js chunk no longer appears in `dist/` since nothing imports it) — safe to delete if you don't plan to bring the companion concept back, or reintroduce by rendering `<CompanionStage />` somewhere in the new layout if you do.

---

## 5. API Integration

`src/api/authApi.js` maps 1:1 to the backend:

| Function | Backend route |
|---|---|
| `registerUser` | `POST /register` |
| `loginUser` | `POST /login` |
| `googleLogin` | `POST /google` |
| `verifyEmail` | `GET /verify-email/:token` |
| `forgotPassword` | `POST /forgot-password` |
| `resetPassword` | `POST /reset-password/:token` |
| `refreshToken` | `POST /refresh-token` |
| `getCurrentUser` | `GET /me` |
| `logout` / `logoutAll` | `POST /logout` / `POST /logout-all` |

**Token handling:** the access token lives only in memory (`axiosClient.js`), never `localStorage`, to reduce XSS exposure. The refresh token is the backend's httpOnly cookie; `axiosClient` automatically retries a request once with a refreshed token on a `401`, and queues concurrent requests during that single refresh so it doesn't trigger the backend's rotation/reuse-detection with parallel refresh calls.

**Google Sign-In:** `handleGoogle` in `LoginPage`/`RegisterPage` is a wire-up point — plug in Google Identity Services (`@react-oauth/google` or the raw GIS script) to get an ID token client-side, then call `loginWithGoogle(idToken)` from `useAuth()`, which posts it to `/google` exactly as the backend expects.

**Resend verification:** the backend in this version doesn't expose a dedicated `POST /resend-verification` route, so `EmailSentPage`'s resend button currently piggybacks on `forgot-password`'s generic-response UX as a placeholder — swap in a real endpoint call there once the backend adds one.

---

## 6. Validation

`src/lib/validators.js` — Zod schemas wired through `react-hook-form` via `@hookform/resolvers/zod`:
- Password rule mirrors the backend exactly (8+ chars, upper, lower, number, special character) so client-side and server-side validation never disagree.
- `scorePasswordStrength()` powers the animated strength meter using the same rule set.
- Server-side field errors (from express-validator, shape `{ field, message }`) are mapped back onto the form via `applyServerFieldErrors()` → `setError()`, so a duplicate-email response, for example, highlights the email field specifically instead of a generic toast.

---

## 7. Protected Routing

- `RequireAuth` — guards `/dashboard`; redirects to `/login` and remembers the intended destination in route state, so login redirects back to where the user was headed.
- `GuestOnly` — guards `/login`, `/register`, `/forgot-password`; redirects an already-authenticated user straight to `/dashboard`.
- Both show `FullScreenLoader` while `AuthContext` is still running its silent-refresh check on first load, so there's never a flash of the wrong screen.

---

## 8. Responsive & Accessibility

- Split-screen collapses to a stacked, single-column layout under `lg:`; the companion shrinks to a small strip instead of disappearing.
- All interactive elements have visible `:focus-visible` outlines (see `index.css`).
- `prefers-reduced-motion: reduce` collapses every custom animation to near-instant globally.
- Form errors are associated via `aria-invalid` and rendered as live-updating text, not color alone.

---

## 9. What's verified vs. what's a wire-up point

**Verified in this environment:** `npm install` succeeds, `npm run build` produces a clean production bundle (492 modules, no errors/warnings), and every relative import in the codebase resolves to a real file (checked programmatically).

**Needs your environment to fully exercise:** actually calling the live backend (register → verify → login → refresh → logout) requires the backend running with a real MongoDB + SMTP config — point `VITE_API_BASE_URL` at it and the flows described above will run exactly as wired. Google Sign-In needs your `GOOGLE_CLIENT_ID` plugged into a GIS client before `handleGoogle` has something real to call.
