# Trust, Safety & Fraud Suite

This is a large initiative spanning fraud detection, identity verification, and traveler safety. I'll ship it in 3 phases so each one is reviewable and functional. Confirm the plan (or trim phases) and I'll start with Phase 1.

## Phase 1 — Fraud & Risk Engine (Sift-style)

**Database (new tables)**
- `risk_signals` — every event scored (login, booking, payout, listing change) with feature vector + score 0–100
- `device_fingerprints` — extends `known_devices` with hash, IP ASN, GPU, audio, fonts, suspected emulator/VPN flags
- `image_hashes` — perceptual hash (pHash) of every property/listing image to detect duplicates across hosts
- `pricing_baselines` — rolling median price by city/type; flag listings >3σ from baseline
- `velocity_counters` — per-user/IP counters (bookings/hr, signups/IP/day, payout requests/week)
- `payout_reviews` — payouts queued for manual review when risk > threshold
- `fraud_rules` — admin-tunable rules (threshold, action: allow/review/block)

**Edge functions**
- `risk-score` — central scorer; receives event, returns score + decision (allow/challenge/block)
- `image-dedup` — pHash on upload, queries Postgres for collisions
- `pricing-anomaly` — nightly cron updates baselines, flags outliers
- `payout-monitor` — checks new bookings on host, KYC status, dispute rate, geo-mismatch
- `turnstile-verify` — server-side validation of Cloudflare Turnstile tokens

**Client**
- `<TurnstileWidget>` on signup, login (after 2 fails), booking, payout request
- `useRiskScore()` hook reports session events
- Enhanced `useDeviceFingerprint` with FingerprintJS-style entropy (canvas, audio, WebGL, fonts)
- Admin `/admin/fraud` console: live risk feed, rule editor, payout review queue

**Secrets needed**: `TURNSTILE_SITE_KEY` (public, in code), `TURNSTILE_SECRET_KEY`

## Phase 2 — Identity Verification (OCR + Face Match)

**Storage bucket**: `identity-documents` (private, signed URLs only)

**Edge functions**
- `id-ocr` — uses Lovable AI (`google/gemini-2.5-pro` vision) to extract MRZ/fields from passport/national ID; validates checksums
- `face-compare` — extracts face embedding from ID + selfie via Gemini vision, returns similarity score
- `kyc-decide` — combines OCR confidence + face match + risk score → verified / review / rejected

**Tables**
- Extend `id_verifications` with `mrz_data`, `ocr_confidence`, `face_match_score`, `liveness_score`
- `kyc_review_queue` for borderline cases

**Client**
- `<IDCaptureFlow>` — guided capture (front, back, selfie with liveness prompt: blink/turn)
- Status timeline shown to user
- Admin review UI in `/admin/verifications` (extends existing page)

## Phase 3 — Traveler Safety Suite

**Tables**
- `emergency_contacts` — user's trusted contacts (name, phone, relationship, notify_on_sos)
- `embassy_directory` — seeded list of embassies for 7 WA countries × major source countries
- `trip_shares` — live location share tokens (TTL, recipient list)
- `safe_zones` — curated safe areas (police, hospitals, hotels) with geo
- `sos_events` — every SOS press logged with location, recipients notified
- `ride_preferences` — `women_only_driver`, language, accessibility

**Edge functions**
- `sos-dispatch` — sends SMS + WhatsApp + push to contacts + nearest embassy + Wezon ops
- `trip-share-broadcast` — pushes location updates via Realtime to share recipients
- `safe-zone-recommend` — given lat/lng, returns nearest safe zones + risk overlay

**Client pages/components**
- Enhance existing `<SOSButton>` — countdown, hold-to-cancel, sends GPS
- `/safety` page hub:
  - Emergency contacts manager
  - Embassy directory with one-tap call
  - Live trip sharing toggle + share link
  - Safe zone map overlay
- Ride booking flow gets a "Women-only driver" toggle (filters drivers with `gender=female` + `accepts_women_only=true`)

## Tech Notes

- Turnstile chosen over reCAPTCHA: lower friction, privacy-first, free.
- All ML inference uses Lovable AI (no extra keys needed for OCR/face).
- pHash via `blockhash-core` (pure JS, runs in edge function).
- Realtime trip sharing uses Supabase Realtime channels with TTL'd RLS.
- Diaspora/tourist women-only filter respects local driver opt-in (we don't infer gender; drivers self-declare in profile).

## Open Questions

1. **Face match model** — Gemini Vision is fast but not specialized. Acceptable for MVP, or do you want me to wire a dedicated provider (AWS Rekognition / Azure Face) later? Defaulting to Gemini.
2. **Turnstile keys** — I'll request them after you approve Phase 1 (need a Cloudflare account, free).
3. **Ship order** — proceed Phase 1 → 2 → 3, or prioritize differently (e.g. Safety first since user-visible)?

Reply with **"go"** to start Phase 1, or tell me which phase to start with.
