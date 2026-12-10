export const MAIN_CATEGORIES = [
  {
    name: 'Salon',
    slug: 'salon',
    icon: 'Sparkles',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    description: 'Waxing, Facial, Mani-Pedi, Clean-Up, Hair, Threading & Insta Light Packs',
    sort_order: 1
  },
  {
    name: 'Spa',
    slug: 'spa',
    icon: 'Flower2',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
    description: 'Korean Spa Rituals, Aromatherapy, Deep Tissue & Pain-Relief Massages',
    sort_order: 2
  },
  {
    name: 'HydraGlo Facial',
    slug: 'hydraglo-facial',
    icon: 'Droplets',
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
    description: '14-Step Korean HydraGlo Machine Facials, Derma & Collagen Anti-Ageing',
    sort_order: 3
  },
  {
    name: 'Laser',
    slug: 'laser',
    icon: 'Zap',
    image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80',
    description: 'Painless Triple-Wavelength Diode Laser Hair Reduction & Skin Brightening',
    sort_order: 4
  },
  {
    name: 'Body Polishing',
    slug: 'body-polishing',
    icon: 'Sun',
    image: 'https://images.unsplash.com/photo-1519824145371-296894a0daa9?auto=format&fit=crop&w=600&q=80',
    description: 'Korean 7-Step Body Polishing, Bridal Ubtan Glow & Exfoliation Rituals',
    sort_order: 5
  },
  {
    name: 'Body Toning',
    slug: 'body-toning',
    icon: 'Activity',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80',
    description: 'Inch-Loss Cryo Toning, Lymphatic Sculpting, Firming & Detox Wraps',
    sort_order: 6
  },
  {
    name: 'Makeup',
    slug: 'makeup',
    icon: 'Crown',
    image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=600&q=80',
    description: 'Bridal, Engagement, Party & Eye Makeup, Hair Styles, Saree Draping & Packages',
    sort_order: 7
  }
];

// [mainCategorySlug, name, slug, sort_order]
export const SUBCATEGORIES = [
  // Salon (10 subcategories)
  ['salon', 'Waxing', 'waxing', 1],
  ['salon', 'Facial', 'facial', 2],
  ['salon', 'Mani-Pedi', 'mani-pedi', 3],
  ['salon', 'HydraGlo Facial', 'salon-hydraglo', 4],
  ['salon', 'Body Polishing', 'salon-body-polishing', 5],
  ['salon', 'Clean-Up', 'clean-up', 6],
  ['salon', 'Bleach, Dtan & Scrub', 'bleach-dtan-scrub', 7],
  ['salon', 'Hair', 'hair', 8],
  ['salon', 'Threading & Face Wax', 'threading-face-wax', 9],
  ['salon', 'Insta Light Pack', 'insta-light-pack', 10],
  ['salon', 'Botox & Hair Treatments', 'botox-hair-treatments', 11],

  // Spa (4 subcategories)
  ['spa', 'Korean & Luxury Spa', 'korean-luxury-spa', 1],
  ['spa', 'Aromatherapy & De-Stress', 'aromatherapy-destress', 2],
  ['spa', 'Deep Tissue & Pain Relief', 'deep-tissue-pain-relief', 3],
  ['spa', 'Head, Foot & Express Spa', 'head-foot-express-spa', 4],

  // HydraGlo Facial (3 subcategories)
  ['hydraglo-facial', 'Korean HydraGlo Machine', 'korean-hydraglo-machine', 1],
  ['hydraglo-facial', 'Derma & Clinical Facials', 'derma-clinical-facials', 2],
  ['hydraglo-facial', 'Collagen & Anti-Ageing', 'collagen-anti-ageing', 3],

  // Laser (4 subcategories)
  ['laser', 'Full Body Laser', 'full-body-laser', 1],
  ['laser', 'Face & Underarms Laser', 'face-underarms-laser', 2],
  ['laser', 'Arms, Legs & Bikini Laser', 'arms-legs-bikini-laser', 3],
  ['laser', 'Laser Skin & Pigmentation', 'laser-skin-pigmentation', 4],

  // Body Polishing & Body Facial (4 subcategories)
  ['body-polishing', 'Body Facial', 'body-facial', 1],
  ['body-polishing', 'Korean Body Polishing', 'korean-body-polishing', 2],
  ['body-polishing', 'Bridal & Ubtan Polishing', 'bridal-ubtan-polishing', 3],
  ['body-polishing', 'Body Scrub & Exfoliation', 'body-scrub-exfoliation', 4],

  // Body Toning (3 subcategories)
  ['body-toning', 'Inch-Loss & Slimming', 'inch-loss-slimming', 1],
  ['body-toning', 'Sculpting & Firming', 'sculpting-firming', 2],
  ['body-toning', 'Cellulite & Detox Wraps', 'cellulite-detox-wraps', 3],

  // Makeup (9 subcategories)
  ['makeup', 'Bridal Makeup', 'bridal-makeup', 1],
  ['makeup', 'Engagement Makeup', 'engagement-makeup', 2],
  ['makeup', 'Party Makeup', 'party-makeup', 3],
  ['makeup', 'Eye Makeup', 'eye-makeup', 4],
  ['makeup', 'Hair Styles', 'hair-styles', 5],
  ['makeup', 'Saree Draping', 'saree-draping', 6],
  ['makeup', 'Wedding Packages', 'wedding-packages', 7],
  ['makeup', 'Best Packages', 'best-makeup-packages', 8],
  ['makeup', 'Add-Ons & Others', 'makeup-addons', 9]
];

