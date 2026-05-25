# Diaspora Growth Pack — 3 Features

Three connected features built on top of the existing Diaspora Mode.

## 1. Diaspora Tiers (SaaS subscriptions)

**Tiers**
- **Basic** — free. Standard transaction fees on gift bookings + FX.
- **Premium Concierge** — €19/month (configurable). Includes:
  - Dedicated WhatsApp concierge line
  - 2 free local agent property inspections / year
  - Priority airport transfer routing for family members
  - Priority support badge

**DB (new tables)**
- `diaspora_subscription_plans` — `code`, `name`, `price_eur`, `price_xof`, `features jsonb`, `inspections_per_year`, `is_active`
- `diaspora_subscriptions` — `user_id`, `plan_code`, `status` (active/canceled/past_due), `current_period_start/end`, `stripe_subscription_id`, `inspections_used_this_year`
- `diaspora_concierge_requests` — `user_id`, `subscription_id`, `request_type` (inspection / concierge / priority_transfer), `status`, `notes`, `assigned_agent_id`

Seed: `basic` (free), `premium` (19 EUR).

**UI**
- New page `/diaspora/membership` with tier comparison + upgrade CTA
- Subscription status badge in Diaspora dashboard
- "Request inspection" / "Request concierge" forms (Premium only)

**Backend**
- Edge function `diaspora-subscribe` — creates Stripe checkout session (uses existing Stripe strategy)
- Stripe webhook handler updates `diaspora_subscriptions.status`

## 2. Embedded Peace-of-Mind Insurance

**DB (new table)**
- `diaspora_insurance_addons` — `diaspora_booking_id`, `transfer_id`, `user_id`, `product_code` (health_evac / roadside), `price_usd`, `price_local`, `currency`, `status` (quoted/active/expired/claimed), `coverage_start`, `coverage_end`, `partner_ref`, `partner_name`

**UI**
- Insurance opt-in card in gift booking & airport transfer checkout
  - "Add $5 Peace of Mind: emergency health evacuation + roadside assistance"
  - Shows in dual currency via `useDiasporaMode`
- "My Insurance" tab in diaspora dashboard

**Backend**
- Edge function `diaspora-insurance-quote` — returns price + product info
- Currently mocks partner integration (AXA Mansard / Sanlam) with `partner_name` field; ready for real API later
- Hooks into existing Realtime tracking for roadside assistance monitoring

## 3. Diaspora Referral Loop

**DB (new tables)**
- `diaspora_referrals` — `referrer_user_id`, `gift_claim_id`, `beneficiary_phone`, `share_token`, `shared_at`, `shares_count`, `signups_attributed`
- `diaspora_thank_you_messages` — `referral_id`, `media_type` (video/text/voice), `media_url`, `message_text`, `created_at`

**Flow**
1. When a gift booking is claimed/checked-in → trigger calls edge function `diaspora-referral-trigger`
2. Edge function sends WhatsApp/SMS via existing `IdentityService.sendSms`:
   > "Your stay was gifted by [Name]. Tap to send a thank-you video: {url}"
3. Beneficiary opens `/thank-you/:token` (public, no auth)
   - 3-step low-data flow: record video / write text → preview → submit
   - Stored in Supabase Storage `thank-you-media` bucket
4. Referrer gets notification + can share to social/WhatsApp; share buttons append `?ref={token}` for attribution

**UI**
- New public page `/thank-you/:token`
- "Thank You Wall" section in diaspora dashboard showing received messages
- Share buttons (WhatsApp, Facebook, X) with prefilled diaspora-network copy

## Technical Notes

- All tables get RLS: owners read/write their own; admins read all.
- Subscription gating via a `useDiasporaSubscription()` hook returning `{ tier, isPremium, inspectionsRemaining }`.
- Reuse existing `StripeStrategy` for subscription checkout; new edge function wraps it for recurring mode.
- Reuse `IdentityService.sendSms` for WhatsApp/SMS dispatch.
- New storage bucket `thank-you-media` (public read, authenticated write with size limits).
- French-first copy across all UI (matches project standard).

## Files (new)

- `src/hooks/useDiasporaSubscription.ts`
- `src/hooks/useDiasporaInsurance.ts`
- `src/hooks/useDiasporaReferral.ts`
- `src/pages/DiasporaMembership.tsx`
- `src/pages/ThankYouCapture.tsx` (public, `/thank-you/:token`)
- `src/components/diaspora/TierComparisonCard.tsx`
- `src/components/diaspora/InsuranceAddon.tsx`
- `src/components/diaspora/ThankYouWall.tsx`
- `supabase/functions/diaspora-subscribe/index.ts`
- `supabase/functions/diaspora-insurance-quote/index.ts`
- `supabase/functions/diaspora-referral-trigger/index.ts`
- 1 migration with all new tables, RLS, seed data, and the storage bucket

## Out of scope (this pass)

- Real insurance partner API integration (mocked, ready to plug in)
- Stripe BYOK keys — assumes existing payment infrastructure
- Native mobile push for thank-you notifications (uses existing SMS/WhatsApp)