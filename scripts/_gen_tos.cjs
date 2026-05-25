const { jsPDF } = require('jspdf');
const fs = require('fs');
const doc = new jsPDF({ unit: 'pt', format: 'a4' });
const margin = 50;
const width = doc.internal.pageSize.getWidth() - margin*2;
let y = margin;
const line = (txt, opts={}) => {
  const { size=10, bold=false, gap=4 } = opts;
  doc.setFontSize(size);
  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  const lines = doc.splitTextToSize(txt, width);
  lines.forEach(l => {
    if (y > 780) { doc.addPage(); y = margin; }
    doc.text(l, margin, y);
    y += size + gap;
  });
  y += gap;
};

line('WEZON SUPER-APP', { size: 18, bold: true });
line('Terms of Service & Integrated Policy Framework', { size: 13, bold: true });
line('Version v2.0_May2026 — Last Updated: May 2026', { size: 9 });
y += 10;

const sections = [
  ['1. ACCEPTANCE & ELECTRONIC SIGNATURE',
   'By downloading the WEZON application, registering an account, subscribing to WEZON Prime Diaspora Tiers, or booking any service, you (the "User," "Guest," "Host," or "Diaspora Sponsor") explicitly enter into a binding legal agreement with WEZON SAS, governed by the laws of Togo and the OHADA Uniform Acts. Clicking "Accept All & Sign" constitutes a qualified electronic signature under eIDAS and the OHADA Uniform Act on Electronic Commerce.'],
  ['2. PLATFORM ROLE — INTERMEDIARY ONLY',
   'WEZON acts solely as a technology platform and payment facilitator connecting Guests, Hosts, Drivers, Cleaners, Chefs, Agents and third-party service providers. WEZON is NOT a hotelier, carrier, insurer, restaurateur, medical provider, or transport operator. All services are rendered by independent third parties.'],
  ['3. PREMIUM CONCIERGE & VIP TIER',
   'Premium Concierge and VIP services (private jets, chefs, luxury vehicles, security escorts) are coordinated by WEZON but delivered by vetted third-party operators. Pricing ranges 15–30 EUR/month for Diaspora Premium and may change with 30 days notice. WEZON guarantees coordination quality but NOT the physical safety, punctuality, or asset integrity of underlying providers.'],
  ['4. INSURANCE — STRICT SEPARATION OF LIABILITY',
   'WEZON COVERS: platform availability, payment processing security (PCI-DSS), data protection (RGPD/Loi Informatique), booking transaction integrity, customer service mediation, anti-fraud monitoring, and a goodwill compensation fund capped at 100 EUR per incident.\n\nTHIRD-PARTY INSURERS COVER (AXA Mansard / Sanlam / partner underwriters): bodily injury, medical evacuation, property damage, vehicle accident, theft, trip cancellation, force majeure, civil liability of Host or Driver, and any physical-world claim. The User must file claims directly with the named insurer using the policy number issued at booking confirmation. WEZON is NOT a co-insurer, reinsurer, or claims adjuster.'],
  ['5. LIABILITY CAP',
   'To the maximum extent permitted by law, WEZON\'s total aggregate liability for any and all claims arising from your use of the platform is capped at the LOWER of: (a) total fees collected by WEZON from you in the 12 months preceding the claim, or (b) 100 EUR. This cap applies cumulatively across all theories of liability.'],
  ['6. DIASPORA SPONSORS — JOINT & SEVERAL LIABILITY',
   'Diaspora Sponsors booking on behalf of beneficiaries in West Africa accept joint and several liability for the beneficiary\'s conduct, payment obligations, property damage, and compliance with Host rules.'],
  ['7. CAR RENTALS, TRANSFERS, EXPERIENCES',
   'Minimum 5-day lead time for car rentals. Mandatory drop-off location. Driver / Host carries primary insurance; WEZON\'s coverage is strictly secondary and capped per Section 5. Airport transfers, restaurants, cleaning, donations and AI travel assistance are facilitated as-is without warranty of fitness for purpose.'],
  ['8. PAYMENTS & REFUNDS',
   'Funds are debited only after Host acceptance (72h window or auto-refund). Payouts to Hosts occur ~7 days after service completion. Service fees apply after the first 3 months of free use. Traveler service fees are non-refundable on cancellation. Mobile Money (T-Money/Mixx by YAS, Flooz, Orange Money, MTN MoMo), Stripe, and Crypto are supported.'],
  ['9. SOS & EMERGENCY',
   'The in-app SOS button is a convenience tool that displays the User\'s saved emergency contacts, the Host\'s declared emergency number (when an active booking exists), and local authority numbers (police, fire, medical) for the User\'s current country. WEZON does NOT dispatch emergency services and bears no liability for response time or outcome.'],
  ['10. PROHIBITED CONDUCT',
   'Off-platform transactions, identity fraud, discrimination, listing manipulation, fake reviews, scraping, reverse engineering, and circumvention of the Anti-Tracking Shield are strictly forbidden and may result in immediate account termination and legal action.'],
  ['11. LIVING DOCUMENT — CONTINUOUS UPDATES',
   'These Terms are a LIVING document. Each new service added to the WEZON ecosystem (new payment rails, new verticals, new insurance partners, new jurisdictions) triggers a new version. Material changes are notified by in-app banner, email and push. Continued use 30 days after publication constitutes acceptance of the new version.'],
  ['12. DISPUTE RESOLUTION',
   'Mandatory pre-litigation mediation through WEZON Customer Care (info@wezon.co). Unresolved disputes are submitted to binding arbitration before the CCJA-OHADA (Common Court of Justice and Arbitration). User explicitly waives any right to class action, collective action, or jury trial. Governing law: Republic of Togo.'],
  ['13. DATA & PRIVACY',
   'Personal data is processed per RGPD and Togolese Loi n°2019-014. Anti-Tracking Shield blocks 30+ trackers by default. Signed URLs expire after 1 hour. Users may export or delete their data via Settings.'],
  ['14. CONTACT',
   'WEZON SAS — info@wezon.co — wezon.co — Lomé, Togo.'],
];

sections.forEach(([h, b]) => {
  line(h, { size: 11, bold: true });
  b.split('\n\n').forEach(p => line(p, { size: 10 }));
  y += 6;
});

line('© ' + new Date().getFullYear() + ' WEZON SAS — All rights reserved. Signing this document creates a legally binding electronic agreement.', { size: 8 });

doc.save('public/legal/WEZON_Terms_of_Service_v2.pdf');
console.log('OK');
