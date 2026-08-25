# PRD — omr (mineral water e-commerce)

## Original problem statement
"make a nature themed website about mineral water using catchy hooks and a check out add to cart log in log out system with translators to various languages and dark and light mode add a setting options too the website should have glassmorphism bubbly text and opposite colours complementing each other there should be animations and it should overall look very very good"

User choices: email+password JWT auth · Stripe test-mode checkout · AI on-demand translation (Emergent LLM key) · ~6 sample products · brand "omr" · cold-water colors · frosted-but-energetic vibe · footer hyperlinks · Awwwards-level motion (framer-motion + lenis).

## Architecture
- FastAPI backend (/app/backend/server.py): JWT cookie auth (bcrypt, refresh tokens, brute-force lockout), seeded product catalog, Stripe checkout (shared test key `sk_test_emergent` — claimable sandbox unavailable: country IN unsupported), orders + payment_transactions in MongoDB, /api/translate via Emergent LLM key (gpt-5.4-mini).
- React frontend: framer-motion (masked line reveals, parallax bottle, scroll reveals), lenis smooth scroll, CSS marquee, glassmorphism design system (Outfit + Manrope), dark/light themes via CSS vars, settings drawer (theme/language/text size/motion), cart drawer, auth dialog.
- Translations cached in localStorage per language; product copy translated too.

## User personas
- Shopper: browses catalog, adds to cart, checks out via Stripe test card.
- Account holder: registers/logs in, persists cart, order history stored.
- International visitor: switches language (9 languages), dark/light, text size, reduced motion.

## Core requirements (static)
Auth (login/logout/register) · cart + Stripe checkout · multi-language AI translation · dark/light mode · settings panel · glassmorphism + animations · footer hyperlinks.

## Implemented (2026-08-25)
- Full JWT auth (register/login/logout/me/refresh, admin seed, lockout after 5 fails)
- 6-product catalog seeded to Mongo (OMR Still/Spark/Glacier/Citrus Frost/Deep Blue/Ember)
- Cart drawer with qty controls, subtotal, auth-gated Stripe checkout, webhook + status polling, success/cancel pages
- AI translation endpoint + frontend i18n with caching (9 languages)
- Settings panel: dark/light, language, text size, reduced motion (disables lenis + animations)
- Kinetic hero (masked line-by-line reveal, floating parallax bottle, rising bubbles, mesh gradients), editorial outline-text marquee, numbered manifesto chapters, source stat band, footer with hyperlinks + giant omr logotype

## Verified
- API: register/login/me/logout, products, checkout (real Stripe session URL), 401 guard, translate (French OK)
- UI: hero/shop/manifesto/footer renders, add-to-cart + toasts, cart math, login-gated checkout, Spanish full-page translation, light mode

