import { buildDefaultServiceFaqs } from './serviceFaqs.js';
import { getTemplatesForService, INDIAN_NAMES } from './seedServiceReviews.js';

export const GUIDE_URLS = {
  bridal_makeup_app: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449980/bnh-guide/bridal_makeup_app.jpg',
  bridal_portrait: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449981/bnh-guide/bridal_portrait.jpg',
  bridal_glow_crimson: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449982/bnh-guide/bridal_glow_crimson.jpg',
  luxury_beauty_crimson: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449983/bnh-guide/luxury_beauty_crimson.jpg',
  makeup_highlighter: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449984/bnh-guide/makeup_highlighter.jpg',
  party_engagement_glam: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449985/bnh-guide/party_engagement_glam.jpg',
  party_makeup_shimmer: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449986/bnh-guide/party_makeup_shimmer.jpg',
  haircut_sectioning: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449988/bnh-guide/haircut_sectioning.jpg',
  blowdry_styling: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449989/bnh-guide/blowdry_styling.jpg',
  hair_spa_massage: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449990/bnh-guide/hair_spa_massage.jpg',
  hair_botox_keratin: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449991/bnh-guide/hair_botox_keratin.jpg',
  hair_coloring_foil: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449992/bnh-guide/hair_coloring_foil.jpg',
  glossy_balayage: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449993/bnh-guide/glossy_balayage.jpg',
  nail_extensions_uv: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449994/bnh-guide/nail_extensions_uv.jpg',
  manicure_soak: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449995/bnh-guide/manicure_soak.jpg',
  manipedi_hands_feet: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449996/bnh-guide/manipedi_hands_feet.jpg',
  pedicure_soak_massage: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449998/bnh-guide/pedicure_soak_massage.jpg',
  hygienic_honey_wax: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798449999/bnh-guide/hygienic_honey_wax.jpg',
  waxing_session: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798450000/bnh-guide/waxing_session.jpg',
  body_polishing_oil: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798450001/bnh-guide/body_polishing_oil.jpg',
  body_polishing_hero: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798450002/bnh-guide/body_polishing_hero.jpg',
  hydraglo_facial: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798450003/bnh-guide/hydraglo_facial.jpg',
  hydraglo_hero: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798450004/bnh-guide/hydraglo_hero.jpg',
  hydraglo_campaign: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798450004/bnh-guide/hydraglo_campaign.jpg',
  spa_massage_hero: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1798450005/bnh-guide/spa_massage_hero.jpg',
};

export const SALON_GUIDE_SUBCATEGORIES = [
  { name: 'Makeup', slug: 'salon-makeup', sort_order: 2, image: GUIDE_URLS.bridal_makeup_app },
  { name: 'Hair Cut & Styling', slug: 'hair-cut-styling', sort_order: 6, image: GUIDE_URLS.haircut_sectioning },
  { name: 'Hair Spa', slug: 'hair-spa', sort_order: 7, image: GUIDE_URLS.hair_spa_massage },
  { name: 'Hair Color', slug: 'hair-color', sort_order: 8, image: GUIDE_URLS.hair_coloring_foil },
  { name: 'Nails', slug: 'salon-nails', sort_order: 9, image: GUIDE_URLS.nail_extensions_uv },
];

const withStepImages = (steps, images) =>
  steps.map((step, idx) => ({
    ...step,
    image: step.image || images[idx % images.length],
  }));