// [mainCatSlug, subCatSlug, name, description, duration_mins, original_price, price, badge, is_package]
export const ALL_SERVICES = [
  // ================= SALON -> WAXING (13) =================
  ['salon', 'waxing', 'Full Arms + Full Legs + Underarms Japanese Fuji Gel Wax', 'Painless Japanese Fuji Gel Wax cartridge for smooth, gentle hair removal (Mount Fuji Edition)', 75, 1198, 679, 'Top Selling • 43% OFF', 1],
  ['salon', 'waxing', 'Full Arms + Full Legs + Underarms Korean Waxing Ritual', 'Korean waxing ritual with skin-prep and post-wax soothing treatment', 80, 1698, 899, 'Top Selling • 47% OFF', 1],
  ['salon', 'waxing', 'Full Arms + Full Legs + Underarms Rica Gold Roll On Wax', 'Premium Italian Rica Gold roll-on wax, virtually painless depilation', 75, 1298, 879, 'Top Selling • 32% OFF', 1],
  ['salon', 'waxing', 'Stripless Korean Bikini Wax', 'Gentle stripless hot peel-off wax | Free disposable hygiene kit included', 30, 1499, 899, '40% OFF', 0],
  ['salon', 'waxing', 'Intimate Korean Bean Wax', 'Peel-off + Less Painful + Hygienic Korean Bean formulation', 25, 199, 92, '54% OFF', 0],
  ['salon', 'waxing', 'Full Arms + Full Legs + Underarms Rica Wax (Pot)', 'Classic Italian Rica liposoluble wax with warm wooden spatula technique', 75, 799, 565, '29% OFF', 1],
  ['salon', 'waxing', 'Soft Skin Ritual Package', 'Korean Waxing + Rica Wax + Threading combined package', 105, 1999, 1048, 'Package • 48% OFF', 1],
  ['salon', 'waxing', 'Korean Waxing Ritual (Single Body Parts)', 'Custom body part waxing with Korean formulation', 30, 599, 449, '25% OFF', 0],
  ['salon', 'waxing', 'Rica Gold Roll On Wax (Single Parts)', '100% Painless Warm Roll On Wax for custom sections', 30, 599, 439, '27% OFF', 0],
  ['salon', 'waxing', 'Honey Wax (Rica)', 'Natural honey-enriched gentle strip wax', 30, 299, 219, '27% OFF', 0],
  ['salon', 'waxing', 'Rica Wax (Lip / Facial Regions)', 'Rica delicate zone wax with zinc oxide for sensitive skin', 15, 399, 319, '20% OFF', 0],
  ['salon', 'waxing', 'Intimate Bikini Wax (Custom Options)', 'Hygienic stripless wax for bikini line and intimate area', 25, 299, 193, '35% OFF', 0],
  ['salon', 'waxing', 'Upper Lips Waxing Add-On', 'Quick peel-off wax for upper lip region', 5, 100, 76, '24% OFF', 0],

  // ================= SALON -> FACIAL (21) =================
  ['salon', 'facial', 'Moroccan Argan Oil Facial', '6 Steps Facial with pure Moroccan Argan Oil for all skin types', 65, 2000, 939, 'Featured • 53% OFF', 0],
  ['salon', 'facial', 'Detan Facial (Organica Da Roma)', '5 Steps Facial with Tomato Seed Oil to clear sun tan and restore glow', 65, 1499, 749, '50% OFF', 0],
  ['salon', 'facial', 'Boutique Fruit Facial', '5 Steps Facial packed with natural fruit extracts for youthful shine', 65, 1499, 749, '50% OFF', 0],
  ['salon', 'facial', 'O2+ Bridal Facial', '6 Steps all-in-one bridal radiance ritual with diamond glow formula', 80, 1999, 1049, 'Bridal • 48% OFF', 0],
  ['salon', 'facial', 'O2+ Saundarya Facial', '7 Steps natural herbal Saundarya ingredients for organic radiance', 75, 1999, 1199, 'Ayurvedic • 40% OFF', 0],
  ['salon', 'facial', 'Korean Glass Facial', '14 Steps 2-in-1 hydrating facial & Hydra Glow for translucent skin', 90, 2499, 1249, 'Top Selling • 50% OFF', 0],
  ['salon', 'facial', 'Korean Facial & Galvano Ultrasound Duo', 'Includes Korean Sheet Mask + ultrasound deep active absorption', 90, 3499, 1749, 'Top Selling • 50% OFF', 0],
  ['salon', 'facial', 'O2+ Shine & Glow Facial', '6 Steps Facial for lasting skin shine, hydration & tan removal', 75, 2398, 1199, 'Top Selling • 50% OFF', 0],
  ['salon', 'facial', 'Vit-C Brightening Facial', '5 Steps Facial brightening skin from within with antioxidant boost', 65, 1498, 749, 'Top Selling • 50% OFF', 0],
  ['salon', 'facial', 'Skin Tightening Facial (Youthful Art)', '5 Steps Facial designed to target 7 signs of ageing & firm contours', 65, 1498, 749, 'Top Selling • 50% OFF', 0],
  ['salon', 'facial', 'Ultimate Pampering Pack', 'Korean Facial + Mani-Pedi + Underarm Threading full wellness bundle', 150, 4499, 2149, 'Package • 52% OFF', 1],
  ['salon', 'facial', 'Glow & Gleam Combo', 'Korean Facial + Full Roll-On Wax + Threading complete makeover', 120, 3999, 1968, 'Package • 51% OFF', 1],
  ['salon', 'facial', 'O2+ Stay Young Facial', '8 Steps Facial infused with Red Wine and Japanese Sea Algae', 80, 2498, 1249, 'Premium • 50% OFF', 0],
  ['salon', 'facial', 'Berry Blend Ice Cream Facial', '7 Steps Facial berry-licious dessert nutrient infusion for tired skin', 75, 1999, 1049, 'Premium • 48% OFF', 0],
  ['salon', 'facial', 'Eye Mask + Jade Roller Massage', 'Eye mask paired with relaxing lymphatic drainage roller massage', 8, 450, 89, '80% OFF', 0],
  ['salon', 'facial', 'Sheet Mask + Jade Roller Face Massage', 'Serum-soaked sheet mask + cool jade rolling for deep serum penetration', 8, 450, 103, '77% OFF', 0],
  ['salon', 'facial', 'Jade Roller & Gua Sha Face Massage', '100% natural rose quartz stone tool for jawline contouring and sculpting', 5, 200, 48, '76% OFF', 0],
  ['salon', 'facial', 'Detan - Face & Neck Add-On', 'Instant detanning treatment for face and neck region', 15, 349, 209, '40% OFF', 0],
  ['salon', 'facial', 'Bleach - Face & Neck Add-On', 'Face & neck brightening bleach treatment add-on', 15, 349, 209, '40% OFF', 0],
  ['salon', 'facial', 'Eye Mask (Relax The Eyes)', '15 mins cooling hydrogel therapy for dark circles & puffed eyes', 15, 149, 79, '47% OFF', 0],
  ['salon', 'facial', 'Sara D-Tan Pack Add-On', 'Sara professional cosmetic d-tan treatment add-on', 15, 499, 299, '40% OFF', 0],

  // ================= SALON -> MANI-PEDI (21) =================
  ['salon', 'mani-pedi', 'Korean Mani & Pedi', 'Complete Korean ritual for hands and feet with deep exfoliation & mask', 90, 1498, 1087, 'Bestseller • 27% OFF', 1],
  ['salon', 'mani-pedi', 'Classic Mani & Pedi', 'Essential nail shaping, cuticle cleaning, scrub & moisturizing massage', 75, 1398, 797, '43% OFF', 1],
  ['salon', 'mani-pedi', 'Ice Cream Manicure & Pedicure', 'Blueberry-infused cream treat combo for hands and feet', 85, 1498, 890, '41% OFF', 1],
  ['salon', 'mani-pedi', 'Korean Luxe Pedicure', 'Luxurious Korean foot soak, dead skin peel scrub & nourishing pack', 60, 1198, 749, '37% OFF', 0],
  ['salon', 'mani-pedi', 'Classic Pedicure', 'Foot soaking, scrubbing, cuticle removal, massage and heel smoothing', 45, 599, 399, '33% OFF', 0],
  ['salon', 'mani-pedi', 'O2+ Pedicure', 'Oxygenating pedicure kit for tan lightening and cracked heel relief', 60, 1198, 799, '33% OFF', 0],
  ['salon', 'mani-pedi', 'Ice Cream Pedicure', 'Aromatic ice cream pedicure with rich fruit butters and softening soak', 55, 899, 499, '44% OFF', 0],
  ['salon', 'mani-pedi', 'Sara Pedicure', 'Sara professional cosmetic pedicure pack for deep skin conditioning', 60, 899, 619, '31% OFF', 0],
  ['salon', 'mani-pedi', 'Cut, File & Polish (Feet)', 'Quick toenail trim, file, buffing, and high shine polish', 15, 199, 119, '40% OFF', 0],
  ['salon', 'mani-pedi', 'Nail Paint Apply (Feet)', 'Clean professional nail lacquer application for toenails', 10, 199, 60, '70% OFF', 0],
  ['salon', 'mani-pedi', 'Classic Manicure', 'Hand soak, scrub, cuticle trimming, relaxing massage & nail shaping', 35, 599, 409, '32% OFF', 0],
  ['salon', 'mani-pedi', 'O2+ Manicure', 'Oxygenating brightening manicure with deep nourishing cream', 50, 899, 619, '31% OFF', 0],
  ['salon', 'mani-pedi', 'Sara Manicure', 'Sara professional manicure kit for soft, glowing hands', 50, 799, 539, '33% OFF', 0],
  ['salon', 'mani-pedi', 'Ice Cream Manicure (Classic)', 'Fruity blueberry ice cream manicure with rich hydrating oils', 45, 699, 449, '36% OFF', 0],
  ['salon', 'mani-pedi', 'Ice Cream Manicure (Premium)', 'Rich cream formulation for deep skin softening & glossy nail shine', 45, 1099, 669, '39% OFF', 0],
  ['salon', 'mani-pedi', 'Cut, File & Polish (Hands - 20 mins)', 'Detailed nail buffing, shaping, edge smoothing & polish', 20, 299, 120, '60% OFF', 0],
  ['salon', 'mani-pedi', 'Nail Paint Apply (Hands)', 'Clean professional nail lacquer application for fingernails', 10, 199, 60, '70% OFF', 0],
  ['salon', 'mani-pedi', 'Bubble Jelly Foot Soak', 'Aromatic soothing jelly crystals foot soak for cracked heels', 8, 199, 99, '50% OFF', 0],
  ['salon', 'mani-pedi', 'Eyebrows Threading (Mani-Pedi Add-On)', 'Quick precision eyebrow shaping while relaxing in mani-pedi', 7, 49, 42, '14% OFF', 0],
  ['salon', 'mani-pedi', 'Upper Lips Waxing (Mani-Pedi Add-On)', 'Quick peel-off wax for upper lip add-on', 5, 100, 76, '24% OFF', 0],
  ['salon', 'mani-pedi', 'Upper Lips Threading (Mani-Pedi Add-On)', 'Quick organic thread hair removal for upper lips add-on', 5, 49, 30, '39% OFF', 0],

  // ================= SALON -> HYDRAGLO FACIAL & BODY POLISHING =================
  ['salon', 'salon-hydraglo', 'Express Salon HydraGlo Cleanup', 'Quick 6-step vacuum pore cleansing & hydra serum infusion at home', 45, 1999, 1199, '40% OFF', 0],
  ['salon', 'salon-hydraglo', 'Express 6-Step Lunchtime HydraFacial', 'Fast vortex cleansing, gentle glycolic peel, suction & hyaluronic hydration', 40, 1899, 1099, 'Popular • 42% OFF', 0],
  ['salon', 'salon-hydraglo', 'HydraFacial + O3+ D-Tan Glow Combo', 'Deep vacuum HydraFacial combined with O3+ brightening D-Tan pack', 75, 3199, 1799, 'Combo • 44% OFF', 1],
  ['salon', 'salon-body-polishing', 'Salon Express Arms & Back Polishing', 'Tan removal scrub, soothing serum & brightening pack for party wear', 45, 1499, 799, '47% OFF', 0],

  // ================= SALON -> CLEAN-UP (20) =================
  ['salon', 'clean-up', 'Korean Clean Up', '7 Steps Clean-Up | Free Silicone Face Brush Included', 45, 1198, 699, 'Top Selling • 42% OFF', 0],
  ['salon', 'clean-up', 'O2+ Detan Clean-Up', '5 Steps Clean-Up | Most Trusted Brand Since 1996 | Clears Tan & Lightens Dull Skin Tone', 45, 999, 819, 'Top Selling • 18% OFF', 0],
  ['salon', 'clean-up', 'Sara Dtan Clean-Up', '4 Steps Clean-Up | Sara Professional Cosmetic | 4 Steps for Collagen Boost', 45, 999, 599, 'Top Selling • 40% OFF', 0],
  ['salon', 'clean-up', 'Vit-C Brightening Clean-Up', '5 Steps Clean-Up | Brighten Dull Skin Instantly | Enriched With Pure Vitamin C & Niacinamide', 45, 999, 679, 'Top Selling • 32% OFF', 0],
  ['salon', 'clean-up', 'Detan Clean-Up', '5 Steps Clean-Up | Detan On, Tan Gone | Mild exfoliation & tan-removing pack', 45, 999, 679, '32% OFF', 0],
  ['salon', 'clean-up', 'Fruit Clean-Up', '5 Steps Clean-Up | Gives You A Fruity Glow | Fruit acids to unblock pores and refresh skin', 45, 999, 679, '32% OFF', 0],
  ['salon', 'clean-up', 'Skin Tightening Clean-Up', '5 Steps Clean-Up | Treats the 7 Signs of Ageing | Tightening serum to firm skin & minimize pores', 45, 999, 679, '32% OFF', 0],
  ['salon', 'clean-up', 'O2+ Pore Clean-Up', '5 Steps Clean-Up | Free Eye Mask Included | Pore-fect For You | Deep blackhead removal', 45, 999, 819, '18% OFF', 0],
  ['salon', 'clean-up', '3 in 1 LED Light Therapy Face Mask', 'Phototherapy with Red, Blue & Orange LED lights for collagen & acne | Add On', 10, 299, 99, '67% OFF', 0],
  ['salon', 'clean-up', 'Marine Algae Peel-Off Gel Mask', 'Rich ocean minerals for soothing cooling hydration and tight pores', 25, 499, 299, '40% OFF', 0],
  ['salon', 'clean-up', 'Charcoal Algae Peel-Off Mousse Face Mask', 'Activated carbon mousse absorbing excess sebum and blackheads', 25, 499, 299, '40% OFF', 0],
  ['salon', 'clean-up', 'Korean Day & Night Sheet Mask', 'Product Only | Intensive day & night hydration sheet mask', 5, 349, 159, 'Product Only • 54% OFF', 0],
  ['salon', 'clean-up', 'Vitamin-C Face Serum', 'Product Only | Pure antioxidant brightening Vitamin-C serum', 5, 699, 419, 'Product Only • 40% OFF', 0],
  ['salon', 'clean-up', 'Jade Stone Face Roller & Gua Sha Face Massage', '100% natural rose quartz stone tool for jawline contouring and sculpting', 5, 200, 48, '76% OFF', 0],
  ['salon', 'clean-up', 'Eye Mask + Jade Roller Massage (Clean-Up)', 'Eye mask paired with relaxing lymphatic drainage roller massage', 8, 450, 89, '80% OFF', 0],
  ['salon', 'clean-up', 'Sheet Mask + Jade Roller Face Massage (Clean-Up)', 'Serum-soaked sheet mask + cool jade rolling for deep serum penetration', 8, 450, 103, '77% OFF', 0],
  ['salon', 'clean-up', 'Face & Neck Massage (Clean-Up Add-On)', 'Relaxing face & neck lymphatic drainage massage', 20, 499, 219, '56% OFF', 0],
  ['salon', 'clean-up', 'De-Tan (Face & Neck) - Clean-Up', 'Deep tan removal for sun-exposed face and neck zones', 15, 349, 209, '40% OFF', 0],
  ['salon', 'clean-up', 'Eyebrows Threading (Clean-Up Add-On)', 'Quick precision eyebrow shaping with organic thread', 7, 49, 42, '14% OFF', 0],
  ['salon', 'clean-up', 'Upper Lips Threading (Clean-Up Add-On)', 'Quick organic thread hair removal for upper lips', 5, 49, 30, '39% OFF', 0],

  // ================= SALON -> BLEACH, DTAN & SCRUB (14) =================
  ['salon', 'bleach-dtan-scrub', 'Korean Full Body Scrub', 'Your monthly exfoliation ritual | Fewer bumps, Silky soft body skin | Deep Exfoliation For Soft & Glowing Skin', 60, 1100, 558, 'Top Selling • 49% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Korean Gluta Glow Bleach', 'Want brighter skin? Brighten in minutes | Covers face & neck, Body areas also covered', 30, 299, 206, 'Top Selling • 31% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Detan Mask Treatment', 'Sun stole your glow? We bring it back | Restores lost glow, Works on all skin types | Removes stubborn sun tan', 25, 349, 239, 'Top Selling • 32% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Bleach - Face & Neck', 'Gentle bleach formulation for facial and neck hair lightening', 15, 349, 209, '40% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'De-Tan - Face & Neck (D-Tan)', 'Deep tan removal for sun-exposed face and neck zones', 15, 349, 209, '40% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'O3+ D-Tan Pack (Face & Neck)', 'Authentic O3+ professional D-Tan pack to remove deep sun tan & brighten instantly', 20, 599, 349, 'Bestseller • 42% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Raaga Professional D-Tan (Face & Neck)', 'Kojic & milk-enriched Raaga D-Tan cream for gentle tan removal and glow', 20, 499, 299, '40% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Full Arms + Underarms D-Tan', 'Complete arms & underarms tan removal pack with soothing post-care lotion', 30, 749, 449, '40% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Full Legs D-Tan Pack', 'Deep tan removal treatment for sun-tanned legs and feet', 35, 899, 549, '39% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Back & Blouse-Line D-Tan', 'Even-tone tan removal pack for upper & full back area', 25, 649, 399, '39% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Full Body O3+ / Raaga D-Tan Treatment', 'Head-to-toe professional D-Tan ritual for uniform brightness and smooth skin', 60, 2199, 1299, 'Top Selling • 41% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'OxyLife / Fem Gold Bleach (Face & Neck)', 'Gentle oxygen-infused gold bleach for instant radiant glow & facial hair lightening', 20, 399, 249, '38% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'O3+ Meladerm Protein Bleach (Face & Neck)', 'Ammonia-free soothing protein bleach safe for sensitive skin', 25, 649, 399, 'Bestseller • 39% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Full Arms + Underarms Bleach', 'Gentle creme bleach for bright, even-toned arms and underarms', 25, 649, 399, '39% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Full Back Bleach', 'Even brightening bleach treatment for full back & shoulders', 25, 599, 349, '42% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Full Legs Bleach', 'Gentle hydrating creme bleach for smooth, bright legs', 30, 799, 499, '38% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Full Body Bleach (OxyLife / Herbal)', 'Complete full-body gentle creme bleach with soothing post-bleach lotion', 55, 1899, 1099, '42% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Marine Algae Peel-Off Gel Mask (D-Tan)', 'Rich ocean minerals for soothing cooling hydration and tight pores', 25, 499, 299, '40% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Charcoal Algae Peel-Off Mousse Face Mask (D-Tan)', 'Activated carbon mousse absorbing excess sebum and blackheads', 25, 499, 299, '40% OFF', 0],
  ['salon', 'bleach-dtan-scrub', '3 in 1 LED Light Therapy Face Mask (D-Tan)', 'Phototherapy with Red, Blue & Orange LED lights for collagen & acne | Add On', 10, 299, 99, '67% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Korean Day & Night Sheet Mask (D-Tan)', 'Product Only | Intensive day & night hydration sheet mask', 5, 349, 159, '54% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Korean Oxy & Hydra Sheet Mask', 'Intensive oxygen and hydration sheet mask for rapid skin recovery', 15, 299, 149, '50% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Face & Neck Massage Add-On', 'Relaxing face & neck lymphatic drainage massage', 20, 499, 219, '56% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Jade Roller & Gua Sha Face Massage (Add-On)', '100% natural rose quartz stone tool for jawline contouring and sculpting', 5, 200, 48, '76% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Eyebrows Threading Add-On (D-Tan)', 'Quick precision eyebrow shaping with organic thread', 7, 49, 42, '14% OFF', 0],
  ['salon', 'bleach-dtan-scrub', 'Upper Lips Threading Add-On (D-Tan)', 'Quick organic thread hair removal for upper lips', 5, 49, 30, '39% OFF', 0],

  // ================= SALON -> HAIR (5) =================
  ['salon', 'hair', 'Korean Hair Spa', 'Korean Hair Spa with scalp revitalizing mask | Free Gifts Included', 60, 1600, 1149, 'Bestseller • 28% OFF', 0],
  ['salon', 'hair', 'Hair Colour Application (Root Touch-Up)', "Touch up only with customer's hair colour product", 40, 700, 240, '66% OFF', 0],
  ['salon', 'hair', 'Head Massage (15 mins)', 'Relaxing pressure-point dry or oil head massage for stress relief', 15, 299, 148, '51% OFF', 0],
  ['salon', 'hair', 'Head Massage (30 mins)', 'Deep tissue head, neck & shoulder tension release massage', 30, 589, 238, '60% OFF', 0],
  ['salon', 'hair', 'Henna Application', "Even henna paste application using customer's own product", 45, 299, 180, '40% OFF', 0],

  // ================= SALON -> THREADING & FACE WAX (13) =================
  ['salon', 'threading-face-wax', 'Threading (Eyebrows / Forehead / Face)', 'Precision organic cotton threading for eyebrows, upper lip, or face', 10, 40, 30, '25% OFF', 0],
  ['salon', 'threading-face-wax', 'Face Wax (Korean Bean Peel-Off)', 'Korean bean peel-off painless wax for delicate facial skin', 20, 99, 71, '28% OFF', 0],
  ['salon', 'threading-face-wax', 'Eyebrows Threading Add-On', 'Quick precision eyebrow shaping with organic thread', 7, 49, 42, '14% OFF', 0],
  ['salon', 'threading-face-wax', 'Upper Lips Threading Add-On', 'Quick organic thread hair removal for upper lips', 5, 49, 30, '39% OFF', 0],
  ['salon', 'threading-face-wax', 'Forehead Threading Add-On', 'Clean hair removal and shaping for forehead area', 5, 49, 30, '39% OFF', 0],
  ['salon', 'threading-face-wax', 'Chin & Jawline Threading', 'Gentle organic thread hair removal for chin & jawline', 5, 49, 30, '39% OFF', 0],
  ['salon', 'threading-face-wax', 'Sidelocks / Sideburns Threading', 'Neat facial framing by removing sidelock & cheek fuzz', 10, 69, 49, '29% OFF', 0],
  ['salon', 'threading-face-wax', 'Full Face Threading (Brows + Lip + Chin + Forehead)', 'Complete organic facial threading for smooth makeup-ready skin', 20, 199, 129, 'Bestseller • 35% OFF', 0],
  ['salon', 'threading-face-wax', 'Eyebrow + Upper Lip + Chin Combo', 'Quick 3-zone facial threading grooming combo', 15, 129, 89, '31% OFF', 0],
  ['salon', 'threading-face-wax', 'Upper Lips Waxing Add-On (Face)', 'Quick peel-off wax for upper lip hair removal', 5, 100, 76, '24% OFF', 0],
  ['salon', 'threading-face-wax', 'Chin & Jawline Peel-Off Face Wax', 'Low-temp gentle peel-off wax for coarse chin hair', 10, 119, 79, '34% OFF', 0],
  ['salon', 'threading-face-wax', 'Full Face Painless Rica / Bean Peel-Off Wax', 'Complete facial hair removal with soothing aloe post-wax gel', 25, 299, 199, 'Bestseller • 33% OFF', 0],
  ['salon', 'threading-face-wax', 'Nose & Ear Safe Hair Waxing', 'Hygienic warm bean-wax tip removal for nostrils & outer ear', 10, 149, 99, '34% OFF', 0],

  // ================= SALON -> BOTOX & HAIR TREATMENTS (4) =================
  ['salon', 'botox-hair-treatments', 'Hair Botox Smoothing & Repair Treatment', 'Deep keratin-collagen infusion to eliminate frizz, seal split ends & add mirror shine', 120, 4999, 2999, 'Bestseller • 40% OFF', 0],
  ['salon', 'botox-hair-treatments', 'Korean Cysteine & Keratin Smoothing', 'Formaldehyde-free protein smoothing for silky manageable hair up to 4 months', 120, 5499, 3499, '36% OFF', 0],
  ['salon', 'botox-hair-treatments', 'Nanoplastia Hair Reconstruction', 'Organic amino-acid hair straightening & deep nourishment for damaged hair', 150, 6499, 3999, 'Signature • 38% OFF', 0],
  ['salon', 'botox-hair-treatments', 'Express Botox Frizz Control Spa', '60-minute deep-conditioning botox ampoule mask & steam ritual', 60, 2499, 1499, '40% OFF', 0],

  // ================= SALON -> INSTA LIGHT PACK (4) =================
  ['salon', 'insta-light-pack', 'Underarms Insta Light Pack', 'Instant skin brightening and tan removal pack for underarms', 25, 999, 249, '75% OFF', 0],
  ['salon', 'insta-light-pack', 'Neck Insta Light Pack', 'Instant skin brightening and tan removal pack for neck', 25, 999, 249, '75% OFF', 0],
  ['salon', 'insta-light-pack', 'Elbows Insta Light Pack', 'Instant skin brightening and dead skin removal for elbows', 25, 999, 249, '75% OFF', 0],
  ['salon', 'insta-light-pack', 'Knees Insta Light Pack', 'Instant skin lightening and softening pack for dark knees', 25, 999, 249, '75% OFF', 0],

  // ================= 2. SPA (10) =================
  ['spa', 'korean-luxury-spa', 'Korean Sensory Healing Spa Ritual', 'Full-body Korean lymphatic relaxation with warm herbal poultice & 8 free self-care gifts', 75, 2999, 1599, 'Signature • 47% OFF', 1],
  ['spa', 'korean-luxury-spa', 'Balinese Warm Oil Full Body Spa', 'Long rhythmic palm strokes with warm sandalwood & jasmine essential oils', 60, 2299, 1299, '43% OFF', 0],
  ['spa', 'aromatherapy-destress', 'Aromatherapy Lavender Stress-Relief Spa', 'Soothing French lavender oil massage to calm nerves and improve sleep quality', 60, 1999, 1199, 'Bestseller • 40% OFF', 0],
  ['spa', 'aromatherapy-destress', 'Swedish Relaxation Full Body Massage', 'Gentle-to-medium pressure effleurage strokes for complete body rejuvenation', 60, 1899, 1099, '42% OFF', 0],
  ['spa', 'aromatherapy-destress', 'Hot Stone & Rose Quartz Body Spa', 'Heated basalt stones melt muscle knots and restore energy balance', 75, 2799, 1549, '45% OFF', 0],
  ['spa', 'deep-tissue-pain-relief', 'Deep Tissue Back & Shoulder Pain Relief', 'Targeted myofascial release for stiff neck, lower back pain & posture fatigue', 45, 1499, 899, '40% OFF', 0],
  ['spa', 'deep-tissue-pain-relief', 'Abhyanga Ayurvedic Muscle Recovery Spa', 'Traditional warm sesame & ashwagandha oil massage for joint mobility', 60, 2199, 1249, '43% OFF', 0],
  ['spa', 'head-foot-express-spa', 'Foot Reflexology & Calf Massage', 'Acupressure foot soak + 30-min sole & calf fatigue relief massage', 40, 999, 549, '45% OFF', 0],
  ['spa', 'head-foot-express-spa', 'Neck, Back & Head Express De-Stress', '30-minute seated or massage-bed upper body tension release at home', 30, 899, 499, '44% OFF', 0],
  ['spa', 'head-foot-express-spa', 'Post-Natal Gentle Recovery Massage', 'Nurturing warm almond oil massage designed for new mothers', 60, 2499, 1399, '44% OFF', 0],

  // ================= 3. HYDRAGLO FACIAL (13) =================
  ['hydraglo-facial', 'korean-hydraglo-machine', 'Korean HydraGlo 14-Step Glass Skin Facial', 'Vacuum hydro-peel suction, vortex hyaluronic infusion, cryo-hammer & LED mask', 90, 4299, 2499, 'Bestseller • 42% OFF', 0],
  ['hydraglo-facial', 'korean-hydraglo-machine', '7-Step Signature HydraFacial', 'Deep hydro-dermabrasion, painless pore suction, antioxidant serum & cold hammer', 60, 2799, 1499, 'Bestseller • 46% OFF', 0],
  ['hydraglo-facial', 'korean-hydraglo-machine', '10-Step O3+ Power Glow HydraFacial', 'O3+ clinical actives paired with hydro-vortex extraction & LED phototherapy', 75, 3499, 1999, 'Top Selling • 43% OFF', 0],
  ['hydraglo-facial', 'korean-hydraglo-machine', 'Bridal Diamond Radiance HydraFacial', 'Luxury multi-stage diamond hydro-peel, oxygen infusion & 24K glow mask', 95, 4999, 2899, 'Bridal • 42% OFF', 0],
  ['hydraglo-facial', 'korean-hydraglo-machine', 'Insta Collagen Boost HydraGlo Facial', '15-step peptide + micro-current firming & oxygen jet infusion', 90, 5299, 2041, '61% OFF', 0],
  ['hydraglo-facial', 'korean-hydraglo-machine', '24K Gold & Oxygen HydraGlo Ritual', 'Ultrasonic gold foil absorption with pure oxygen mist for bridal radiance', 90, 4999, 2699, 'Bridal • 46% OFF', 0],
  ['hydraglo-facial', 'derma-clinical-facials', 'Acne & Blackhead Detox HydraFacial', 'Targeted BHA vortex cleansing, gentle extraction & calming blue LED mask', 65, 2999, 1699, '43% OFF', 0],
  ['hydraglo-facial', 'derma-clinical-facials', 'Vitamin-C & Niacinamide Brightening HydraFacial', 'Antioxidant Vit-C + Niacinamide serum infusion to fade pigmentation & dullness', 70, 3199, 1799, '44% OFF', 0],
  ['hydraglo-facial', 'derma-clinical-facials', 'Derma Oil Control & Acne Clear Facial', 'Salicylic + Glycolic acid hydro-extraction to unclog pores and stop breakouts', 90, 2999, 1099, '63% OFF', 0],
  ['hydraglo-facial', 'derma-clinical-facials', 'Derma Hydration Boost Ceramide Facial', 'Ceramides + Hyaluronic ampoule infusion for dry, flaky, dehydrated skin', 90, 4199, 1999, '52% OFF', 0],
  ['hydraglo-facial', 'derma-clinical-facials', 'Derma Glutathione Glow Routine Facial', 'Medical-grade Glutathione & Kojic Acid brightening for dark spots & tan', 90, 2999, 1099, '63% OFF', 0],
  ['hydraglo-facial', 'collagen-anti-ageing', 'Derma Age-Lift RF Tightening Facial', 'Collagen-boosting RF waves & peptide serum to lift jawline and fine lines', 90, 4199, 1999, '52% OFF', 0],
  ['hydraglo-facial', 'collagen-anti-ageing', 'Face Botox-Effect Peptide Lift Facial', 'Non-invasive argireline peptide + cryo-lift treatment to smooth expression lines', 90, 4499, 2299, 'New • 49% OFF', 0],
  ['hydraglo-facial', 'collagen-anti-ageing', 'Bridal Pre-Event HydraGlo + Neck Combo', 'Full face + neck + decollete HydraGlo brightening before wedding functions', 105, 5999, 2999, 'Combo • 50% OFF', 1],

  // ================= 4. LASER (9) =================
  ['laser', 'face-underarms-laser', 'Underarms Painless Diode Laser (Trial Session)', 'Ice-cooled triple-wavelength diode laser for smooth, dark-spot-free underarms', 20, 1499, 199, 'Trial at ₹199', 0],
  ['laser', 'face-underarms-laser', 'Upper Lip & Chin Laser Hair Reduction', 'Precision facial diode laser safe for sensitive Indian skin tones', 20, 1499, 499, '67% OFF', 0],
  ['laser', 'face-underarms-laser', 'Full Face & Neck Diode Laser', 'Complete facial peach-fuzz & coarse hair reduction with cooling gel', 35, 2999, 1499, '50% OFF', 0],
  ['laser', 'arms-legs-bikini-laser', 'Full Arms + Underarms Laser Combo', 'Zero-burn ice-tip laser session for silky smooth arms & underarms', 45, 4499, 2199, '51% OFF', 1],
  ['laser', 'arms-legs-bikini-laser', 'Full Legs Diode Laser Reduction', 'Fast gliding laser technology for permanent leg hair reduction', 50, 5499, 2799, '49% OFF', 0],
  ['laser', 'arms-legs-bikini-laser', 'Bikini Line / Brazilian Laser Session', 'Hygienic, private & painless intimate laser reduction by female specialist', 35, 3999, 1999, '50% OFF', 0],
  ['laser', 'full-body-laser', 'Full Body Laser Hair Reduction (1 Session)', 'Head-to-toe triple-wavelength diode laser by certified laser technician', 120, 14999, 6999, '53% OFF', 1],
  ['laser', 'full-body-laser', 'Full Body Laser (6-Session Annual Pack)', 'Complete 6-session permanent hair reduction package with touch-up warranty', 120, 69999, 32999, 'Best Value • 53% OFF', 1],
  ['laser', 'laser-skin-pigmentation', 'Q-Switch Carbon Laser Peel (Hollywood Glow)', 'Activated carbon laser facial for open pores, acne marks & instant tan removal', 45, 4999, 2499, 'Trending • 50% OFF', 0],

  // ================= 5. BODY POLISHING & BODY FACIAL (12) =================
  ['body-polishing', 'body-facial', 'Full Body Whitening & Glow Facial', 'Complete head-to-toe cleansing, exfoliation, brightening massage cream & radiance pack', 90, 3999, 2199, 'Bestseller • 45% OFF', 1],
  ['body-polishing', 'body-facial', 'Full Body O3+ Brightening & D-Tan Facial', 'Original O3+ whitening peel, serum massage & full-body tan removal mask', 95, 4499, 2499, 'Signature • 44% OFF', 1],
  ['body-polishing', 'body-facial', 'Full Body Korean Glass-Skin Facial', 'Multi-step Korean hydrating body facial with hyaluronic glaze & soothing mist', 90, 4199, 2299, 'Top Selling • 45% OFF', 1],
  ['body-polishing', 'body-facial', 'Bridal Full Body Diamond & Saffron Facial', 'Pre-bridal diamond dust + saffron glow body facial for luminous wedding skin', 105, 4999, 2799, 'Bridal • 44% OFF', 1],
  ['body-polishing', 'body-facial', 'Back, Neck & Arms Glow Body Facial', 'Targeted brightening body facial for exposed arms, shoulders & back', 50, 1999, 1199, '40% OFF', 0],
  ['body-polishing', 'body-facial', 'Full Body Chocolate & Coffee Glow Facial', 'Antioxidant cocoa & coffee cream body facial for velvety soft, detanned skin', 80, 3199, 1799, '44% OFF', 0],
  ['body-polishing', 'korean-body-polishing', 'Korean Full Body Polishing Ritual', 'Complete 7-Step Luxury Ritual: Silk Serum + Gua Sha + Radiant Mask + Whip Butter + Mist', 90, 4999, 1899, 'Bestseller • 62% OFF', 1],
  ['body-polishing', 'korean-body-polishing', 'Korean Pearl & Milk Body Polishing', 'Niacinamide & pearl-extract body glaze for luminous party-ready skin', 75, 3999, 1699, '58% OFF', 0],
  ['body-polishing', 'bridal-ubtan-polishing', 'Royal Bridal Saffron & Ubtan Polishing', 'Traditional turmeric, sandalwood, rosewater & almond oil full-body bridal glow', 90, 4499, 1999, 'Bridal • 56% OFF', 1],
  ['body-polishing', 'bridal-ubtan-polishing', 'Chocolate & Coffee De-Tan Body Polish', 'Antioxidant espresso & cocoa butter polish to fade stubborn body tan', 75, 3499, 1499, '57% OFF', 0],
  ['body-polishing', 'body-scrub-exfoliation', 'Korean Full Body Scrub & Exfoliation', 'Monthly deep-pore exfoliation ritual for bump-free, silky soft skin', 60, 1100, 558, '49% OFF', 0],
  ['body-polishing', 'body-scrub-exfoliation', 'Back, Neck & Arms Party Polishing', 'Targeted exfoliation & brightening mask for backless/sleeveless outfits', 45, 1999, 949, '53% OFF', 0],

  // ================= 6. BODY TONING (6) =================
  ['body-toning', 'inch-loss-slimming', 'Tummy & Waist Inch-Loss Toning Session', 'Lymphatic drainage sculpting massage + thermal firming wrap for visible inch loss', 60, 2999, 1499, '50% OFF', 0],
  ['body-toning', 'inch-loss-slimming', 'Full Body Cryo & Thermal Slimming Ritual', 'Alternating hot-cold contouring therapy to boost metabolism and tone curves', 75, 3999, 1999, '50% OFF', 1],
  ['body-toning', 'sculpting-firming', 'Thighs & Hips Anti-Cellulite Sculpting', 'Deep bamboo roller & caffeine-serum contouring to smooth dimpled skin', 50, 2499, 1299, '48% OFF', 0],
  ['body-toning', 'sculpting-firming', 'Upper Arms Toning & Skin Firming', 'Collagen-firming cream massage + toning wrap for tighter, sculpted arms', 40, 1799, 899, '50% OFF', 0],
  ['body-toning', 'cellulite-detox-wraps', 'Seaweed & Dead Sea Mud Detox Wrap', 'Mineral-rich detox body wrap to flush water retention and tighten skin', 60, 2799, 1399, '50% OFF', 0],
  ['body-toning', 'cellulite-detox-wraps', 'Post-Pregnancy Tummy Firming Pack (4 Sessions)', '4-session gentle firming & stretch-mark oil toning program at home', 60, 9999, 4999, 'Package • 50% OFF', 1],

  // ================= 7. MAKEUP (16) =================
  ['makeup', 'bridal-makeup', 'Royal Airbrush Bridal Makeup', 'Temptu Airbrush waterproof HD bridal look with 3D mink lashes, floral bun & lehenga draping', 180, 22999, 14999, 'Signature • 35% OFF', 1],
  ['makeup', 'bridal-makeup', 'Luxury HD Bridal Makeup (MAC & Huda Beauty)', 'Long-wear 16-hour HD bridal glam with hair extensions, dupatta setting & touch-up kit', 150, 17999, 11499, 'Bestseller • 36% OFF', 1],
  ['makeup', 'engagement-makeup', 'Engagement / Roka Dewy Glam Makeup', 'Soft-focus luminous MAC/NARS base, shimmer cut-crease eyes, hair styling & outfit pinning', 120, 11999, 6999, '42% OFF', 0],
  ['makeup', 'engagement-makeup', 'Sangeet & Cocktail Night Glam Look', 'Smokey glitter eyes, sculpted contour, blowout curls & jewelry setting', 110, 9999, 5999, '40% OFF', 0],
  ['makeup', 'party-makeup', 'HD Party Makeup & Hair Styling', 'Flawless HD base, soft glam eyes, false lashes & trendy waves/bun', 90, 4999, 2799, 'Popular • 44% OFF', 0],
  ['makeup', 'party-makeup', 'Subtle Day / Haldi & Mehendi Makeup', 'Fresh dewy no-makeup look with floral hair accessories & waterproof finish', 75, 3999, 2199, '45% OFF', 0],
  ['makeup', 'eye-makeup', 'Smokey / Glitter / Cut-Crease Eye Makeup', 'Pro eye sculpting with shimmer pigments, winged liner & 3D faux lashes', 35, 1499, 799, '47% OFF', 0],
  ['makeup', 'eye-makeup', 'Bridal Eye Glam + Mink Lashes', 'Intricate halo/glitter bridal eye art with waterproof gel liner & premium lashes', 40, 1999, 1099, '45% OFF', 0],
  ['makeup', 'hair-styles', 'Bridal / Reception Floral Bun & Extensions', 'Structured low bun with fresh gajra/baby’s breath & padded volume', 45, 2499, 1299, '48% OFF', 0],
  ['makeup', 'hair-styles', 'Party Soft Curls / Braided Updo / Sleek Straight', 'Heat-protected salon blowout, Hollywood waves, or messy braid styling', 40, 1499, 799, '47% OFF', 0],
  ['makeup', 'saree-draping', 'Classic & Designer Saree Draping', 'Crisp box-pleat or mermaid-style saree pinning with pallu setting', 25, 999, 499, '50% OFF', 0],
  ['makeup', 'saree-draping', 'Bridal Double-Dupatta & Lehenga Draping', 'Secure bridal lehenga pinning + head veil & shoulder dupatta pleating', 35, 1999, 999, '50% OFF', 0],
  ['makeup', 'wedding-packages', 'Complete 3-Function Wedding Package (Haldi + Mehendi + Bridal)', 'All 3 wedding looks with senior MUA, hair artist, draping & pre-bridal trial', 360, 39999, 24999, 'Wedding Deal • 38% OFF', 1],
  ['makeup', 'wedding-packages', 'Bride + 2 Bridesmaids Wedding Combo', '1 Luxury HD Bridal Makeup + 2 Party Makeups with hair & saree draping', 240, 27999, 16999, 'Family Combo • 39% OFF', 1],
  ['makeup', 'best-makeup-packages', 'Group Party Makeup Pack (For 3 Guests)', '3 HD Party Makeups + Hairstyles + Saree/Dupatta Draping at your venue', 180, 13999, 7499, 'Best Seller • 46% OFF', 1],
  ['makeup', 'makeup-addons', 'Nail Polish, Lashes & Hair Extension Add-On', 'Premium reusable mink lashes, gel nail paint or temporary hair extension fitting', 20, 999, 499, '50% OFF', 0]
];