## Implemented (2026-08-25, round 2)
- Order history page (/orders): Cold Club status card + past crates with items, totals, dates, paid/pending badges
- Cold Club subscription section ($19/mo, Stripe test checkout via Emergent proxy — first month charged, renewals tracked in-app; true auto-billing needs user's own Stripe account since claimable sandbox is region-blocked and shared key is proxy-only)
- Frost intro preloader: frosted omr. logotype, crack sweep, slides away (once per session)
- Product detail pages (/product/:slug): floating photo, mineral breakdown bars, pH/TDS stats, serving ritual, add to cart
- 3 conversion hook slides (820mg/L, 400m deep, 0 added) with CTAs
- Nav fix: positioning wrapper separated from framer transform so the hotbar centers and fits on all screens (was off-screen on mobile)

## Implemented (2026-08-25, round 3)
- Emergent-managed Google sign-in: "Continue with Google" button on auth dialog, /api/auth/google/session exchanges session_id server-side, upserts user by email (password_hash=null, auth_provider="google", picture stored), stores 7-day session in user_sessions, issues the same JWT cookies — cart/orders/checkout work identically for Google users

## Implemented (2026-08-25, round 4)
- Nav hotbar now links every section (Shop/Story/Delivery/Club/Manifesto/Source) with an animated hamburger menu on mobile; Google avatar photo shows in the user chip
- Brand story + delivery comparison slide ("Water with a postcode of ice", cold-chain vs regular delivery table incl. charges)
- Settings expanded: currency selector (USD/EUR/GBP/INR, live price conversion site-wide, USD billing note), email notification toggle
- Page-enter landing animation on every page; hero masked reveal now waits for the frost preloader so the logo cracks into the hero
- Wishlist hearts on product cards + detail page; server-backed for signed-in users (GET/POST /api/wishlist), localStorage for guests; Saved waters section on account page
- Welcome email via Emergent managed Resend proxy (from_name "omr", guardrail gate, fire-and-forget with task registry) on register + first Google sign-in
- Cart checkout simplified: 3-step guide row + currency billing note

## Implemented (2026-08-25, round 5)
- Landing animation bug FIXED: preloader and hero reveal were racing on independent timers (glitchy split-screen mid-state); now event-driven — FrostPreloader dispatches "omr:frost", hero masked lines listen and crack in as the overlay lifts, in sync on any load speed
- Order confirmation emails: branded receipt (items, total, track link) fired on payment confirmation (status poll + Stripe webhook); deliverability guard correctly blocks fake mailboxes (verified 202 with real recipient, 422 on demo@omr.com = expected)
- Delivery tracker: 4-step timeline (Packed in ice / On the ice truck / Out for delivery / Delivered) on each paid order, auto-advancing on a compressed demo clock (2/10/30 min), re-render every 30s
- Settings expanded Amazon-style: Region (India/US/UK/Europe) + notification sub-preferences (Order updates, Promotions, Newsletter) alongside theme/language/currency/text size/motion
- Catalog grown to 15 products (9 new: Mint Rush, Berry Frost, Cucumber Chill, Sport Ice, Spring 1.5L, Mini, Alkaline 9.5, Coconut Mist, Volcanic) — all with minerals/ritual detail pages

## Implemented (2026-08-25, round 6)
- "omri" AI spring-keeper: dedicated /ask page (nav link "Ask"), ChatGPT-powered (gpt-5.4-mini via Emergent LLM key), brand-knowledge system prompt (full 15-product catalog, delivery charges, Cold Club, source facts), suggested FAQ chips, chat bubbles with typing state, per-visitor session memory
- Section-transition wipes (animated gradient divider reveal) between every home slide
- Distinct landing animation per page: product detail slides in from right, payment pages scale in, orders/ask rise up, home has the frost crack reveal
- Settings panel hardened with explicit full-height internal scroll

## Implemented (2026-08-25, round 7)
- omri upgrades: answers in the visitor's selected language, letter-by-letter typewriter reveal, brain picker (GPT mini / GPT / Claude Sonnet / Claude Haiku via universal key), sells from chat — recommended waters render as add-to-cart pills under its answers, photo attachments supported in chat
- Object storage (Emergent-managed, universal key): avatar uploads (nav + account page), admin product image management (Change image on detail pages, survives reseed), chat attachments, /gallery brand media page (admin uploads, public viewing, footer link)
- Razorpay UPI/INR checkout: full flow built (order create, checkout.js modal, signature verify, receipt email) — DORMANT until RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET are pasted into backend/.env; UPI button auto-appears in cart once configured
- Twilio SMS: confirmation text on paid orders (Stripe + Razorpay paths) — DORMANT until TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_PHONE set; users save phone on account page
- ElevenLabs voice: /api/ask/speak + listen button on omri answers — DORMANT until ELEVENLABS_API_KEY set
- GET /api/integrations/status reports which optional integrations are live; frontend adapts automatically

## Bugfixes (2026-08-25)
- Chat attachment fix: guests hit a 401 with a misleading error toast when attaching photos to omri. Upload endpoint now allows anonymous chat attachments (avatar/product/gallery still guarded), plus a dedicated "Couldn't attach that photo" error message. Verified: guest attach → preview chip → message with image sent → omri replied with pairing advice.

## Backlog
- P0: none blocking
- P1: true recurring billing via user's own Stripe account; stock/inventory flags
- P2: promo codes, wishlist, real product photography shoot
- Tax mode note: payments run on shared test key (DIY — no tax handling); claimable sandbox unavailable in this region; can revisit on deploy.