export const SALON_GUIDE_SERVICES = [
  // ── 1. MAKEUP ─────────────────────────────────────────────────────────
  {
    subcategory_slug: 'salon-makeup',
    faqCategorySlug: 'makeup',
    name: 'Party Makeup',
    slug: 'guide-party-makeup',
    price: 1999,
    duration_mins: 60,
    rating: 4.9,
    reviews_count: 1680,
    badge: 'Most Booked',
    service_mode: 'At Salon / At Home',
    description: 'Birthday, reception ya function ke liye trendy, glam look (Approx. 45–75 min).',
    inclusions: 'Skin prep + long-stay base + eye makeup & lashes + blush, contour & lips + setting spray',
    image: GUIDE_URLS.party_makeup_shimmer,
    gallery_images: [
      GUIDE_URLS.party_makeup_shimmer,
      GUIDE_URLS.party_engagement_glam,
      GUIDE_URLS.makeup_highlighter,
    ],
    overview_text:
      'Har occasion ke liye alag look, skin type aur outfit ke hisaab se tailored Party Makeup (Approx. 45–75 min). Birthday, cocktail, reception ya family function ke liye camera-friendly aur long-lasting finish.',
    overview_images: [GUIDE_URLS.party_engagement_glam, GUIDE_URLS.makeup_highlighter],
    procedure_steps: withStepImages(
      [
        { title: '1. Consultation', description: 'Outfit, skin type aur pasand ka look samajhna.', duration: '5–10 mins' },
        { title: '2. Skin prep', description: 'Face cleanse, toner, moisturiser aur primer.', duration: '10 mins' },
        { title: '3. Base', description: 'Colour corrector, foundation, concealer aur compact.', duration: '15 mins' },
        { title: '4. Eye makeup', description: 'Eyeshadow, eyeliner, mascara, zarurat ho to lashes.', duration: '15 mins' },
        { title: '5. Blush aur lips', description: 'Contour, blush, highlighter, lip liner aur lipstick.', duration: '10 mins' },
        { title: '6. Finishing', description: 'Setting spray aur final touch-up.', duration: '5 mins' },
      ],
      [GUIDE_URLS.makeup_highlighter, GUIDE_URLS.hydraglo_facial, GUIDE_URLS.bridal_makeup_app, GUIDE_URLS.party_makeup_shimmer, GUIDE_URLS.party_engagement_glam, GUIDE_URLS.luxury_beauty_crimson]
    ),
    benefits: [
      'Outfit aur lighting ke hisaab se customised glam look',
      'Sweat-resistant primer aur setting spray se long hold',
      'Sealed, clean brushes aur branded skin-safe cosmetics',
    ],
    products_used: ['Hydrating Toner & Primer', 'HD Colour Corrector & Foundation', 'Faux Mink Lashes & Setting Spray'],
    suitable_for: 'Birthday parties, receptions, sangeet, festive evenings & family functions',
    before_care: ['Appointment se pehle chehra clean aur moisturised rakhein.', 'Agar sensitive skin hai to consultation step me zaroor batayein.'],
    after_care: ['Makeup remove karne ke liye gentle micellar water ya cleansing balm use karein.', 'Sone se pehle double-cleanse karke light night cream lagayein.'],
  },
  {
    subcategory_slug: 'salon-makeup',
    faqCategorySlug: 'makeup',
    name: 'Bridal Makeup',
    slug: 'guide-bridal-makeup',
    price: 11999,
    duration_mins: 210,
    rating: 4.9,
    reviews_count: 1940,
    badge: 'Bridal Signature',
    service_mode: 'At Salon / Venue',
    description: 'Shaadi ke din ke liye long-lasting, complete bridal look with hairstyling, draping & jewellery setting (Approx. 2.5–4 ghante).',
    inclusions: 'Pre-bridal consultation + waterproof base + bridal eyes & lashes + bun/open hairstyle + dupatta/saree draping & jewellery setting',
    image: GUIDE_URLS.bridal_makeup_app,
    gallery_images: [
      GUIDE_URLS.bridal_makeup_app,
      GUIDE_URLS.bridal_portrait,
      GUIDE_URLS.bridal_glow_crimson,
    ],
    overview_text:
      'Shaadi ke din ke liye long-lasting, sweat-proof aur waterproof complete Bridal Makeup package (Approx. 2.5–4 ghante). Isme bridal hairstyling (bun ya open style, flowers & accessories) aur complete dupatta/saree draping & jewellery setting shamil hai.',
    overview_images: [GUIDE_URLS.bridal_portrait, GUIDE_URLS.bridal_glow_crimson],
    procedure_steps: withStepImages(
      [
        { title: '1. Trial aur consultation', description: 'Lehenga, jewellery aur theme dekh kar look final karna.', duration: '20 mins' },
        { title: '2. Skin prep', description: 'Face cleanse, toner, moisturiser aur primer.', duration: '20 mins' },
        { title: '3. Long-wear base', description: 'Waterproof base, correction aur concealing.', duration: '35 mins' },
        { title: '4. Bridal eyes', description: 'Detailed eyeshadow, liner aur eyelashes.', duration: '35 mins' },
        { title: '5. Cheeks aur lips', description: 'Contour, blush, highlight aur long-stay lipstick.', duration: '20 mins' },
        { title: '6. Hairstyle', description: 'Bridal bun ya open style, flowers aur accessories.', duration: '45 mins' },
        { title: '7. Draping aur jewellery', description: 'Dupatta/saree setting, jewellery lagana, final check.', duration: '30 mins' },
      ],
      [GUIDE_URLS.makeup_highlighter, GUIDE_URLS.hydraglo_facial, GUIDE_URLS.bridal_makeup_app, GUIDE_URLS.bridal_portrait, GUIDE_URLS.bridal_glow_crimson, GUIDE_URLS.blowdry_styling, GUIDE_URLS.luxury_beauty_crimson]
    ),
    benefits: [
      'Complete bridal transformation: makeup, hairstyle, flowers, dupatta draping & jewellery setting',
      'Waterproof & tear-resistant long-wear base jo 14+ ghante fresh rahe',
      'HD camera-ready blending bina cakey ya grey cast ke',
    ],
    products_used: ['International Waterproof Base & Primers', 'Bridal Faux Mink Lashes', 'Fresh Floral Pins & Heavy-Duty Draping Kit'],
    suitable_for: 'Wedding day brides looking for timeless traditional ya modern royal bridal glam',
    before_care: ['Shaadi se kam se kam 2–4 hafte pehle trial karwayein.', 'Wedding day par front-open/buttoned outfit pehen kar aayein taaki hair & makeup kharab na ho.'],
    after_care: ['Double cleansing balm se makeup gently dissolve karein.', 'Raat ko hydrating barrier serum ya sheet mask lagayein.'],
  },
  {
    subcategory_slug: 'salon-makeup',
    faqCategorySlug: 'makeup',
    name: 'HD Makeup',
    slug: 'guide-hd-makeup',
    price: 3999,
    duration_mins: 90,
    rating: 4.9,
    reviews_count: 1520,
    badge: 'Bestseller',
    service_mode: 'At Salon / At Home',
    description: 'High-definition products se natural, skin-like camera-friendly finish (Approx. 1–2 ghante).',
    inclusions: 'Skin prep + undertone HD shade match + sheer layered foundation + soft cream blending + camera-light HD setting',
    image: GUIDE_URLS.makeup_highlighter,
    gallery_images: [
      GUIDE_URLS.makeup_highlighter,
      GUIDE_URLS.party_engagement_glam,
      GUIDE_URLS.hydraglo_hero,
    ],
    overview_text:
      'High-definition products se natural, flashback-free aur camera-friendly finish (Approx. 1–2 ghante). Halki thin layers se skin real aur luminous dikhti hai, close-up HD photos aur video shoots ke liye best.',
    overview_images: [GUIDE_URLS.makeup_highlighter, GUIDE_URLS.party_makeup_shimmer],
    procedure_steps: withStepImages(
      [
        { title: '1. Skin prep', description: 'Face cleanse, toner, moisturiser aur primer.', duration: '15 mins' },
        { title: '2. Shade matching', description: 'Skin tone aur undertone ke hisaab se HD shade.', duration: '10 mins' },
        { title: '3. Thin layering', description: 'Halki layers me foundation, damp sponge/brush se blend.', duration: '25 mins' },
        { title: '4. Eyes, cheeks, lips', description: 'Soft blending, cream products.', duration: '25 mins' },
        { title: '5. HD setting', description: 'Fine powder aur setting spray, camera light me check.', duration: '15 mins' },
      ],
      [GUIDE_URLS.hydraglo_facial, GUIDE_URLS.makeup_highlighter, GUIDE_URLS.bridal_makeup_app, GUIDE_URLS.party_engagement_glam, GUIDE_URLS.party_makeup_shimmer]
    ),
    benefits: [
      'Zero flashback — flash photography aur 4K video me natural glow',
      'Breathable thin layers jo pores ya fine lines me settle nahi hoti',
      'Warm, cool aur neutral undertones ke hisaab se exact shade matching',
    ],
    products_used: ['Micro-Milled HD Translucent Powder', 'Silicone-Free Dewy HD Foundation', 'Cream Blush & Soft-Focus Setting Spray'],
    suitable_for: 'Pre-wedding shoots, roka, haldi, mehndi & guests wanting natural glass-skin HD finish',
    before_care: ['1 night pehle mild exfoliation aur proper sleep lein.', 'Daytime me SPF avoid karein agar flash shoot ho (halka primer lagwayein).'],
    after_care: ['Micellar water aur gentle foam cleanser se clean karein.', 'Soothing hyaluronic moisturiser apply karein.'],
  },
  {
    subcategory_slug: 'salon-makeup',
    faqCategorySlug: 'makeup',
    name: 'Premium Makeup',
    slug: 'guide-premium-makeup',
    price: 5999,
    duration_mins: 120,
    rating: 4.9,
    reviews_count: 1410,
    badge: 'Senior Artist',
    service_mode: 'At Salon / At Home',
    description: 'Luxury/international brand products aur senior artist ke saath complete glam look with hair & draping (Approx. 1.5–2.5 ghante).',
    inclusions: 'Detailed skin analysis + hydrating mask/serum prep + luxury international base + customised eye/lip detailing + hair & draping',
    image: GUIDE_URLS.luxury_beauty_crimson,
    gallery_images: [
      GUIDE_URLS.luxury_beauty_crimson,
      GUIDE_URLS.bridal_makeup_app,
      GUIDE_URLS.party_engagement_glam,
    ],
    overview_text:
      'Luxury/international brand products aur senior makeup artist ke saath ultra-refined glam transformation (Approx. 1.5–2.5 ghante). Hydrating luxury skin prep, customised outfit detailing, hairstyle, draping aur touch-up kit guidance shamil hai.',
    overview_images: [GUIDE_URLS.luxury_beauty_crimson, GUIDE_URLS.bridal_portrait],
    procedure_steps: withStepImages(
      [
        { title: '1. Detailed consultation', description: 'Skin analysis aur look selection.', duration: '15 mins' },
        { title: '2. Luxury skin prep', description: 'Hydrating mask/serum aur primer.', duration: '20 mins' },
        { title: '3. Premium base', description: 'High-end foundation aur concealer.', duration: '30 mins' },
        { title: '4. Customised eyes aur lips', description: 'Outfit ke hisaab se detailing.', duration: '30 mins' },
        { title: '5. Hair aur draping', description: 'Hairstyle, draping aur touch-up kit ke tips.', duration: '25 mins' },
      ],
      [GUIDE_URLS.makeup_highlighter, GUIDE_URLS.hydraglo_hero, GUIDE_URLS.bridal_makeup_app, GUIDE_URLS.luxury_beauty_crimson, GUIDE_URLS.blowdry_styling]
    ),
    benefits: [
      'Performed exclusively by senior makeup artists',
      'International luxury formulations for 12+ hour velvety comfort',
      'Includes hairstyle, outfit draping & personalised touch-up kit tips',
    ],
    products_used: ['Luxury Peptide Serum & Illuminating Primer', 'International High-End Longwear Foundation', 'Matte-Satin Velvet Lip & Eye Palettes'],
    suitable_for: 'Sangeet, reception, close family weddings & milestone red-carpet events',
    before_care: ['Hair wash same day ya 1 night pehle karke dry rakhein (for smooth styling).', 'Outfit aur jewellery photos pehle ready rakhein.'],
    after_care: ['Oil cleanser se waterproof eye makeup gently melt karein.', 'Lip balm aur hydrating overnight cream lagayein.'],
  },
  {
    subcategory_slug: 'salon-makeup',
    faqCategorySlug: 'makeup',
    name: 'Engagement Makeup',
    slug: 'guide-engagement-makeup',
    price: 6999,
    duration_mins: 120,
    rating: 4.9,
    reviews_count: 1580,
    badge: 'Most Booked',
    service_mode: 'At Salon / At Home',
    description: 'Ring ceremony ke liye elegant, soft-glam dewy look with curls/bun & ring-ready hand check (Approx. 1.5–2.5 ghante).',
    inclusions: 'Day/night ceremony look selection + dewy glowing base + shimmer/pastel eyes + curls/half-up/soft bun + ring-ready hand/nail check',
    image: GUIDE_URLS.party_engagement_glam,
    gallery_images: [
      GUIDE_URLS.party_engagement_glam,
      GUIDE_URLS.bridal_glow_crimson,
      GUIDE_URLS.party_makeup_shimmer,
    ],
    overview_text:
      'Ring ceremony ke liye elegant, glowing aur photogenic soft-glam look (Approx. 1.5–2.5 ghante). Din ya raat ke ceremony lighting ke according pastel/shimmer eyes, curls ya soft bun hairstyle aur haathon/nails ka ring-ready touch shamil hai.',
    overview_images: [GUIDE_URLS.party_engagement_glam, GUIDE_URLS.manicure_soak],
    procedure_steps: withStepImages(
      [
        { title: '1. Look selection', description: 'Outfit colour aur ceremony ka time (din/raat).', duration: '10 mins' },
        { title: '2. Skin prep', description: 'Face cleanse, toner, moisturiser aur primer.', duration: '15 mins' },
        { title: '3. Dewy base', description: 'Halka, glowing base.', duration: '25 mins' },
        { title: '4. Soft glam eyes', description: 'Shimmer ya pastel shades.', duration: '25 mins' },
        { title: '5. Hairstyle', description: 'Curls, half-up ya soft bun.', duration: '30 mins' },
        { title: '6. Ring-ready touch', description: 'Haathon ki makeup/nails check, kyunki photos me ring dikhegi.', duration: '15 mins' },
      ],
      [GUIDE_URLS.party_engagement_glam, GUIDE_URLS.hydraglo_campaign, GUIDE_URLS.makeup_highlighter, GUIDE_URLS.party_makeup_shimmer, GUIDE_URLS.blowdry_styling, GUIDE_URLS.manicure_soak]
    ),
    benefits: [
      'Luminous dewy glow jo pastel lehengas & gowns ke saath effortless lagta hai',
      'Includes soft waves, half-updo ya romantic bun styling',
      'Special hand & cuticle highlight check taaki ring close-up photos perfect aayein',
    ],
    products_used: ['Liquid Illuminator & Dewy Serum Primer', 'Rose-Gold & Champagne Shimmer Pigments', 'Sheen Mist & Hand Glow Cream'],
    suitable_for: 'Brides-to-be for engagement, ring ceremony, cocktail ya roka functions',
    before_care: ['Engagement se 1 din pehle manicure aur soft scrub karwa lena best rehta hai.', 'Gown/lehenga neckline ke according hairstyle choose karein.'],
    after_care: ['Jewellery pehle utaarein, phir gentle cleanser se face & neck clean karein.', 'Lip mask aur body lotion apply karein.'],
  },

  // ── 2. HAIR CUT AUR STYLING ────────────────────────────────────────────
  {
    subcategory_slug: 'hair-cut-styling',
    faqCategorySlug: 'hair',
    name: 'Kids Hair Cut (6–15 saal)',
    slug: 'guide-kids-hair-cut',
    price: 299,
    duration_mins: 30,
    rating: 4.8,
    reviews_count: 640,
    badge: 'Kids Friendly',
    service_mode: 'At Salon',
    description: 'Bachchon (6–15 saal) ke liye comfortable aur easy-to-maintain cut — bob, layers, fade, crop ya fringe (Approx. 20–40 min).',
    inclusions: 'Parent consultation + gentle cape comfort + mist wash + safe section cutting + low-heat dry & simple styling',
    image: GUIDE_URLS.haircut_sectioning,
    gallery_images: [
      GUIDE_URLS.haircut_sectioning,
      GUIDE_URLS.blowdry_styling,
    ],
    overview_text:
      'Bachchon (6–15 saal) ke liye comfortable, tear-free aur easy-to-maintain hair cut (Approx. 20–40 min). Available styles: bob, layers, fade, crop aur fringe. Safe sanitised tools aur bina high heat ke simple styling.',
    overview_images: [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.blowdry_styling],
    procedure_steps: withStepImages(
      [
        { title: '1. Parent se baat', description: 'Style, length aur school rules confirm karna.', duration: '5 mins' },
        { title: '2. Bachche ko comfortable karna', description: 'Cape pehnana, pyaar se samjhana.', duration: '5 mins' },
        { title: '3. Wash ya mist', description: 'Baal halke geele karna.', duration: '5 mins' },
        { title: '4. Cutting', description: 'Safe tools se sectioning aur cut.', duration: '10 mins' },
        { title: '5. Dry aur style', description: 'Low heat par dry, simple styling.', duration: '5 mins' },
      ],
      [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.haircut_sectioning, GUIDE_URLS.blowdry_styling]
    ),
    benefits: [
      'School uniform rules aur daily combing ke hisaab se neat finish',
      'Patient, kid-friendly stylists jo bachchon ko calm rakhte hain',
      '100% sterilised combs aur safe rounded-tip scissors',
    ],
    products_used: ['Distilled Mist Spray', 'Kid-Safe Gentle Detangling Comb', 'Low-Heat Diffuser/Dryer'],
    suitable_for: 'Kids & teens aged 6–15 years (bob, layers, fade, crop, fringe)',
    before_care: ['Bachchon par chemical services aur high heat avoid karein.', 'Baalon me heavy oil laga ho to pehle halka wash kar ke aayein.'],
    after_care: ['Mild tear-free shampoo use karein.', 'Har 6–8 hafte me trim karwayein taaki shape bana rahe.'],
  },
  {
    subcategory_slug: 'hair-cut-styling',
    faqCategorySlug: 'hair',
    name: 'Adult Hair Cut',
    slug: 'guide-adult-hair-cut',
    price: 449,
    duration_mins: 45,
    rating: 4.9,
    reviews_count: 1320,
    badge: 'Bestseller',
    service_mode: 'At Salon',
    description: 'Face shape aur hair texture ke hisaab se precision cut — U/V cut, layers, step, bob, fade ya undercut (Approx. 30–60 min).',
    inclusions: 'Face-shape consultation + shampoo & conditioner wash + precision sectioning + custom cut & shaping + blow-dry & serum finish',
    image: GUIDE_URLS.haircut_sectioning,
    gallery_images: [
      GUIDE_URLS.haircut_sectioning,
      GUIDE_URLS.blowdry_styling,
      GUIDE_URLS.hair_botox_keratin,
    ],
    overview_text:
      'Face shape aur natural hair texture ke hisaab se custom Adult Hair Cut (Approx. 30–60 min). Styles include: U/V cut, feather/long layers, step cut, classic bob, fade aur undercut — complete with wash, blow-dry aur serum finish.',
    overview_images: [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.blowdry_styling],
    procedure_steps: withStepImages(
      [
        { title: '1. Consultation', description: 'Face shape, hair type aur lifestyle.', duration: '5 mins' },
        { title: '2. Hair wash', description: 'Shampoo aur conditioner.', duration: '10 mins' },
        { title: '3. Sectioning', description: 'Baalon ko hisson me baantna.', duration: '5 mins' },
        { title: '4. Cut aur shaping', description: 'Length, layers aur texture dena.', duration: '15 mins' },
        { title: '5. Finish', description: 'Blow-dry, serum aur final check.', duration: '10 mins' },
      ],
      [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.haircut_sectioning, GUIDE_URLS.haircut_sectioning, GUIDE_URLS.blowdry_styling]
    ),
    benefits: [
      'Split-ends removal aur instant volume & bounce',
      'Face jawline aur cheekbones ko flatter karne wali framing',
      'Includes refreshing hair wash, blow-dry & anti-frizz serum',
    ],
    products_used: ['Sulphate-Free Cleansing Shampoo & Conditioner', 'Professional Sectioning Clips & Shears', 'Argan Shine Hair Serum'],
    suitable_for: 'All hair lengths & textures (U/V cut, layers, step, bob, fade, undercut)',
    before_care: ['Agar aapka regular hair part (side/middle) fixed hai to stylist ko batayein.', 'Reference photo agar pasand ho to saath rakhein.'],
    after_care: ['Wide-tooth comb se wet hair detangle karein.', 'Shape maintain rakhne ke liye har 8–10 weeks me trim karwayein.'],
  },
  {
    subcategory_slug: 'hair-cut-styling',
    faqCategorySlug: 'hair',
    name: 'Hair Styling (sabhi ke liye)',
    slug: 'guide-hair-styling',
    price: 499,
    duration_mins: 60,
    rating: 4.8,
    reviews_count: 980,
    badge: 'Party Ready',
    service_mode: 'At Salon / At Home',
    description: 'Blow-dry, straightening, soft curls, braids ya trendy buns — heat protectant & long-hold finishing ke saath (Approx. 30–90 min).',
    inclusions: 'Clean dry prep + heat protectant shield + blow-dry/curls/straightening/braids/bun styling + pins, accessories & light hold spray',
    image: GUIDE_URLS.blowdry_styling,
    gallery_images: [
      GUIDE_URLS.blowdry_styling,
      GUIDE_URLS.party_engagement_glam,
      GUIDE_URLS.hair_botox_keratin,
    ],
    overview_text:
      'Har age group aur har event ke liye customised Hair Styling (Approx. 30–90 min): voluminous blow-dry, sleek straightening, bouncy curls, braids aur festive buns. Bachchon ke liye bina heat wali beautiful braids.',
    overview_images: [GUIDE_URLS.blowdry_styling, GUIDE_URLS.party_makeup_shimmer],
    procedure_steps: withStepImages(
      [
        { title: '1. Clean, dry base', description: 'Wash aur dry baal.', duration: '15 mins' },
        { title: '2. Heat protectant', description: 'Heat tool se pehle zaroor lagayein.', duration: '5 mins' },
        { title: '3. Styling', description: 'Straightener, curler ya rollers; bachchon ke liye bina heat wali braids.', duration: '30 mins' },
        { title: '4. Set karna', description: 'Pins, accessories aur halka hair spray.', duration: '10 mins' },
      ],
      [GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_botox_keratin, GUIDE_URLS.blowdry_styling, GUIDE_URLS.party_engagement_glam]
    ),
    benefits: [
      'Ceramic/ionic controlled heat styling bina moisture dry kiye',
      'Mandatory thermal heat protectant shield har stroke se pehle',
      'Kids ke liye safe zero-heat French/Dutch/waterfall braids available',
    ],
    products_used: ['Thermal Heat Protectant Mist', 'Ceramic Blow-Dryer, Curler & Straightener', 'Flexible-Hold Frizz Spray & Bobby Pins'],
    suitable_for: 'Adults & kids for parties, dates, shoots, pujas & weddings',
    before_care: ['Hair wash same day karke clean rakhein (excess oil me curls jaldi open ho jaate hain).', 'Apne hair accessories ya gajra saath rakh sakte hain.'],
    after_care: ['Sone se pehle pins aur tight bands gently nikaal lein.', 'Next wash ke baad deep conditioning mask zaroor lagayein.'],
  },

  // ── 3. HAIR SPA ────────────────────────────────────────────────────────
  {
    subcategory_slug: 'hair-spa',
    faqCategorySlug: 'hair',
    name: "L'Oréal Hair Spa",
    slug: 'guide-loreal-hair-spa',
    price: 999,
    duration_mins: 55,
    rating: 4.9,
    reviews_count: 1490,
    badge: 'Most Booked',
    service_mode: 'At Salon',
    description: "L'Oréal Professionnel range ke products se deep conditioning spa jo baalon ko soft, shiny aur manageable banata hai (Approx. 45–60 min).",
    inclusions: "Scalp & hair diagnosis + clarifying wash + L'Oréal spa cream application + 15-min relaxing massage + steam + serum blow-dry",
    image: GUIDE_URLS.hair_spa_massage,
    gallery_images: [
      GUIDE_URLS.hair_spa_massage,
      GUIDE_URLS.blowdry_styling,
      GUIDE_URLS.hair_botox_keratin,
    ],
    overview_text:
      "L'Oréal Professionnel range ke authentic products se complete 7-step Hair Spa (Approx. 45–60 min). Dryness, frizz aur pollution dullness ko door karke baalon ko silky, bouncy aur manageable banata hai.",
    overview_images: [GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling],
    procedure_steps: withStepImages(
      [
        { title: '1. Scalp aur hair check', description: 'Dryness, dandruff, damage dekhna.', duration: '5 mins' },
        { title: '2. Shampoo', description: 'Product buildup saaf karna.', duration: '8 mins' },
        { title: '3. Spa cream', description: 'Hair type ke hisaab se cream sections me lagana.', duration: '10 mins' },
        { title: '4. Head massage', description: '10–15 min massage.', duration: '12 mins' },
        { title: '5. Steam', description: '10–15 min, taaki cream achhe se kaam kare.', duration: '10 mins' },
        { title: '6. Rinse', description: 'Saade ya halke gungune paani se dhona.', duration: '5 mins' },
        { title: '7. Serum aur blow-dry', description: 'Smooth finish.', duration: '5 mins' },
      ],
      [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.spa_massage_hero, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling, GUIDE_URLS.hair_botox_keratin]
    ),
    benefits: [
      'Blood circulation boost karne wali 15-minute calming head massage',
      'Steam infusion se spa cream cuticles ke andar deeply absorb hoti hai',
      'Instant smoothness, detangling aur reduced hair breakage',
    ],
    products_used: ["L'Oréal Professionnel Hair Spa Cream", "L'Oréal Purifying Shampoo", 'Luminous Smoothness Hair Serum'],
    suitable_for: 'Frizzy, dry, dull, mildly colour-treated ya stress-prone scalp & hair',
    before_care: ['Heavy coconut/mustard oil laga ke na aayein taaki cream sahi se absorb ho.', 'Agar scalp infection ya open cut hai to pehle batayein.'],
    after_care: ['24–48 ghante tak tight hair clips ya excessive heat styling avoid karein.', 'Mild sulphate-free shampoo se maintain karein.'],
  },
  {
    subcategory_slug: 'hair-spa',
    faqCategorySlug: 'hair',
    name: 'Deep Nourishment Spa',
    slug: 'guide-deep-nourishment-spa',
    price: 1299,
    duration_mins: 65,
    rating: 4.9,
    reviews_count: 1120,
    badge: 'Rich Repair',
    service_mode: 'At Salon',
    description: 'Dry, rough aur chemically damaged baalon ke liye rich moisture mask & hot-towel spa (Approx. 60–75 min).',
    inclusions: 'Scalp & hair check + buildup cleanse + rich lipid mask on lengths & ends + massage + steam/hot towel + rinse & leave-in serum',
    image: GUIDE_URLS.hair_spa_massage,
    gallery_images: [
      GUIDE_URLS.hair_spa_massage,
      GUIDE_URLS.spa_massage_hero,
      GUIDE_URLS.hair_botox_keratin,
    ],
    overview_text:
      'Bohot dry, bleached, colour-damaged aur rough baalon ke liye extra-moisture Deep Nourishment Spa (Approx. 60–75 min). Rich nourishing mask lengths aur ends par repair laata hai with leave-in frizz control.',
    overview_images: [GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_botox_keratin],
    procedure_steps: withStepImages(
      [
        { title: '1. Scalp aur hair check', description: 'Dryness, dandruff, damage dekhna.', duration: '5 mins' },
        { title: '2. Shampoo', description: 'Product buildup saaf karna.', duration: '10 mins' },
        { title: '3. Nourishing mask', description: 'Lengths aur ends par rich mask.', duration: '10 mins' },
        { title: '4. Massage', description: 'Scalp aur lengths ki massage.', duration: '15 mins' },
        { title: '5. Steam / hot towel', description: 'Mask ko absorb hone dena.', duration: '12 mins' },
        { title: '6. Rinse aur conditioner', description: 'Achhe se dhona.', duration: '8 mins' },
        { title: '7. Leave-in serum', description: 'Shine aur frizz control.', duration: '5 mins' },
      ],
      [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.spa_massage_hero, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling, GUIDE_URLS.hair_botox_keratin]
    ),
    benefits: [
      'Brittle mid-lengths aur split-prone ends ko intense hydration milta hai',
      'Hot towel / steam wrap se elasticity aur mirror shine wapas aati hai',
      'Leave-in serum humidity aur frizz se 4–5 din tak protect karta hai',
    ],
    products_used: ['Intense Lipid & Ceramide Repair Mask', 'Moisturising Clarifying Wash', 'Anti-Frizz Leave-In Serum'],
    suitable_for: 'Coarse, curly, heat-styled, bleached ya severely dry hair',
    before_care: ['Hair wash same day karne ki zaroorat nahi; salon me clean wash shamil hai.'],
    after_care: ['Next wash me thande ya lukewarm paani se rinse karein.', 'Dhoop aur chlorine water me scarf ya leave-in cream use karein.'],
  },

  // ── 4. HAIR TREATMENT (Botox & Hair Treatments) ────────────────────────
  {
    subcategory_slug: 'botox-hair-treatments',
    faqCategorySlug: 'botox-hair-treatments',
    name: 'Nanoplastia',
    slug: 'guide-nanoplastia',
    price: 4999,
    duration_mins: 240,
    rating: 4.9,
    reviews_count: 1760,
    badge: 'Most Booked',
    service_mode: 'At Salon',
    description: 'Smoothing aur straightening treatment; frizz kam karta hai (Approx. 3–5 ghante, asar aam taur par 3–6 mahine).',
    inclusions: 'Hair chemical-history check + clarifying wash + section-wise application + processing + rinse/blow-dry + controlled flat-iron sealing',
    image: GUIDE_URLS.hair_botox_keratin,
    gallery_images: [
      GUIDE_URLS.hair_botox_keratin,
      GUIDE_URLS.glossy_balayage,
      GUIDE_URLS.blowdry_styling,
    ],
    overview_text:
      'Amino-acid aur organic protein infused Nanoplastia smoothing & straightening treatment (Approx. 3–5 ghante). Asar aam taur par 3–6 mahine rehta hai — frizz, waves aur roughness ko sleek glossy finish me badalta hai.',
    overview_images: [GUIDE_URLS.hair_botox_keratin, GUIDE_URLS.glossy_balayage],
    procedure_steps: withStepImages(
      [
        { title: '1. Hair analysis', description: 'Damage aur pichhle chemical treatments check.', duration: '15 mins' },
        { title: '2. Clarifying wash', description: 'Baal poori tarah saaf.', duration: '20 mins' },
        { title: '3. Dry', description: 'Product ke instruction ke hisaab se.', duration: '20 mins' },
        { title: '4. Product lagana', description: 'Jad se thoda door, section-wise.', duration: '45 mins' },
        { title: '5. Processing', description: 'Brand ke time tak rakhna.', duration: '60 mins' },
        { title: '6. Rinse / blow-dry', description: 'Product instruction follow karein.', duration: '35 mins' },
        { title: '7. Flat iron sealing', description: 'Controlled temperature par.', duration: '45 mins' },
      ],
      [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling, GUIDE_URLS.hair_botox_keratin]
    ),
    benefits: [
      '3–6 mahine tak sleek, frizz-free aur effortlessly straight look',
      'Zero harsh ammonia smell — amino acids & natural oils se cuticle alignment',
      'Daily blow-drying aur flat-ironing ka time aadha ho jata hai',
    ],
    products_used: ['Pro Clarifying Shampoo', 'Amino-Infused Nanoplastia Formula', 'Titanium Controlled-Temp Flat Iron'],
    suitable_for: 'Adults with frizzy, wavy, unmanageable or voluminous hair wanting long-term sleekness',
    before_care: [
      'Sirf adults ke liye. Pehle hair aur scalp test karein.',
      'Pregnancy, breastfeeding, scalp problem ya allergy ho to doctor se poochein. Formaldehyde ya glyoxylic acid wale products ke risk hain: ingredients check karein.',
    ],
    after_care: [
      'Strict sulphate-free & paraben-free shampoo aur mask hi use karein.',
      'Swimming pool ke chlorine ya salty water se pehle protective serum lagayein.',
    ],
  },
  {
    subcategory_slug: 'botox-hair-treatments',
    faqCategorySlug: 'botox-hair-treatments',
    name: 'Hair Botox',
    slug: 'guide-hair-botox',
    price: 3499,
    duration_mins: 135,
    rating: 4.9,
    reviews_count: 1890,
    badge: 'Most Booked',
    service_mode: 'At Salon',
    description: 'Damaged baalon ke liye deep conditioning coating (asli Botox injection nahi). Approx. 1.5–3 ghante, asar lagbhag 2–4 mahine.',
    inclusions: 'Clarifying buildup wash + 70–80% damp dry + section-wise Botox cream + 30–45 min processing + blow-dry & sealing',
    image: GUIDE_URLS.hair_botox_keratin,
    gallery_images: [
      GUIDE_URLS.hair_botox_keratin,
      GUIDE_URLS.hair_spa_massage,
      GUIDE_URLS.glossy_balayage,
    ],
    overview_text:
      'Damaged, porous aur rough baalon ke liye deep conditioning rejuvenation coating — Hair Botox (ye asli Botox injection nahi hota). Approx. 1.5–3 ghante ka session jiska silky, frizz-free asar lagbhag 2–4 mahine rehta hai.',
    overview_images: [GUIDE_URLS.hair_botox_keratin, GUIDE_URLS.hair_spa_massage],
    procedure_steps: withStepImages(
      [
        { title: '1. Clarifying shampoo', description: 'Buildup hatana.', duration: '15 mins' },
        { title: '2. 70–80% dry', description: 'Halki nami rakhna.', duration: '15 mins' },
        { title: '3. Botox cream', description: 'Har section par lagana.', duration: '30 mins' },
        { title: '4. Wait', description: 'Lagbhag 30–45 min ya brand ke hisaab se.', duration: '40 mins' },
        { title: '5. Blow-dry', description: 'Product set karna.', duration: '20 mins' },
        { title: '6. Seal', description: 'Zarurat ho to flat iron.', duration: '15 mins' },
      ],
      [GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling, GUIDE_URLS.hair_botox_keratin]
    ),
    benefits: [
      'Split ends, porosity aur chemical dullness ko fill karke natural bounce deta hai',
      'Pin-straight chipka look nahi — natural volume & glassy softness',
      '2–4 mahine tak kam hair fall (due to breakage) aur super easy detangling',
    ],
    products_used: ['Deep Clarifying Wash', 'Collagen & Hyaluronic Hair Botox Cream', 'Heat-Seal Gloss Serum'],
    suitable_for: 'Adults with colour-treated, bleached, heat-damaged ya brittle dull hair',
    before_care: [
      'Sirf adults ke liye. Pehle hair aur scalp test karein.',
      'Pregnancy, breastfeeding, scalp problem ya allergy ho to doctor se poochein. Formaldehyde ya glyoxylic acid wale products ke risk hain: ingredients check karein.',
    ],
    after_care: [
      '48 ghante baad pehla wash sulphate-free shampoo aur conditioner se karein.',
      'Hafte me ek baar hydrating mask lagayein taaki coating 4 mahine tak tiki rahe.',
    ],
  },
  {
    subcategory_slug: 'botox-hair-treatments',
    faqCategorySlug: 'botox-hair-treatments',
    name: 'Keratin (Creatine) Treatment',
    slug: 'guide-keratin-creatine-treatment',
    price: 3999,
    duration_mins: 180,
    rating: 4.9,
    reviews_count: 1650,
    badge: 'Bestseller',
    service_mode: 'At Salon',
    description: 'Keratin protein se baal smooth aur shiny; salon me "creatine" naam se bhi bola jata hai. Approx. 2–4 ghante, asar 3–5 mahine.',
    inclusions: 'Deep clarifying wash + section blow-dry + keratin protein application + processing + flat iron seal + aftercare guide',
    image: GUIDE_URLS.hair_botox_keratin,
    gallery_images: [
      GUIDE_URLS.hair_botox_keratin,
      GUIDE_URLS.blowdry_styling,
      GUIDE_URLS.glossy_balayage,
    ],
    overview_text:
      'Keratin protein infusion se frizzy aur dry baal smooth, silky aur mirror-shiny bante hain (salon me isse "creatine" treatment bhi bola jata hai). Approx. 2–4 ghante ka process jiska asar lagbhag 3–5 mahine rehta hai.',
    overview_images: [GUIDE_URLS.hair_botox_keratin, GUIDE_URLS.blowdry_styling],
    procedure_steps: withStepImages(
      [
        { title: '1. Clarifying wash', description: 'Deep cleaning.', duration: '15 mins' },
        { title: '2. Blow-dry', description: 'Sections me sukhana.', duration: '20 mins' },
        { title: '3. Keratin lagana', description: 'Scalp se thoda door.', duration: '35 mins' },
        { title: '4. Processing', description: 'Brand ke time tak.', duration: '45 mins' },
        { title: '5. Flat iron', description: 'Keratin ko seal karna.', duration: '45 mins' },
        { title: '6. Aftercare', description: 'Sulphate-free shampoo; wash kab karna hai, brand ke hisaab se.', duration: '20 mins' },
      ],
      [GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_botox_keratin, GUIDE_URLS.glossy_balayage]
    ),
    benefits: [
      'Humidity me bhi baal poofy ya frizzy nahi hote (3–5 mahine tak smooth)',
      'Hair fiber par lost keratin protein replenish hota hai',
      'Instant salon-blowout shine har subah bina styling tools ke',
    ],
    products_used: ['Deep Cleanse Pre-Treatment Shampoo', 'Keratin Protein Smoothing Solution', 'Post-Keratin Sulphate-Free Care'],
    suitable_for: 'Adults with frizzy, rough, coarse or humidity-prone hair',
    before_care: [
      'Sirf adults ke liye. Pehle hair aur scalp test karein.',
      'Pregnancy, breastfeeding, scalp problem ya allergy ho to doctor se poochein. Formaldehyde ya glyoxylic acid wale products ke risk hain: ingredients check karein.',
    ],
    after_care: [
      'Brand ke hisaab se 48–72 ghante tak baal wash, tie ya ear ke peeche tuck na karein.',
      'Hamesha sulphate-free & sodium-chloride-free shampoo use karein.',
    ],
  },

  // ── 5. HAIR COLOR ──────────────────────────────────────────────────────
  {
    subcategory_slug: 'hair-color',
    faqCategorySlug: 'hair',
    name: 'Hair Colouring Process (Root Touch-Up)',
    slug: 'guide-hair-color-root-touchup',
    price: 699,
    duration_mins: 75,
    rating: 4.8,
    reviews_count: 1180,
    badge: 'Grey Coverage',
    service_mode: 'At Salon',
    description: 'Sirf nayi jadein / safed baal cover karne ke liye seamless root touch-up process with 48-hr allergy patch test option (Approx. 1–1.5 ghante).',
    inclusions: 'Allergy patch test check + shade matching + cape & hairline protection + precision ratio mixing + root application + colour-safe wash & blow-dry',
    image: GUIDE_URLS.hair_coloring_foil,
    gallery_images: [
      GUIDE_URLS.hair_coloring_foil,
      GUIDE_URLS.glossy_balayage,
      GUIDE_URLS.blowdry_styling,
    ],
    overview_text:
      'Sirf nayi jadein aur safed baal (grey coverage) match karne ke liye safe 8-step Hair Colouring Process. Salon me sabhi common colour types available hain: Global colour, Root touch-up, Highlights, Lowlights, Balayage, Ombre aur Fashion colours.',
    overview_images: [GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.glossy_balayage],
    procedure_steps: withStepImages(
      [
        { title: '1. Patch test', description: '48 ghante pehle allergy test.', duration: '5 mins' },
        { title: '2. Shade selection', description: 'Skin tone aur maintenance ke hisaab se.', duration: '10 mins' },
        { title: '3. Protection', description: 'Cape, gloves aur hairline par cream.', duration: '5 mins' },
        { title: '4. Mixing', description: 'Colour aur developer sahi ratio me.', duration: '5 mins' },
        { title: '5. Application', description: 'Sections me lagana; highlights me foil.', duration: '15 mins' },
        { title: '6. Development', description: 'Brand ke time tak rakhna.', duration: '25 mins' },
        { title: '7. Rinse', description: 'Colour-safe shampoo aur conditioner.', duration: '5 mins' },
        { title: '8. Styling', description: 'Dry karke result check.', duration: '5 mins' },
      ],
      [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.glossy_balayage]
    ),
    benefits: [
      '100% natural-looking grey root blending bina uneven patches ke',
      'Barrier cream se forehead & ears par colour stain nahi lagta',
      'Colour-lock conditioner se shine & softness lock hoti hai',
    ],
    products_used: ['Ammonia-Free / Pro Hair Colour Cream', 'Matched Volume Developer', 'Colour-Protect Shampoo & Barrier Cream'],
    suitable_for: 'Adults needing neat grey root coverage every 3–5 weeks',
    before_care: ['Har baar patch test zaroori (48 ghante pehle). Bachchon par hair colour na karein.', 'Scalp par koi scratch ya infection ho to delay karein.'],
    after_care: ['48 ghante baad hi next wash karein; colour-safe shampoo use karein.', 'Har 3–4 weeks me sirf roots refresh karwayein.'],
  },
  {
    subcategory_slug: 'hair-color',
    faqCategorySlug: 'hair',
    name: 'Hair Colouring Process (Global Colour)',
    slug: 'guide-hair-color-global',
    price: 1499,
    duration_mins: 120,
    rating: 4.9,
    reviews_count: 1340,
    badge: 'Even Tone',
    service_mode: 'At Salon',
    description: 'Poore baalon me uniform ek shade — espresso, mocha, chestnut ya burgundy rich glossy finish ke saath (Approx. 1.5–2.5 ghante).',
    inclusions: '48-hr patch test + undertone shade consultation + protection barrier + full-length section application + colour-safe spa rinse & blow-dry',
    image: GUIDE_URLS.glossy_balayage,
    gallery_images: [
      GUIDE_URLS.glossy_balayage,
      GUIDE_URLS.hair_coloring_foil,
      GUIDE_URLS.blowdry_styling,
    ],
    overview_text:
      'Poore baalon me ek uniform, radiant shade dene wala Global Hair Colour Process. Chahe rich brown chahiye ya vibrant fashion shade (Burgundy, Caramel, Ash), har baar exact 8-step salon hygiene aur patch-test protocol follow hota hai.',
    overview_images: [GUIDE_URLS.glossy_balayage, GUIDE_URLS.hair_coloring_foil],
    procedure_steps: withStepImages(
      [
        { title: '1. Patch test', description: '48 ghante pehle allergy test.', duration: '5 mins' },
        { title: '2. Shade selection', description: 'Skin tone aur maintenance ke hisaab se.', duration: '10 mins' },
        { title: '3. Protection', description: 'Cape, gloves aur hairline par cream.', duration: '10 mins' },
        { title: '4. Mixing', description: 'Colour aur developer sahi ratio me.', duration: '10 mins' },
        { title: '5. Application', description: 'Sections me lagana; highlights me foil.', duration: '30 mins' },
        { title: '6. Development', description: 'Brand ke time tak rakhna.', duration: '30 mins' },
        { title: '7. Rinse', description: 'Colour-safe shampoo aur conditioner.', duration: '15 mins' },
        { title: '8. Styling', description: 'Dry karke result check.', duration: '10 mins' },
      ],
      [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.glossy_balayage, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.blowdry_styling]
    ),
    benefits: [
      'Roots se tips tak uniform, rich pigments aur vibrant glossy shine',
      'Skin tone & undertone ke hisaab se expert shade consultation',
      'Conditioning colour technology jo baalon ko dry nahi hone deti',
    ],
    products_used: ['International Global Shade Colour & Developer', 'Skin Barrier Lotion', 'Post-Colour Acidic pH Shampoo & Conditioner'],
    suitable_for: 'Adults wanting full-head uniform colour refresh ya new signature shade',
    before_care: ['Har baar patch test zaroori. Bachchon par hair colour na karein.', 'Heavy oil lagaye bina clean ya day-old hair me aayein.'],
    after_care: ['Garm paani se wash avoid karein; thanda/lukewarm paani shade fade rokta hai.', 'UV & heat protectant serum roz use karein.'],
  },
  {
    subcategory_slug: 'hair-color',
    faqCategorySlug: 'hair',
    name: 'Hair Colouring Process (Highlights)',
    slug: 'guide-hair-color-highlights',
    price: 1999,
    duration_mins: 150,
    rating: 4.9,
    reviews_count: 1460,
    badge: 'Trending',
    service_mode: 'At Salon',
    description: 'Patli strands me foil highlights, balayage gradient ya ombre depth — custom dimension & sun-kissed movement (Approx. 2–3 ghante).',
    inclusions: '48-hr patch test + balayage/foil/ombre shade consultation + hairline barrier + precise foil sectioning + bond-care rinse & blow-dry',
    image: GUIDE_URLS.hair_coloring_foil,
    gallery_images: [
      GUIDE_URLS.hair_coloring_foil,
      GUIDE_URLS.glossy_balayage,
      GUIDE_URLS.hair_botox_keratin,
    ],
    overview_text:
      'Patli strands ko light karke natural dimension dene wala Highlights / Balayage / Ombre Colour Process (Approx. 2–3 ghante; pre-lightener/bleach kaam me thoda zyada). Common techniques available: Highlights, Lowlights, Balayage (hand-painted gradient), Ombre aur Fashion tones.',
    overview_images: [GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.glossy_balayage],
    procedure_steps: withStepImages(
      [
        { title: '1. Patch test', description: '48 ghante pehle allergy test.', duration: '5 mins' },
        { title: '2. Shade selection', description: 'Skin tone aur maintenance ke hisaab se.', duration: '15 mins' },
        { title: '3. Protection', description: 'Cape, gloves aur hairline par cream.', duration: '10 mins' },
        { title: '4. Mixing', description: 'Colour aur developer sahi ratio me.', duration: '10 mins' },
        { title: '5. Application', description: 'Sections me lagana; highlights me foil.', duration: '45 mins' },
        { title: '6. Development', description: 'Brand ke time tak rakhna.', duration: '35 mins' },
        { title: '7. Rinse', description: 'Colour-safe shampoo aur conditioner.', duration: '15 mins' },
        { title: '8. Styling', description: 'Dry karke result check.', duration: '15 mins' },
      ],
      [GUIDE_URLS.haircut_sectioning, GUIDE_URLS.glossy_balayage, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_coloring_foil, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.hair_spa_massage, GUIDE_URLS.glossy_balayage]
    ),
    benefits: [
      'Low-maintenance grow-out especially Balayage & subtle foil highlights me',
      'Baalon me 3D depth, face-framing brightness aur movement aata hai',
      'Bond-safe controlled toning se brassiness control hoti hai',
    ],
    products_used: ['Precision Foil Wraps & Blending Brushes', 'Bond-Safe Developer & Gloss Toner', 'Colour-Lock Bond Mask'],
    suitable_for: 'Adults looking for highlights, lowlights, balayage, ombre ya fashion streaks',
    before_care: ['Har baar patch test zaroori. Bachchon par hair colour na karein.', 'Agar pehle mehendi (henna) ya box dye lagaya hai to stylist ko pehle batayein.'],
    after_care: ['Blonde/caramel tones ke liye weekly purple/blue toning mask aur deep nourishment spa use karein.', 'Excess flat-iron heat se shade dull ho sakta hai — heat protectant zaroori hai.'],
  },

  // ── 6. NAILS ───────────────────────────────────────────────────────────
  {
    subcategory_slug: 'salon-nails',
    faqCategorySlug: 'mani-pedi',
    name: 'Nail Art',
    slug: 'guide-nail-art',
    price: 299,
    duration_mins: 45,
    rating: 4.8,
    reviews_count: 890,
    badge: 'Creative Glam',
    service_mode: 'At Salon / At Home',
    description: 'French tips, chrome, glitter, floral ya minimal Korean nail art custom length & colour ke saath (Approx. 45 min).',
    inclusions: 'Design & colour selection + tool sanitisation + file & cuticle prep + gel/acrylic base layering + UV/LED curing + bespoke nail art & cuticle oil',
    image: GUIDE_URLS.nail_extensions_uv,
    gallery_images: [
      GUIDE_URLS.nail_extensions_uv,
      GUIDE_URLS.manicure_soak,
      GUIDE_URLS.manipedi_hands_feet,
    ],
    overview_text:
      'Outfit aur mood ke hisaab se creative Nail Art (Approx. 45 min). Chrome glaze, French tip, marble swirl, pearl accents ya bridal motifs — clean sanitised tools aur UV/LED seal ke saath.',
    overview_images: [GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.manicure_soak],
    procedure_steps: withStepImages(
      [
        { title: '1. Design selection', description: 'Shape, length aur colour.', duration: '5 mins' },
        { title: '2. Sanitise', description: 'Haath aur tools saaf karna.', duration: '5 mins' },
        { title: '3. Nail prep', description: 'File, cuticle push aur halki buffing.', duration: '10 mins' },
        { title: '4. Tips / forms', description: 'Extension base lagana (agar zarurat ho).', duration: '5 mins' },
        { title: '5. Gel ya acrylic', description: 'Layer banana aur shape dena.', duration: '5 mins' },
        { title: '6. Curing', description: 'Gel ko UV/LED lamp me set karna.', duration: '5 mins' },
        { title: '7. Art aur top coat', description: 'Design, top coat aur cuticle oil.', duration: '10 mins' },
      ],
      [GUIDE_URLS.manicure_soak, GUIDE_URLS.manicure_soak, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.manipedi_hands_feet]
    ),
    benefits: [
      'Chip-resistant top coat se 2–3 hafte tak fresh glossy shine',
      'Sterilised nail files & pushers for safe cuticle health',
      'Minimal office neutrals se lekar festive bridal sparkle tak sab designs',
    ],
    products_used: ['Detail Art Brushes, Chrome Powder & Rhodium Accents', 'UV/LED No-Wipe Gloss Top Coat', 'Nourishing Almond Cuticle Oil'],
    suitable_for: 'Weddings, parties, vacations & everyday chic nails',
    before_care: ['Extensions khud se na ukhaadein; salon me removal karwayein.', 'Agar purani gel polish hai to gentle removal pehle book karein.'],
    after_care: ['Bartan ya harsh chemicals ke time gloves pehnein.', 'Rozana raat ko cuticle oil massage karein.'],
  },
  {
    subcategory_slug: 'salon-nails',
    faqCategorySlug: 'mani-pedi',
    name: 'Gel Nail Polish',
    slug: 'guide-gel-nail-polish',
    price: 499,
    duration_mins: 45,
    rating: 4.9,
    reviews_count: 1140,
    badge: 'Long Stay',
    service_mode: 'At Salon / At Home',
    description: 'High-gloss, zero-smudge UV/LED cured Gel Nail Polish jo 2–3 hafte tak chip nahi hoti (Approx. 45 min).',
    inclusions: 'Shape & shade selection + sanitisation + gentle buff & cuticle push + base coat + double gel colour layer + UV/LED lamp curing + top coat & cuticle oil',
    image: GUIDE_URLS.manicure_soak,
    gallery_images: [
      GUIDE_URLS.manicure_soak,
      GUIDE_URLS.nail_extensions_uv,
      GUIDE_URLS.manipedi_hands_feet,
    ],
    overview_text:
      'Natural nails par salon-grade mirror shine dene wali UV/LED cured Gel Nail Polish (Approx. 45 min). Instant dry hoti hai — ghar jaate hi smudging ya chipping ka tension bilkul nahi.',
    overview_images: [GUIDE_URLS.manicure_soak, GUIDE_URLS.nail_extensions_uv],
    procedure_steps: withStepImages(
      [
        { title: '1. Design selection', description: 'Shape, length aur colour.', duration: '5 mins' },
        { title: '2. Sanitise', description: 'Haath aur tools saaf karna.', duration: '5 mins' },
        { title: '3. Nail prep', description: 'File, cuticle push aur halki buffing.', duration: '10 mins' },
        { title: '4. Tips / forms', description: 'Nail plate base dehydrate aur primer prep.', duration: '5 mins' },
        { title: '5. Gel ya acrylic', description: 'Gel base & smooth colour coats lagana.', duration: '10 mins' },
        { title: '6. Curing', description: 'Gel ko UV/LED lamp me set karna.', duration: '5 mins' },
        { title: '7. Art aur top coat', description: 'Glossy top coat aur cuticle oil.', duration: '5 mins' },
      ],
      [GUIDE_URLS.manicure_soak, GUIDE_URLS.manicure_soak, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.manicure_soak]
    ),
    benefits: [
      'UV/LED lamp me 60 seconds me rock-solid dry — zero smudge',
      'Natural nails ko halka reinforcement milta hai',
      '2–3 hafte tak mirror gloss finish bana rehta hai',
    ],
    products_used: ['Acid-Free Nail Bonder & Gel Base Coat', 'High-Pigment Soak-Off Gel Polish', 'UV/LED Glossy Top Coat & Cuticle Oil'],
    suitable_for: 'Working professionals, brides & travellers wanting chip-free polish',
    before_care: ['Extensions/gel khud se na ukhaadein; salon me removal karwayein.'],
    after_care: ['Acetone soak-off ke bina nail peel na karein, warna natural nail layer patli hoti hai.', 'Cuticles par balm/oil lagate rahein.'],
  },
  {
    subcategory_slug: 'salon-nails',
    faqCategorySlug: 'mani-pedi',
    name: 'Nail Extensions aur Nail Art',
    slug: 'guide-nail-extensions-nail-art',
    price: 1499,
    duration_mins: 105,
    rating: 4.9,
    reviews_count: 1390,
    badge: 'Most Booked',
    service_mode: 'At Salon',
    description: 'Gel ya acrylic se desired length, coffin/almond/square shape aur designer nail art (Approx. 1–2.5 ghante).',
    inclusions: 'Shape & length design consult + sanitisation + cuticle/buffer prep + tip/form fitting + gel/acrylic sculpting + UV/LED curing + art & cuticle oil',
    image: GUIDE_URLS.nail_extensions_uv,
    gallery_images: [
      GUIDE_URLS.nail_extensions_uv,
      GUIDE_URLS.manicure_soak,
      GUIDE_URLS.manipedi_hands_feet,
    ],
    overview_text:
      'Gel ya acrylic se custom length, strength aur seamless shape dene wala full Nail Extensions aur Nail Art service (Approx. 1–2.5 ghante). Almond, coffin, stiletto ya square — haath instantly slim aur elegant dikhte hain.',
    overview_images: [GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.manipedi_hands_feet],
    procedure_steps: withStepImages(
      [
        { title: '1. Design selection', description: 'Shape, length aur colour.', duration: '10 mins' },
        { title: '2. Sanitise', description: 'Haath aur tools saaf karna.', duration: '10 mins' },
        { title: '3. Nail prep', description: 'File, cuticle push aur halki buffing.', duration: '15 mins' },
        { title: '4. Tips / forms', description: 'Extension base lagana.', duration: '15 mins' },
        { title: '5. Gel ya acrylic', description: 'Layer banana aur shape dena.', duration: '25 mins' },
        { title: '6. Curing', description: 'Gel ko UV/LED lamp me set karna.', duration: '15 mins' },
        { title: '7. Art aur top coat', description: 'Design, top coat aur cuticle oil.', duration: '15 mins' },
      ],
      [GUIDE_URLS.manicure_soak, GUIDE_URLS.manicure_soak, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.manipedi_hands_feet]
    ),
    benefits: [
      'Weak, short ya bitten nails ko instant length aur balanced apex strength',
      'Lightweight comfortable feel bina natural nail ko overload kiye',
      'Custom art, top coat & nourishing cuticle oil included',
    ],
    products_used: ['Soft-Gel Tips / Sculpting Forms', 'Builder Gel / Acrylic Monomer-Polymer', '36W UV/LED Curing Lamp & Top Coat'],
    suitable_for: 'Brides, engagements, festive functions & glamour lovers',
    before_care: ['Extensions khud se na ukhaadein; salon me removal karwayein.', 'Hand cream extension lagwane se just pehle na lagayein.'],
    after_care: ['Nails ko tools ki tarah (can/box kholne me) use na karein.', '3–4 hafte baad refill ya professional soak-off removal karwayein.'],
  },

  // ── 7. WAXING ──────────────────────────────────────────────────────────
  {
    subcategory_slug: 'waxing',
    faqCategorySlug: 'waxing',
    name: 'Waxing Process — Full Arms Honey',
    slug: 'guide-waxing-full-arms-honey',
    price: 179,
    duration_mins: 25,
    rating: 4.8,
    reviews_count: 1480,
    badge: 'Value Pick',
    service_mode: 'At Salon / At Home',
    description: 'Baal jad se hatane wali gentle honey waxing jo smoothness lagbhag 2–4 hafte tak deti hai (Approx. 15–30 min).',
    inclusions: 'Skin allergy & cut check + pre-wax gel & powder + temperature-checked honey wax + growth-direction strips + soothing post-wax oil/gel',
    image: GUIDE_URLS.hygienic_honey_wax,
    gallery_images: [
      GUIDE_URLS.hygienic_honey_wax,
      GUIDE_URLS.waxing_session,
    ],
    overview_text:
      'Baal jad se hatakar haathon ko smooth aur glowing banane wala hygienic Full Arms Honey Waxing Process (smoothness lagbhag 2–4 hafte). Disposable wooden spatula, clean strips aur post-wax soothing gel ke saath.',
    overview_images: [GUIDE_URLS.hygienic_honey_wax, GUIDE_URLS.waxing_session],
    procedure_steps: withStepImages(
      [
        { title: '1. Skin check', description: 'Allergy, cut, sunburn ya medicine ke baare me poochna.', duration: '3 mins' },
        { title: '2. Cleanse', description: 'Pre-wax gel aur powder.', duration: '4 mins' },
        { title: '3. Wax garam karna', description: 'Temperature pehle check.', duration: '3 mins' },
        { title: '4. Wax lagana', description: 'Baalon ki growth ki disha me.', duration: '6 mins' },
        { title: '5. Strip kheenchna', description: 'Growth ki ulti disha me, skin tight rakh kar.', duration: '6 mins' },
        { title: '6. Soothing', description: 'Post-wax oil ya gel.', duration: '3 mins' },
      ],
      [GUIDE_URLS.waxing_session, GUIDE_URLS.waxing_session, GUIDE_URLS.hygienic_honey_wax, GUIDE_URLS.hygienic_honey_wax, GUIDE_URLS.hygienic_honey_wax, GUIDE_URLS.waxing_session]
    ),
    benefits: [
      'Natural honey & lemon extract halka dead skin tan bhi saaf karta hai',
      'Always wrist-tested wax temperature taaki skin burn ka risk zero ho',
      'Aloe/chamomile soothing gel se redness minutes me calm hoti hai',
    ],
    products_used: ['Pure Natural Honey & Lemon Wax', 'Pre-Wax Antibacterial Talc & Gel', 'Cooling Post-Wax Aloe Soothing Gel'],
    suitable_for: 'Normal skin types looking for quick, gentle full-arms hair removal',
    before_care: ['Retinoid ya isotretinoin lene/lagane walon ko waxing se pehle doctor se poochna chahiye.', 'Session se pehle heavy body oil na lagayein.'],
    after_care: ['24 ghante tak hot shower, sauna, gym sweat aur perfume spray avoid karein.', 'Loose cotton sleeves pehnein.'],
  },
  {
    subcategory_slug: 'waxing',
    faqCategorySlug: 'waxing',
    name: 'Waxing Process — Rica Wax',
    slug: 'guide-waxing-rica',
    price: 349,
    duration_mins: 35,
    rating: 4.9,
    reviews_count: 1620,
    badge: 'Low Pain',
    service_mode: 'At Salon / At Home',
    description: 'Liposoluble Italian Rica wax se ultra-smooth, low-pain aur tan-removing hair removal jo 2–4 hafte smoothness de (Approx. 30–40 min).',
    inclusions: 'Skin check + pre-wax cleanse + temperature-checked Rica wax + low-pull technique + post-wax botanical soothing oil (no sticky water residue)',
    image: GUIDE_URLS.waxing_session,
    gallery_images: [
      GUIDE_URLS.waxing_session,
      GUIDE_URLS.hygienic_honey_wax,
    ],
    overview_text:
      'Coarse aur sensitive skin ke liye gentle liposoluble Rica Waxing Process (smoothness 2–4 hafte). Skin par kam khichaav dalta hai, ingrown hair reduce karta hai aur post-wax botanical oil se silky finish deta hai.',
    overview_images: [GUIDE_URLS.waxing_session, GUIDE_URLS.hygienic_honey_wax],
    procedure_steps: withStepImages(
      [
        { title: '1. Skin check', description: 'Allergy, cut, sunburn ya medicine ke baare me poochna.', duration: '4 mins' },
        { title: '2. Cleanse', description: 'Pre-wax gel aur powder.', duration: '5 mins' },
        { title: '3. Wax garam karna', description: 'Temperature pehle check.', duration: '4 mins' },
        { title: '4. Wax lagana', description: 'Baalon ki growth ki disha me.', duration: '8 mins' },
        { title: '5. Strip kheenchna', description: 'Growth ki ulti disha me, skin tight rakh kar.', duration: '9 mins' },
        { title: '6. Soothing', description: 'Post-wax oil ya gel.', duration: '5 mins' },
      ],
      [GUIDE_URLS.waxing_session, GUIDE_URLS.waxing_session, GUIDE_URLS.hygienic_honey_wax, GUIDE_URLS.waxing_session, GUIDE_URLS.hygienic_honey_wax, GUIDE_URLS.body_polishing_oil]
    ),
    benefits: [
      'Colophony-free gentle formula — redness aur strawberry legs kam karta hai',
      '1-stroke grip se baar-baar strip lagane ki zaroorat nahi padti',
      'Post-wax soothing oil skin ko soft, hydrated aur non-sticky banata hai',
    ],
    products_used: ['Original Italian Rica Liposoluble Wax', 'Pre-Wax Milk Cleanser', 'Post-Wax Argan/Aloe Soothing Oil'],
    suitable_for: 'Dry, sensitive ya tanning-prone skin wanting smoother, longer hair-free growth',
    before_care: ['Retinoid ya isotretinoin lene/lagane walon ko waxing se pehle doctor se poochna chahiye.'],
    after_care: ['24 ghante tak body scrub ya direct dhoop avoid karein.', '48 ghante baad mild loofah exfoliation ingrowns rokta hai.'],
  },
  {
    subcategory_slug: 'waxing',
    faqCategorySlug: 'waxing',
    name: 'Waxing Process — Full Body',
    slug: 'guide-waxing-full-body',
    price: 1299,
    duration_mins: 85,
    rating: 4.9,
    reviews_count: 1540,
    badge: 'Complete Care',
    service_mode: 'At Salon / At Home',
    description: 'Head-to-toe hygienic Full Body Waxing (full arms, full legs, underarms, back/tummy; customizable wax types) for 2–4 weeks smoothness (Approx. 75–90 min).',
    inclusions: 'Full skin & medicine check + pre-wax gel/powder + body-zone temperature wax + section-by-section tight-skin pull + soothing post-wax gel/oil',
    image: GUIDE_URLS.waxing_session,
    gallery_images: [
      GUIDE_URLS.waxing_session,
      GUIDE_URLS.hygienic_honey_wax,
      GUIDE_URLS.body_polishing_oil,
    ],
    overview_text:
      'Anchahe baal jad se hatane ke liye complete Full Body Waxing Process (Approx. 75–90 min) — full arms, legs, underarms, front/back cover karta hai aur aapko 2–4 hafte ki silky smoothness deta hai. Disposable sheets & spatulas guaranteed.',
    overview_images: [GUIDE_URLS.waxing_session, GUIDE_URLS.hygienic_honey_wax],
    procedure_steps: withStepImages(
      [
        { title: '1. Skin check', description: 'Allergy, cut, sunburn ya medicine ke baare me poochna.', duration: '5 mins' },
        { title: '2. Cleanse', description: 'Pre-wax gel aur powder.', duration: '8 mins' },
        { title: '3. Wax garam karna', description: 'Temperature pehle check.', duration: '7 mins' },
        { title: '4. Wax lagana', description: 'Baalon ki growth ki disha me.', duration: '25 mins' },
        { title: '5. Strip kheenchna', description: 'Growth ki ulti disha me, skin tight rakh kar.', duration: '30 mins' },
        { title: '6. Soothing', description: 'Post-wax oil ya gel.', duration: '10 mins' },
      ],
      [GUIDE_URLS.waxing_session, GUIDE_URLS.waxing_session, GUIDE_URLS.hygienic_honey_wax, GUIDE_URLS.waxing_session, GUIDE_URLS.hygienic_honey_wax, GUIDE_URLS.body_polishing_oil]
    ),
    benefits: [
      'Single session me poori body ki uniform smoothness aur soft touch',
      'Fresh single-use disposable spatulas, strips & bedsheet hygiene',
      'Chilled post-wax soothing gel se immediate cooling comfort',
    ],
    products_used: ['Hygienic Wax System (Honey / Chocolate / Rica / Bean options)', 'Pre-Wax Antiseptic Prep', 'Cooling Botanical Gel & Oil'],
    suitable_for: 'Pre-bridal, vacation prep, festive seasons & complete monthly grooming',
    before_care: ['Retinoid ya isotretinoin lene/lagane walon ko waxing se pehle doctor se poochna chahiye.', 'Session ke din loose comfortable clothes pehnein.'],
    after_care: ['Kam se kam 24 ghante tak body scrub, hot sauna ya swimming pool avoid karein.', 'Fragrance-free aloe lotion se skin calm rakhein.'],
  },

  // ── 8. BODY POLISHING ──────────────────────────────────────────────────
  {
    subcategory_slug: 'salon-body-polishing',
    faqCategorySlug: 'body-polishing',
    name: 'Upper Body Polishing',
    slug: 'guide-upper-body-polishing',
    price: 999,
    duration_mins: 55,
    rating: 4.9,
    reviews_count: 1090,
    badge: 'De-Tan Glow',
    service_mode: 'At Salon / At Home',
    description: 'Arms, shoulders, back aur neck se dead skin aur tan hatakar soft & radiant banane wala 7-step ritual (Approx. 45–60 min).',
    inclusions: 'Skin cleanse + circular gentle exfoliation scrub + steam/warm towel + wipe + brightening/de-tan body pack + rest rinse + moisturiser & SPF',
    image: GUIDE_URLS.body_polishing_oil,
    gallery_images: [
      GUIDE_URLS.body_polishing_oil,
      GUIDE_URLS.body_polishing_hero,
      GUIDE_URLS.spa_massage_hero,
    ],
    overview_text:
      'Arms, shoulders, back aur neck par jama sun-tan aur dead skin hatakar skin ko velvety-soft aur luminous banane wala Upper Body Polishing (Approx. 45–60 min). Off-shoulder, backless ya bridal blouse looks ke liye ideal.',
    overview_images: [GUIDE_URLS.body_polishing_oil, GUIDE_URLS.body_polishing_hero],
    procedure_steps: withStepImages(
      [
        { title: '1. Cleanse', description: 'Skin saaf karna.', duration: '5 mins' },
        { title: '2. Scrub', description: 'Gol-gol haathon se exfoliation.', duration: '12 mins' },
        { title: '3. Steam / warm towel', description: 'Skin ko relax karna.', duration: '8 mins' },
        { title: '4. Wipe / rinse', description: 'Scrub hatana.', duration: '5 mins' },
        { title: '5. Body pack', description: 'Brightening ya de-tan pack.', duration: '10 mins' },
        { title: '6. Rest aur rinse', description: '10–15 min baad saaf karna.', duration: '10 mins' },
        { title: '7. Moisturise', description: 'Lotion aur zarurat par sunscreen.', duration: '5 mins' },
      ],
      [GUIDE_URLS.spa_massage_hero, GUIDE_URLS.body_polishing_oil, GUIDE_URLS.spa_massage_hero, GUIDE_URLS.body_polishing_hero, GUIDE_URLS.body_polishing_hero, GUIDE_URLS.body_polishing_oil, GUIDE_URLS.body_polishing_oil]
    ),
    benefits: [
      'Neck, upper back & arms par se uneven sun tanning visibly light hoti hai',
      'Warm towel relax aur circular exfoliation se blood glow badhta hai',
      'Includes brightening body pack & hydrating sunscreen finish',
    ],
    products_used: ['Micro-Walnut & Botanical Body Scrub', 'Kojic & Vitamin-C Brightening De-Tan Pack', 'Shea-Ceramide Body Lotion + SPF'],
    suitable_for: 'Brides, bridesmaids & anyone with upper-body sun tan or rough texture',
    before_care: ['Waxing ya shaving ke turant baad scrub na karein (48 hours gap rakhein).'],
    after_care: ['Exposed arms/neck par SPF 30+ sunscreen lagayein.', '24 ghante tak harsh chemical soap use na karein.'],
  },
  {
    subcategory_slug: 'salon-body-polishing',
    faqCategorySlug: 'body-polishing',
    name: 'Lower Body Polishing',
    slug: 'guide-lower-body-polishing',
    price: 999,
    duration_mins: 55,
    rating: 4.9,
    reviews_count: 1020,
    badge: 'Silky Glow',
    service_mode: 'At Salon / At Home',
    description: 'Thighs, legs aur feet se dead skin, dryness aur pigmentation hatane wala 7-step brightening polish (Approx. 45–60 min).',
    inclusions: 'Cleanse + circular exfoliating scrub + steam/warm towel relax + wipe rinse + brightening/de-tan body pack + rest rinse + moisturiser & SPF',
    image: GUIDE_URLS.body_polishing_hero,
    gallery_images: [
      GUIDE_URLS.body_polishing_hero,
      GUIDE_URLS.body_polishing_oil,
      GUIDE_URLS.pedicure_soak_massage,
    ],
    overview_text:
      'Thighs, legs, knees aur feet ki dead skin, ingrown bumpiness aur tan hatakar satin-smooth shine dene wala Lower Body Polishing (Approx. 45–60 min). Short dresses, beachwear aur bridal prep ke liye perfect.',
    overview_images: [GUIDE_URLS.body_polishing_hero, GUIDE_URLS.pedicure_soak_massage],
    procedure_steps: withStepImages(
      [
        { title: '1. Cleanse', description: 'Skin saaf karna.', duration: '5 mins' },
        { title: '2. Scrub', description: 'Gol-gol haathon se exfoliation.', duration: '12 mins' },
        { title: '3. Steam / warm towel', description: 'Skin ko relax karna.', duration: '8 mins' },
        { title: '4. Wipe / rinse', description: 'Scrub hatana.', duration: '5 mins' },
        { title: '5. Body pack', description: 'Brightening ya de-tan pack.', duration: '10 mins' },
        { title: '6. Rest aur rinse', description: '10–15 min baad saaf karna.', duration: '10 mins' },
        { title: '7. Moisturise', description: 'Lotion aur zarurat par sunscreen.', duration: '5 mins' },
      ],
      [GUIDE_URLS.pedicure_soak_massage, GUIDE_URLS.body_polishing_hero, GUIDE_URLS.spa_massage_hero, GUIDE_URLS.body_polishing_oil, GUIDE_URLS.body_polishing_hero, GUIDE_URLS.pedicure_soak_massage, GUIDE_URLS.body_polishing_oil]
    ),
    benefits: [
      'Knees, ankles aur calves ka darkness & dry flakiness smooth hota hai',
      'Porous ingrown bumps saaf hokar legs me satin lustre aata hai',
      'Deep lotion hydration jo days tak dryness wapas nahi aane deti',
    ],
    products_used: ['Sugar-Oil Exfoliating Scrub', 'De-Tan & Brightening Clay Body Pack', 'Nourishing Shea & Aloe Lotion'],
    suitable_for: 'Dry legs, footwear tan marks, strawberry skin & pre-bridal body care',
    before_care: ['Waxing ya shaving ke turant baad scrub na karein (kam se kam 48 ghante baad book karein).'],
    after_care: ['Daily shower ke baad damp skin par lotion lock karein.', 'Sandals/shorts pehnne par feet/legs par sunscreen apply karein.'],
  },

  // ── 9. FACIAL / HYDRAFACIAL ────────────────────────────────────────────
  {
    subcategory_slug: 'salon-hydraglo',
    faqCategorySlug: 'hydraglo-facial',
    name: 'HydraFacial',
    slug: 'guide-hydrafacial',
    price: 1999,
    duration_mins: 55,
    rating: 4.9,
    reviews_count: 1840,
    badge: 'Most Booked',
    service_mode: 'At Salon / At Home',
    description: 'Machine se cleansing, vortex exfoliation, gentle peel, suction blackhead extraction aur serum hydration (Approx. 45–60 min).',
    inclusions: 'Skin analysis + cleansing + vortex hydro-tip exfoliation + mild acid pore peel + painless suction extraction + serum hydration infusion + SPF protect',
    image: GUIDE_URLS.hydraglo_facial,
    gallery_images: [
      GUIDE_URLS.hydraglo_facial,
      GUIDE_URLS.hydraglo_hero,
      GUIDE_URLS.hydraglo_campaign,
    ],
    overview_text:
      'Advanced machine technology se multi-step HydraFacial (Approx. 45–60 min): skin ko bina irritation deep cleanse, vortex exfoliate, blackheads painless suction se extract aur hyaluronic/antioxidant serums se plump aur glass-glowing banata hai.',
    overview_images: [GUIDE_URLS.hydraglo_facial, GUIDE_URLS.hydraglo_hero],
    procedure_steps: withStepImages(
      [
        { title: '1. Skin analysis', description: 'Skin type aur concerns.', duration: '5 mins' },
        { title: '2. Cleansing', description: 'Makeup aur oil hatana.', duration: '6 mins' },
        { title: '3. Vortex exfoliation', description: 'Machine tip se dead skin hatana.', duration: '10 mins' },
        { title: '4. Gentle peel', description: 'Mild acid solution se pores dheele karna.', duration: '8 mins' },
        { title: '5. Suction extraction', description: 'Blackheads aur gandagi nikalna.', duration: '10 mins' },
        { title: '6. Hydration infusion', description: 'Serums skin me dalna.', duration: '10 mins' },
        { title: '7. Protect', description: 'Moisturiser aur sunscreen.', duration: '6 mins' },
      ],
      [GUIDE_URLS.hydraglo_campaign, GUIDE_URLS.hydraglo_facial, GUIDE_URLS.hydraglo_hero, GUIDE_URLS.hydraglo_facial, GUIDE_URLS.hydraglo_hero, GUIDE_URLS.hydraglo_campaign, GUIDE_URLS.hydraglo_facial]
    ),
    benefits: [
      'Painful steel pin extraction ke bina clean blackheads & whiteheads',
      'Instant dewy glass-skin glow bina kisi redness ya downtime ke',
      'Fine lines, clogged pores aur dull dehydrated skin ke liye ideal',
    ],
    products_used: ['Sterile Vortex Hydro-Tips', 'Mild AHA/BHA Pore-Loosening Peel Solution', 'Hyaluronic Peptide Hydration Serum & Broad-Spectrum SPF'],
    suitable_for: 'All skin types needing pore detox, glow boost & hydration before big events',
    before_care: [
      'Active acne infection, rosacea flare, sunburn ya pregnancy me pehle skin doctor se poochein.',
      'Session se 3 din pehle strong retinol ya face scrubs band kar dein.',
    ],
    after_care: [
      'Same day heavy makeup ya steam/sauna avoid karein taaki open glow serums absorb ho jayein.',
      'Agle 5–7 din daily broad-spectrum sunscreen zaroor lagayein.',
    ],
  },

  // ── 10. MANICURE & PEDICURE ────────────────────────────────────────────
  {
    subcategory_slug: 'mani-pedi',
    faqCategorySlug: 'mani-pedi',
    name: 'Manicure Process',
    slug: 'guide-manicure-process',
    price: 399,
    duration_mins: 45,
    rating: 4.8,
    reviews_count: 1210,
    badge: 'Classic Care',
    service_mode: 'At Salon / At Home',
    description: 'Clean, soft haath aur sundar nails — soak, cuticle care, scrub, nourishing massage aur classic polish (Approx. 30–60 min).',
    inclusions: 'Old polish removal + trim & shape + warm soak + gentle cuticle push + dead-skin scrub + hand massage + base, colour & top coat',
    image: GUIDE_URLS.manicure_soak,
    gallery_images: [
      GUIDE_URLS.manicure_soak,
      GUIDE_URLS.manipedi_hands_feet,
      GUIDE_URLS.nail_extensions_uv,
    ],
    overview_text:
      'Haathon aur nails ki complete hygiene, softness aur sundar grooming ke liye 7-step Manicure Process (Approx. 30–60 min). Dry cuticles aur tan dead skin hatakar haathon ko baby-soft aur nails ko neatly polished banata hai.',
    overview_images: [GUIDE_URLS.manicure_soak, GUIDE_URLS.manipedi_hands_feet],
    procedure_steps: withStepImages(
      [
        { title: '1. Polish remove', description: 'Purani nail polish hatana.', duration: '4 mins' },
        { title: '2. Shape', description: 'Nails trim aur file.', duration: '7 mins' },
        { title: '3. Soak', description: 'Gungune paani me haath rakhna.', duration: '8 mins' },
        { title: '4. Cuticle care', description: 'Halke se push karna.', duration: '6 mins' },
        { title: '5. Scrub', description: 'Dead skin hatana.', duration: '7 mins' },
        { title: '6. Massage', description: 'Cream se haath ki massage.', duration: '8 mins' },
        { title: '7. Polish', description: 'Base coat, colour, top coat.', duration: '5 mins' },
      ],
      [GUIDE_URLS.manicure_soak, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.manicure_soak, GUIDE_URLS.nail_extensions_uv, GUIDE_URLS.manicure_soak, GUIDE_URLS.manipedi_hands_feet, GUIDE_URLS.manicure_soak]
    ),
    benefits: [
      'Hangnails aur rough cuticles gently smooth hokar nail bed clean dikhta hai',
      'Sugar exfoliation + pressure-point hand massage se instant stress relief',
      'Base coat nail yellowing se bachata hai aur polish shine badhata hai',
    ],
    products_used: ['Acetone-Free Remover', 'Rosewater Soak & Sugar Hand Scrub', 'Vitamin-E Hand Cream & Gloss Lacquer'],
    suitable_for: 'Regular monthly hand care, dry hands & wedding ring prep',
    before_care: ['Agar fingers par koi fresh cut hai to cuticle push skip karwa sakte hain.'],
    after_care: ['Polish 20–30 mins tak air-dry hone dein; haath bag me daalne se bachein.', 'Handwash ke baad light moisturiser apply karein.'],
  },
  {
    subcategory_slug: 'mani-pedi',
    faqCategorySlug: 'mani-pedi',
    name: 'Pedicure Process',
    slug: 'guide-pedicure-process',
    price: 499,
    duration_mins: 60,
    rating: 4.9,
    reviews_count: 1380,
    badge: 'Most Booked',
    service_mode: 'At Salon / At Home',
    description: 'Soft heels aur saaf nails ke liye salt-soak, foot-file heel cleaning, scrub/pack, pair & calf massage aur polish (Approx. 45–75 min).',
    inclusions: 'Polish removal + straight nail trim & shape + warm salt/shampoo soak + foot-file heel cleaning + scrub & pack + foot/calf massage + polish',
    image: GUIDE_URLS.pedicure_soak_massage,
    gallery_images: [
      GUIDE_URLS.pedicure_soak_massage,
      GUIDE_URLS.manipedi_hands_feet,
      GUIDE_URLS.manicure_soak,
    ],
    overview_text:
      'Pairon, cracked heels aur nails ki deep cleaning aur deep relaxation ke liye 7-step Pedicure Process (Approx. 45–75 min). Warm salt soak, heel dead-skin filing, soothing pack aur thakan mitane wali calf massage included hai.',
    overview_images: [GUIDE_URLS.pedicure_soak_massage, GUIDE_URLS.manipedi_hands_feet],
    procedure_steps: withStepImages(
      [
        { title: '1. Polish remove', description: 'Purani polish hatana.', duration: '5 mins' },
        { title: '2. Trim aur shape', description: 'Nails seedhe kaatna (taaki ingrown na ho).', duration: '8 mins' },
        { title: '3. Foot soak', description: 'Salt/shampoo wale gungune paani me.', duration: '12 mins' },
        { title: '4. Heel cleaning', description: 'Foot file se dead skin.', duration: '10 mins' },
        { title: '5. Scrub aur pack', description: 'Exfoliation aur pack.', duration: '10 mins' },
        { title: '6. Massage', description: 'Pair aur calf massage.', duration: '10 mins' },
        { title: '7. Polish', description: 'Base, colour aur top coat.', duration: '5 mins' },
      ],
      [GUIDE_URLS.manipedi_hands_feet, GUIDE_URLS.pedicure_soak_massage, GUIDE_URLS.pedicure_soak_massage, GUIDE_URLS.pedicure_soak_massage, GUIDE_URLS.manipedi_hands_feet, GUIDE_URLS.pedicure_soak_massage, GUIDE_URLS.manicure_soak]
    ),
    benefits: [
      'Nails ko seedha kaatne se painful ingrown toenails ka risk nahi hota',
      'Cracked dry heels & foot odour se instant relief',
      'Relaxing calf & sole massage thakan aur soreness kam karti hai',
    ],
    products_used: ['Epsom Salt & Aromatherapy Foot Soak', 'Sanitised Foot File & Pumice', 'Peppermint Foot Scrub, Cooling Pack & Cream'],
    suitable_for: 'Tired feet, cracked heels, sandals-ready grooming & monthly self-care',
    before_care: ['Diabetes, infection ya khula ghaav ho to pehle doctor se poochein.'],
    after_care: ['Raat ko cotton socks pehnein foot cream lagane ke baad — heels butter-soft rahengi.', 'Open-toe chappal pehen ke aayein taaki fresh polish na kharab ho.'],
  },
];

