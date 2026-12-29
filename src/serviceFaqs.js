/**
 * Builds 5 service-specific, customer-ready FAQs tailored to each service's
 * category, subcategory, duration, service mode, and inclusions.
 */

function getModeAnswer(name, mode) {
  if (mode === 'salon') {
    return `${name} is available exclusively as a Studio Visit at B&H Beauty & Hair Salon (Pocket 1, Mayur Vihar Phase 1, New Delhi) so you get the full studio-grade setup and trained specialist care.`;
  }
  if (mode === 'home') {
    return `${name} is a doorstep Salon-at-Home service. Our verified female B&H beautician arrives on time with the complete sealed kit, sanitized tools, and disposable bed/chair covers.`;
  }
  return `You can book ${name} either in the comfort of your home (Doorstep Salon at Home) or visit our B&H Beauty & Hair Salon Studio in Mayur Vihar Phase 1, New Delhi — simply choose your preferred mode at checkout.`;
}

function getInclusionsAnswer(name, dur, inclusions) {
  const parts = String(inclusions || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const incSummary =
    parts.length > 0
      ? `Key inclusions cover ${parts.slice(0, 5).join(', ')}.`
      : 'It includes sealed branded products, single-use disposable consumables, and complete post-service cleanup.';
  return `The ${name} session takes approximately ${dur} minutes from setup to finish. ${incSummary}`;
}

const SUBCATEGORY_TEMPLATES = {
  waxing: {
    q1: (n) => `Is ${n} painful or harsh on sensitive skin?`,
    a1: (n) =>
      `${n} uses gentle, low-temperature salon formulations designed to grip hair rather than skin, minimizing redness and discomfort while leaving your skin noticeably smoother for 3–4 weeks.`,
    q4: () => `What pre-care and after-care should I follow for waxing?`,
    a4: () =>
      `Ensure hair growth is at least 3–4 mm and avoid heavy body oils or lotions right before your appointment. After waxing, avoid hot showers, sauna, or direct sun for 24 hours and apply soothing aloe gel.`
  },
  facial: {
    q1: (n) => `Which skin types is ${n} suitable for, and how soon does the glow show?`,
    a1: (n) =>
      `${n} is formulated using authentic branded monodose facial kits suitable for normal, dry, combination, and tired dull skin. You will notice an instant clean, hydrated radiance immediately after the session, peaking within 24–48 hours.`,
    q4: () => `What should I avoid before and after a facial?`,
    a4: () =>
      `Avoid using strong retinoids, scrubs, or chemical exfoliants 48 hours before your facial. Afterwards, skip harsh face wash or heavy makeup for 12–24 hours and wear broad-spectrum SPF 50+ when stepping outdoors.`
  },
  'mani-pedi': {
    q1: (n) => `What happens during ${n} and are tools sanitized?`,
    a1: (n) =>
      `${n} covers nail trimming, filing, cuticle care, exfoliating scrub, nourishing massage, and finishing polish or hydrating mask. Every metal tool is freshly sanitized and paired with single-use disposable liners, files, and buffers.`,
    q4: () => `How long do the smooth heels and manicure results last?`,
    a4: () =>
      `Soft, exfoliated skin and neat cuticles typically stay fresh for 2–3 weeks. Applying hand/foot cream at night and wearing comfortable closed/open footwear right after polish helps extend the finish.`
  },
  'salon-hydraglo': {
    q1: (n) => `How is ${n} different from a regular cream facial?`,
    a1: (n) =>
      `${n} combines gentle vortex cleansing and serum infusion to lift dead cells, blackheads, and congestion without painful squeezing—delivering brighter, deeply hydrated glass skin with zero downtime.`,
    q4: () => `Is there any redness or downtime after this express hydra session?`,
    a4: () =>
      `There is zero downtime. Mild pinkness (if any) settles within 30 minutes. Simply keep skin hydrated, avoid retinoids/acids for 48 hours, and apply sunscreen daily.`
  },
  'salon-body-polishing': {
    q1: (n) => `Does ${n} help remove tan and uneven skin texture?`,
    a1: (n) =>
      `Yes! ${n} gently buffs away dead skin cells, surface tan, and dryness across exposed arms, neck, and back, followed by a soothing brightening pack for an even, party-ready finish.`,
    q4: (n) => `When should I book ${n} before an event or party?`,
    a4: () =>
      `Booking 1–2 days before your event gives the best luminous finish. Avoid waxing on the exact same day and apply gentle moisturizer + SPF afterwards.`
  },
  'clean-up': {
    q1: (n) => `When should I choose ${n} instead of a full facial?`,
    a1: (n) =>
      `${n} is ideal for quick monthly pore maintenance, blackhead/whitehead clearing, and removing surface dullness in around 45 minutes—perfect between full facial appointments.`,
    q4: () => `How often should I get a clean-up and what is the after-care?`,
    a4: () =>
      `Getting a clean-up every 2–3 weeks keeps pores clear and balanced. Avoid direct sun exposure and heavy actives for 24 hours post-session and moisturize well.`
  },
  'bleach-dtan-scrub': {
    q1: (n) => `Is ${n} harsh or safe for sensitive Indian skin tones?`,
    a1: (n) =>
      `${n} uses mild, salon-grade D-Tan, scrub, or ammonia-controlled formulations. Our beautician performs a quick patch check before application so you get brighter, tan-free skin without irritation.`,
    q4: () => `Should D-Tan or bleach be done before or after waxing/threading?`,
    a4: (n) =>
      `For facial areas, complete threading or waxing on a separate day or let the beautician sequence them safely. After ${n}, avoid direct sun for 24 hours and apply sunscreen.`
  },
  hair: {
    q1: (n) => `What products are needed and what results can I expect from ${n}?`,
    a1: (n) =>
      `${n} delivers deep scalp relaxation, nourished strands, and smoother texture. For Hair Colour or Henna Application, the beautician applies your preferred shade evenly from root to tip with zero mess.`,
    q4: () => `How should I prepare my hair before the appointment?`,
    a4: () =>
      `For hair spa or scalp massage, clean or lightly oiled hair works well. For colour or henna touch-ups, keep hair dry, detangled, and free of heavy serum or wax.`
  },
  'botox-hair-treatments': {
    q1: (n) => `Does ${n} damage hair or contain harsh formaldehyde?`,
    a1: (n) =>
      `No — ${n} uses formaldehyde-free amino, protein, and collagen-rich formulas that repair split ends, tame frizz, and add mirror-like shine while keeping hair natural and bouncy for 3–5 months.`,
    q4: () => `What shampoo and care routine is recommended after hair botox/keratin?`,
    a4: () =>
      `Switch to a sulfate-free and paraben-free shampoo & conditioner to lock in the protein treatment longer, and avoid swimming in chlorinated water or tying wet hair tightly.`
  },
  'threading-face-wax': {
    q1: (n) => `Is ${n} safe for delicate facial skin around brows and upper lips?`,
    a1: (n) =>
      `Yes! ${n} uses either 100% organic cotton thread or gentle low-temperature bean peel-off wax specifically crafted for facial zones, followed by calming aloe/rose gel to soothe pores immediately.`,
    q4: () => `What care should I take right after facial threading or face wax?`,
    a4: () =>
      `Avoid touching the area frequently, applying heavy makeup, or using scrubs/vitamin-C serums for 12–24 hours to prevent any post-wax bumps.`
  },
  'insta-light-pack': {
    q1: (n) => `How many sessions of ${n} are needed for visible brightening?`,
    a1: (n) =>
      `${n} gently exfoliates dead buildup and lightens dark patches from the very first session. For stubborn darkness from friction or shaving, repeating every 2–3 weeks gives progressive brightening.`,
    q4: () => `Are there any precautions after an Insta Light brightening pack?`,
    a4: () =>
      `Avoid deodorant sprays or harsh scrubbing on treated underarms, neck, elbows, or knees for 24 hours, and keep the area moisturized.`
  },
  spa: {
    q1: (n) => `Can the massage pressure and oil warmth be customized during ${n}?`,
    a1: (n) =>
      `Absolutely. Before starting ${n}, our trained female therapist checks your preferred pressure (gentle, medium, or deep tissue) and warm essential oil blend so you experience complete relaxation.`,
    q4: () => `What setup do I need at home for a luxury spa session?`,
    a4: () =>
      `You only need a quiet, comfortable room space. Our therapist brings aromatic oils, hot-stone/poultice tools (as included), and disposable sheets. Drink plenty of water afterwards to flush toxins.`
  },
  'hydraglo-facial': {
    q1: (n) => `How does ${n} give glass-skin glow without downtime?`,
    a1: (n) =>
      `${n} uses multi-stage hydro-dermabrasion, painless vortex suction, ultrasonic serum infusion, cryo-hammer cooling, and LED phototherapy to deeply hydrate and brighten skin immediately with zero recovery time.`,
    q4: () => `How often should I book a HydraGlo or clinical facial?`,
    a4: () =>
      `Once every 3–4 weeks keeps pores clear and hydration boosted. Avoid active acids/retinoids for 48 hours before and after, and apply SPF 50+ daily.`
  },
  laser: {
    q1: (n) => `Is ${n} painless and safe for Indian skin tones?`,
    a1: (n) =>
      `Yes — our ice-cooled triple-wavelength diode & clinical laser technology targets follicles or pigmentation safely on Indian skin tones with minimal warmth and built-in sapphire cooling comfort.`,
    q4: () => `How should I prepare before a laser session and how many sessions are typical?`,
    a4: () =>
      `Shave (do not wax or epilate) the target area 24 hours before your laser appointment, avoid direct tanning, and use SPF post-session. Most clients see 80–90% permanent reduction over 6–8 spaced sessions.`
  },
  'body-polishing': {
    q1: (n) => `What is the difference between ${n} and regular scrubbing?`,
    a1: (n) =>
      `${n} goes beyond simple exfoliation—combining tan-removing polish, botanical oils, brightening cream massage, and nourishing radiance masks to leave full body skin silky, hydrated, and noticeably glowing.`,
    q4: () => `When is the best time to book body polishing before a wedding or party?`,
    a4: (n) =>
      `Schedule ${n} 2–3 days before a wedding function or party (and at least 24 hours after waxing) for maximum bridal sheen and softness.`
  },
  'body-toning': {
    q1: (n) => `Does ${n} involve any surgery or injections?`,
    a1: (n) =>
      `Not at all. ${n} is 100% non-invasive, combining lymphatic sculpting massage, herbal detox/thermal wraps, and contouring serums to reduce water retention, tighten skin, and support inch loss naturally.`,
    q4: () => `How many sessions help achieve visible toning results?`,
    a4: () =>
      `While you will feel lighter and firmer after session 1, a series of 4–6 weekly sessions paired with good hydration and light movement yields the best visible inch-loss and firming results.`
  },
  makeup: {
    q1: (n) => `Which makeup brands are used in ${n} and how long does it stay?`,
    a1: (n) =>
      `${n} uses 100% authentic luxury brands (such as MAC, Huda Beauty, NARS, Forever52 & Temptu Airbrush where specified) with waterproof, sweat-resistant setting for 12–16 hours of camera-ready glam.`,
    q4: () => `Are lashes, hair styling, and saree/dupatta draping included?`,
    a4: () =>
      `Please check the inclusions list above — our bridal, engagement, and party packages detail hair styling, false lashes, and saree/dupatta pinning, and add-ons can be customized to match your outfit and jewelry.`
  }
};

function resolveTemplateGroup(catSlug, subSlug) {
  if (SUBCATEGORY_TEMPLATES[subSlug]) return SUBCATEGORY_TEMPLATES[subSlug];
  if (SUBCATEGORY_TEMPLATES[catSlug]) return SUBCATEGORY_TEMPLATES[catSlug];
  return SUBCATEGORY_TEMPLATES.facial;
}

export function buildDefaultServiceFaqs(service = {}) {
  const name = String(service.name || 'this service').trim();
  const catSlug = String(service.category_slug || '').trim();
  const subSlug = String(service.subcategory_slug || '').trim();
  const dur = Number(service.duration_mins || 45);
  const mode = service.service_mode || 'both';
  const isPkg = Boolean(Number(service.is_package || 0));

  const tpl = resolveTemplateGroup(catSlug, subSlug);

  const q1 = isPkg
    ? `What makes the ${name} package better than booking individually?`
    : tpl.q1(name);
  const a1 = isPkg
    ? `${name} bundles our top-rated salon treatments into one coordinated ${dur}-minute session at a special combo discount, ensuring smooth sequencing and maximum savings.`
    : tpl.a1(name);

  return [
    { question: q1, answer: a1 },
    {
      question: `How long does ${name} take and what is included?`,
      answer: getInclusionsAnswer(name, dur, service.inclusions)
    },
    {
      question: `Is ${name} available at home or at the B&H Salon Studio?`,
      answer: getModeAnswer(name, mode)
    },
    {
      question: tpl.q4(name),
      answer: tpl.a4(name)
    },
    {
      question: `What hygiene standards & rescheduling policy apply to ${name}?`,
      answer: `Every appointment uses a sealed single-use hygiene kit, freshly sanitized tools, and a background-verified trained female B&H expert. Need to change your slot? You can reschedule or cancel easily before your appointment from My Bookings.`
    }
  ];
}
