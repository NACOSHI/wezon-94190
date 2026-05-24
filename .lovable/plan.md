# Wezon — Voice, Pricing, Cleaning, Restaurants & Infra Plan

This is a large, multi-domain request. I'll ship in **5 phases**, each independently usable. Approve all-at-once or pick which phases to start with.

---

## Phase A — Image Dedup + Pricing Anomaly Alerts
**(Builds on existing `image_hashes` + `pricing_baselines` work — finishes the loop.)**

1. **Property upload pHash gate**
   - Wire `HostImageUpload.tsx` to call `image-dedup` edge function on every photo before save.
   - Show inline warning + block submission if Hamming distance ≤ 6 against another host's listing (allow same host re-use).
   - Admin override panel inside `/admin/fraud` → "Image Collisions" tab.

2. **Abnormal pricing detection**
   - New edge function `pricing-anomaly`: for each property, compute z-score of `price_per_night` vs rolling 30-day baseline grouped by `(city, property_type)`.
   - New table `pricing_baselines` (city, type, mean, stddev, sample_size, computed_at) — refreshed nightly via `pg_cron`.
   - New table `pricing_alerts` (property_id, z_score, baseline_mean, severity, status).
   - Alert thresholds: |z|>2 = warn, |z|>3 = block-listing-until-reviewed.
   - Surface in `PricingRulesManager.tsx` (host-facing nudge: "Your price is 3.2× the city avg") + `/admin/fraud` "Pricing Outliers" tab.

---

## Phase B — Voice & AI Booking Suite
Languages prioritized: **Ewe, Hausa, Twi, Fon** + French/English fallback.

1. **Speech-to-booking flow**
   - New edge function `voice-to-booking`: accepts audio blob → Gemini 2.5 Pro (multimodal audio) → extracts `{intent, city, dates, guests, budget}` JSON → returns prefilled booking draft.
   - Frontend: `<VoiceBookingButton>` component (mic + waveform), drops into `GlobalSearchBar` and `PropertyBookingDialog`.

2. **Voice search in local languages**
   - Same pipeline as above but routes result into `SearchContext` (no booking commit).
   - Language auto-detection; if confidence low, ask user to confirm transcript before searching.

3. **WhatsApp voice booking**
   - Extend existing `WhatsAppBooking.tsx` flow: when user sends a voice note via WhatsApp Cloud API webhook → new edge function `whatsapp-voice-handler` downloads audio → reuses `voice-to-booking` → replies with bookable link.
   - Requires: `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` (will request via add_secret in Phase B kickoff).

4. **AI call assistant**
   - Twilio `<Stream>` webhook → bidirectional audio to Gemini Live → handles inbound calls in local languages, books via same backend.
   - New edge function `call-assistant-twiml` returning TwiML.
   - Requires: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`.

---

## Phase C — Dynamic Pricing Engine v2
Extends existing `calculate-dynamic-price`.

1. **Event-based pricing** — already partially wired via `local_events`; add UI in `LocalEventsManager` for impact heatmap.
2. **Seasonal demand** — new `demand_curves` table (city × month × demand_index); nightly job recomputes from booking history.
3. **Airport surge detection** — new edge function `airport-surge-monitor` polls airport_transfers volume; when arrivals in next 7d > 1.5× baseline for an airport_code, applies surge multiplier to nearby properties (radius 25km).
4. **Occupancy optimization** — pricing function reads `bookings` 30d-forward occupancy %; auto-suggests price adjustments to host (not auto-applied) via `pricing_suggestions` table + dashboard widget.

---

## Phase D — Smart Cleaning Dispatch v2

1. **AI scheduling** — `cleaning-ai-dispatch` edge function: solves cleaner-to-job assignment using nearest-cleaner + rating + availability; runs on `cleaning_schedules` insert trigger.
2. **Route optimization** — Mapbox Optimization API (already have `MAPBOX_PUBLIC_TOKEN`) clusters daily jobs per cleaner into optimal routes; surfaces in new `CleanerRouteMap` component.
3. **Cleaner rating system** — extend `community_reviews` with `entity_type='cleaner'`; add post-clean rating prompt to host dashboard.
4. **Auto-photo inspection** — cleaner uploads before/after photos → Gemini Vision compares → produces `cleanliness_score` + flag list (stored in `cleaning_inspections`).
5. **Inventory tracking** — new `property_inventory` table (item, qty, threshold); cleaner marks consumed items; auto-alert host when below threshold.

---

## Phase E — Restaurant Social & Diaspora Features

1. **Chef livestreams via host's social media** — new `chef_livestreams` table (restaurant_id, platform: youtube/instagram/tiktok/facebook, stream_url, scheduled_at). Embed live player in `RestaurantCard`. No streaming infra — we just aggregate.
2. **Local dish discovery** — new `local_dishes` table (name, region, ingredients, restaurants[]); `/dishes` page with country filter.
3. **AI food recommendations** — `food-recommend` edge function: takes user history + location + diet → Gemini → returns ranked dishes/restaurants. Widget on `Restaurants.tsx`.
4. **Food influencer integration** — `food_influencers` table; influencers can claim a profile, tag restaurants in posts (Instagram oEmbed), earn affiliate cut on bookings.
5. **Diaspora "send meals home"** — extends `diaspora_bookings`: new `meal_gift` flag → booker pays, beneficiary receives meal code redeemable at partner restaurant. Reuses `diaspora_claim_codes` infra.

---

## Phase F — Infrastructure Recommendations
These are **ops decisions**, not code I can ship without external accounts. I'll prep integration code for each but you'll need to provide keys/DNS:

| Tool | What I'll do | What you provide |
|---|---|---|
| **Cloudflare CDN + WAF** | Document DNS cutover; add `cf-connecting-ip` to firewall logs | Cloudflare account, point DNS |
| **Sentry** | Add `@sentry/react` + edge function error capture | `SENTRY_DSN` |
| **PostHog** | Add SDK with auto-capture + feature flags hook | `POSTHOG_API_KEY` |
| **Resend** | Wire transactional email scaffold (booking confirms, payouts) | `RESEND_API_KEY` + verified domain |
| **Twilio SMS fallback** | Wire fallback when Mixx SMS fails | `TWILIO_*` (shared with Phase B) |
| **ClickHouse** | Add async event forwarder edge function | ClickHouse Cloud creds |

---

## Recommended ship order
**A → C → D → B → E → F**
Rationale: A & C are pure backend/UI on existing schemas (zero new secrets, ships today). D needs Mapbox (already have). B & E need new external keys. F is ops.

## Open questions before I start
1. **Confirm ship order** above, or different priority?
2. **Phase B keys**: ready to add WhatsApp Cloud API + Twilio creds, or defer Phase B?
3. **Phase F**: which infra tools do you want now vs later? (Sentry + PostHog + Resend are quick wins.)
4. **Voice languages**: Gemini handles Ewe/Twi/Hausa/Fon variably — OK to fall back to French transcript when confidence < 70%?

Reply with answers (or just "proceed all, defer keys until needed") and I'll start with Phase A immediately.