const buildProductCards = (item) => {
  const imgs = [item.image, ...(item.gallery_images || []), ...(item.overview_images || [])].filter(Boolean);
  return (item.products_used || []).map((prod, idx) => {
    if (prod && typeof prod === 'object') {
      return {
        name: String(prod.name || '').trim(),
        detail: String(prod.detail || '').trim(),
        image: String(prod.image || imgs[idx % imgs.length] || item.image || '').trim(),
      };
    }
    const name = String(prod || '').trim();
    return {
      name,
      detail: `Genuine sealed salon-grade ${name.toLowerCase()} & sterilised equipment prepared fresh for ${item.name}.`,
      image: imgs[idx % imgs.length] || item.image || '',
    };
  });
};

const buildExtraSections = (item) => {
  const imgs = [
    ...(item.gallery_images || []),
    ...(item.overview_images || []),
    item.image,
  ].filter(Boolean);
  const priceLabel = Number(item.price || 0).toLocaleString('en-IN');
  return [
    {
      title: 'Studio Hygiene & Sealed-Product Promise',
      content: `• 100% genuine branded kits opened fresh before your ${item.name} session.\n• Single-use disposable towels, aprons, spatulas & UV/sanitised instruments for complete skin & scalp safety.\n• Transparent flat guide rate of ₹${priceLabel} (${item.duration_mins} mins) with zero hidden add-ons.`,
      image: imgs[1] || imgs[0] || '',
    },
    {
      title: `${item.name} — Session Checklist & Suitability`,
      content: `Best Suited For: ${item.suitable_for || 'All salon guests'}\nService Mode: ${item.service_mode || 'At Salon / At Home'}\nIncluded in Session: ${item.inclusions}\nMandatory Note: Please review the Pre-Care & After-Care instructions above and share any allergy or medical concern during consultation.`,
      image: imgs[2] || imgs[0] || '',
    },
  ];
};

