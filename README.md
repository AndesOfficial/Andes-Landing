# Andes Laundry

Andes is a Pune-based laundry and garment-care service. This repository contains the customer website, Firebase Cloud Functions, and the shared Firebase configuration used by the web experience.

- **Production website:** <https://andes.co.in>
- **Preview website:** <https://preview.andes.co.in>
- **Firebase project:** `andesuser-792d4`

## Product

The website gives customers a responsive way to explore services, place and follow orders, and contact Andes. The codebase includes public marketing pages and customer account flows for authentication, checkout, orders, wallet, offers and referrals, subscriptions, hostel orders, complaints, and profile management. Availability of account features depends on authentication state, service configuration, and the Firebase backend.

Public pages include the home page, services catalog, how-it-works, Andes Assured, About, Contact, download, and legal pages. Shreya is the Andes customer-support assistant shown on the website.

## Repository layout

```text
frontend/               React 18 + Vite customer website
  src/components/       Shared navigation, UI, account, and support components
  src/context/          Authentication and order state
  src/pages/             Public, checkout, and dashboard pages
  src/services/          Client-side service and Firebase integrations
  public/                Static assets and media
functions/               Firebase Cloud Functions (Node.js 24)
firestore.rules           Firestore security rules (owned by andes_now_store)
firestore.indexes.json    Firestore composite-index configuration
firebase.json             Firebase project configuration
```

## Local development

Use Node.js 24. Install the frontend dependencies and start Vite:

```bash
cd frontend
npm install
npm run dev
```

The frontend scripts are:

```bash
npm run dev       # Start the Vite development server
npm run build     # Create the production bundle in frontend/dist
npm run preview   # Serve the production bundle locally
npm run lint      # Run ESLint
```

The Firebase Functions package has its own dependencies and scripts under `functions/`. For local function development, install those dependencies there and use `npm run serve` to start the Functions emulator.

The frontend uses the Firebase configuration in `frontend/src/firebase.js`. Firebase credentials and other secrets must be managed through the appropriate environment or Firebase secret configuration; do not commit private keys or tokens.

## Design system

The customer experience uses a warm editorial visual language: calm, premium, service-oriented, and easy to scan. It should feel like an established local care brand rather than a generic dashboard or a loud promotion page.

### Visual foundations

| Role | Token / direction |
| --- | --- |
| Main ink | Deep Andes navy `#081B33` |
| Primary action and active state | Andes blue `#0A6FD8` |
| Warm page surface | `#F7F5F0` |
| Paper / card surface | `#FDFCFA` and white |
| Hairline border | Warm stone `#E5E1D8` |
| Secondary text | Muted slate, approximately `#526071` |

Blue is an interaction color for primary calls to action, selected states, and links. Use light neutral surfaces and fine borders for page structure. Avoid full-page electric-blue fills, highlighter-yellow controls, emoji tickers, and overly decorative gradients.

### Typography

- **Headings:** Plus Jakarta Sans, with confident 600–800 weights and close tracking.
- **Body and controls:** DM Sans, with Inter and system sans-serif fallbacks.
- **Editorial accent:** Instrument Serif, used sparingly for expressive emphasis.
- **Numeric or technical labels:** JetBrains Mono where it improves clarity.

Prefer sentence case, short readable copy, and clear hierarchy. Keep body text comfortable on small screens; form fields should remain at least 16px on mobile to avoid iOS Safari zoom.

### Layout and interaction

- Build mobile and desktop as first-class layouts. Use touch-friendly controls, safe-area insets, and mobile navigation patterns where appropriate.
- Keep content widths and card spacing consistent, with responsive grids that avoid long, unbalanced lists. Large catalogs may use clearly framed scroll regions on desktop; avoid nested scroll traps on mobile.
- Use restrained motion to explain state changes. Respect reduced-motion preferences and keep route navigation stable, with no hidden content waiting on scroll animations.
- Maintain visible keyboard focus, semantic buttons and links, useful labels, and accessible contrast.
- Keep support controls clear of mobile navigation and checkout actions.

When changing shared colors, fonts, buttons, cards, or navigation, update the existing Tailwind configuration and shared styles rather than introducing one-off visual systems.

## Firebase and customer-data guardrails

- **Do not deploy Firestore rules from this repository.** `andes_now_store` is the source of truth for Firestore rules. Never run bare `firebase deploy` here.
- Keep client writes aligned with the Android customer app (`andes_now_user`) and the rules maintained in `andes_now_store`.
- Never write server-owned payment verification or rider-assignment fields from the browser. Wallet balance changes must go through the existing Cloud Functions; do not update `wallets/{uid}` balances directly.
- Prefer Firestore reads where rules permit. Do not add Cloud Function calls or polling to page-load paths without a clear need.
- Preserve unified authentication behavior, phone OTP and account-linking flows, staff/rider bypasses, and filtering of synthetic `@laundry.app` addresses when changing sign-in code.
- Keep secrets in Firebase Secret Manager or the approved deployment environment. Never expose secret values in the frontend.

## Branches and releases

- `main` is the production line.
- `public-preview-beta` is the preview-development line for `preview.andes.co.in`.
- `web-redesign` is a preserved copy of the preview branch tip; it is intentionally not the active preview branch.

Develop and verify preview changes on `public-preview-beta`. Promote changes to `main` deliberately. Confirm the hosting provider's branch configuration before renaming or removing a branch used for a deployment.

## Contributing

Keep changes focused, preserve the customer-app Firestore contract, and describe user-visible changes and any required configuration. Before handing off a code change, run the relevant checks (at minimum `cd frontend && npm run build` for frontend changes) and report what was checked. Do not include generated build output, local credentials, or unoptimized source media in commits.