export const SALON_GUIDE_SLUGS = SALON_GUIDE_SERVICES.map((s) => s.slug);

export async function syncSalonGuideServices(db) {
  const { rows: catRows } = await db.query(
    `SELECT id, name, slug FROM categories WHERE LOWER(slug) = 'salon' ORDER BY id ASC LIMIT 1`
  );
  if (!catRows.length) {
    console.warn('[salonGuideServices] Salon category not found — skipping sync');
    return { synced: 0 };
  }
  const salonCat = catRows[0];

  // Discover subcategories columns dynamically so optional image column stays safe
  const { rows: subColRows } = await db.query(
    `SELECT column_name FROM information_schema.columns WHERE table_name = 'subcategories'`
  );
  const subHasImage = subColRows.some((c) => c.column_name === 'image');

  const { rows: existingSubs } = await db.query(
    `SELECT id, slug FROM subcategories WHERE category_id = $1`,
    [salonCat.id]
  );
  const subBySlug = new Map(existingSubs.map((s) => [s.slug, s.id]));

  for (const sub of SALON_GUIDE_SUBCATEGORIES) {
    if (subBySlug.has(sub.slug)) {
      const subId = subBySlug.get(sub.slug);
      if (subHasImage) {
        await db.query(
          `UPDATE subcategories SET name = $1, is_active = 1, image = COALESCE(NULLIF(image, ''), $2) WHERE id = $3`,
          [sub.name, sub.image, subId]
        );
      } else {
        await db.query(
          `UPDATE subcategories SET name = $1, is_active = 1 WHERE id = $2`,
          [sub.name, subId]
        );
      }
    } else {
      const cols = subHasImage
        ? ['category_id', 'name', 'slug', 'sort_order', 'is_active', 'image']
        : ['category_id', 'name', 'slug', 'sort_order', 'is_active'];
      const vals = subHasImage
        ? [salonCat.id, sub.name, sub.slug, sub.sort_order, 1, sub.image]
        : [salonCat.id, sub.name, sub.slug, sub.sort_order, 1];
      const placeholders = vals.map((_, i) => `$${i + 1}`).join(', ');
      const { rows: inserted } = await db.query(
        `INSERT INTO subcategories (${cols.join(', ')}) VALUES (${placeholders}) RETURNING id`,
        vals
      );
      subBySlug.set(sub.slug, inserted[0].id);
    }
  }

  let synced = 0;
  for (const item of SALON_GUIDE_SERVICES) {
    const subId = subBySlug.get(item.subcategory_slug);
    if (!subId) {
      throw new Error(`Missing Salon subcategory for slug: ${item.subcategory_slug}`);
    }

    const faqs = buildDefaultServiceFaqs({
      name: item.name,
      category_slug: item.faqCategorySlug || 'salon',
      subcategory_slug: item.subcategory_slug,
      duration_mins: item.duration_mins,
      price: item.price,
      service_mode: item.service_mode,
    });

    const richDetails = {
      overview_text: item.overview_text,
      overview_images: item.overview_images || [],
      procedure_steps: item.procedure_steps || [],
      benefits: item.benefits || [],
      products_used: buildProductCards(item),
      suitable_for: item.suitable_for || '',
      before_care: item.before_care || [],
      after_care: item.after_care || [],
      faqs,
      extra_sections: buildExtraSections(item),
    };

    const { rows: existing } = await db.query(
      `SELECT id FROM services WHERE slug = $1 LIMIT 1`,
      [item.slug]
    );

    let serviceId;
    if (existing.length) {
      serviceId = existing[0].id;
      await db.query(
        `UPDATE services SET
          category_id = $1,
          subcategory_id = $2,
          name = $3,
          description = $4,
          inclusions = $5,
          duration_mins = $6,
          original_price = $7,
          price = $8,
          rating = $9,
          reviews_count = $10,
          image = $11,
          gallery_images = $12,
          rich_details = $13,
          badge = $14,
          service_mode = $15,
          is_package = 0,
          is_active = 1
        WHERE id = $16`,
        [
          salonCat.id,
          subId,
          item.name,
          item.description,
          item.inclusions,
          item.duration_mins,
          item.price,
          item.price,
          item.rating,
          item.reviews_count,
          item.image,
          JSON.stringify(item.gallery_images),
          JSON.stringify(richDetails),
          item.badge,
          item.service_mode,
          existing[0].id,
        ]
      );
    } else {
      const { rows: insertedSvc } = await db.query(
        `INSERT INTO services (
          category_id, subcategory_id, name, slug, description, inclusions,
          duration_mins, original_price, price, rating, reviews_count,
          image, gallery_images, rich_details, badge, service_mode, is_package, is_active
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, 0, 1) RETURNING id`,
        [
          salonCat.id,
          subId,
          item.name,
          item.slug,
          item.description,
          item.inclusions,
          item.duration_mins,
          item.price,
          item.price,
          item.rating,
          item.reviews_count,
          item.image,
          JSON.stringify(item.gallery_images),
          JSON.stringify(richDetails),
          item.badge,
          item.service_mode,
        ]
      );
      serviceId = insertedSvc[0].id;
    }

    const { rows: revCntRows } = await db.query(
      `SELECT COUNT(*)::int AS cnt FROM reviews WHERE service_id = $1`,
      [serviceId]
    );
    const existingRevCnt = Number(revCntRows[0]?.cnt || 0);
    if (existingRevCnt < 4) {
      const templates = getTemplatesForService({
        name: item.name,
        category_slug: item.faqCategorySlug || 'salon',
        subcategory_slug: item.subcategory_slug,
      });
      const extraGuideReviews = [
        ...templates,
        `Followed all ${item.procedure_steps.length} steps properly during my ${item.name} appointment. Transparent ₹${item.price} pricing and great results!`,
      ];
      for (let j = existingRevCnt; j < 4; j++) {
        const author = INDIAN_NAMES[(serviceId * 7 + j * 11 + synced) % INDIAN_NAMES.length];
        const comment = extraGuideReviews[j % extraGuideReviews.length];
        const starRating = j === 3 ? 4 : 5;
        const isFeatured = j === 0 ? 1 : 0;
        await db.query(
          `INSERT INTO reviews (service_id, user_id, author_name, rating, comment, is_featured, is_verified)
           VALUES ($1, NULL, $2, $3, $4, $5, 1)`,
          [serviceId, author, starRating, comment, isFeatured]
        );
      }
    }
    synced++;
  }

  // Strictly scope gallery_images & detailed steps/overview ONLY to these 27 PDF guide services
  const placeholders = SALON_GUIDE_SLUGS.map((_, i) => `$${i + 1}`).join(', ');
  const { rows: nonGuideRows } = await db.query(
    `SELECT id, name, rich_details, gallery_images FROM services WHERE slug IS NULL OR slug NOT IN (${placeholders})`,
    SALON_GUIDE_SLUGS
  );
  let cleaned = 0;
  for (const row of nonGuideRows) {
    let rd = {};
    try {
      rd = row.rich_details ? (typeof row.rich_details === 'string' ? JSON.parse(row.rich_details) : row.rich_details) : {};
    } catch {
      rd = {};
    }
    const hasStepsOrOverview =
      (Array.isArray(rd.procedure_steps) && rd.procedure_steps.length > 0) ||
      (Array.isArray(rd.overview_images) && rd.overview_images.length > 0) ||
      Boolean(rd.overview_text && String(rd.overview_text).trim());
    let gi = [];
    try {
      gi = row.gallery_images ? (typeof row.gallery_images === 'string' ? JSON.parse(row.gallery_images) : row.gallery_images) : [];
    } catch {
      gi = [];
    }
    if (hasStepsOrOverview || gi.length > 0) {
      const pruned = {
        overview_text: '',
        overview_images: [],
        procedure_steps: [],
        benefits: [],
        products_used: [],
        suitable_for: '',
        before_care: [],
        after_care: [],
        faqs: Array.isArray(rd.faqs) ? rd.faqs : [],
        extra_sections: [],
      };
      await db.query(
        `UPDATE services SET gallery_images = '[]', rich_details = $1 WHERE id = $2`,
        [JSON.stringify(pruned), row.id]
      );
      cleaned++;
    }
  }

  return { synced, cleaned, totalGuideSlugs: SALON_GUIDE_SLUGS.length };
}
