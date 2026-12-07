export const RATE_CARD_CATEGORIES = [
  {
    name: 'Waxing',
    slug: 'waxing',
    icon: 'Sparkles',
    image: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80',
    description: 'Japanese Fuji Gel, Korean Waxing Ritual, Rica Gold Roll-On & Intimate Waxing',
    sort_order: 1
  },
  {
    name: 'Facial',
    slug: 'facial',
    icon: 'Droplets',
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
    description: 'Moroccan Argan Oil, O2+ Bridal, Korean Glass Facial & Jade Roller rituals',
    sort_order: 2
  },
  {
    name: 'Mani-Pedi',
    slug: 'mani-pedi',
    icon: 'Gem',
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80',
    description: 'Korean Mani & Pedi, Ice Cream, O2+, Sara & Bubble Jelly rituals',
    sort_order: 3
  },
  {
    name: 'Derma Facials',
    slug: 'derma-facials',
    icon: 'ShieldCheck',
    image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80',
    description: 'Korean HydraGlo Machine Facials & Dermatologist-designed skin treatments',
    sort_order: 4
  },
  {
    name: 'Body Polishing',
    slug: 'body-polishing',
    icon: 'Flower2',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
    description: 'Korean 7-Step Full Body Polishing Ritual & Deep Exfoliation',
    sort_order: 5
  },
  {
    name: 'Clean-Up',
    slug: 'clean-up',
    icon: 'Sparkles',
    image: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=600&q=80',
    description: 'Korean Clean Up, O2+ Detan, Sara, Vit-C & LED Light Therapy masks',
    sort_order: 6
  },
  {
    name: 'Bleach, Dtan & Scrub',
    slug: 'bleach-dtan-scrub',
    icon: 'Sun',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
    description: 'Korean Full Body Scrub, Gluta Glow Bleach, Detan & Peel-Off Masks',
    sort_order: 7
  },
  {
    name: 'Hair',
    slug: 'hair',
    icon: 'Scissors',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
    description: 'Korean Hair Spa, Root Touch-Up, Head Massage & Henna Application',
    sort_order: 8
  },
  {
    name: 'Threading & Face Wax',
    slug: 'threading-face-wax',
    icon: 'Feather',
    image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=600&q=80',
    description: 'Precision Organic Threading & Korean Bean Peel-Off Face Wax',
    sort_order: 9
  },
  {
    name: 'Insta Light Pack',
    slug: 'insta-light-pack',
    icon: 'Zap',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    description: 'Instant skin brightening & tan removal packs for Underarms, Neck, Elbows & Knees',
    sort_order: 10
  }
];

// [catSlug, name, description, duration_mins, original_price, price, badge, is_package]
export const RATE_CARD_SERVICES = [
  // ================= 1. WAXING (13) =================
  ['waxing', 'Full Arms + Full Legs + Underarms Japanese Fuji Gel Wax', 'Painless Japanese Fuji Gel Wax cartridge for smooth, gentle hair removal (Mount Fuji Edition)', 75, 1198, 679, 'Top Selling • 43% OFF', 1],
  ['waxing', 'Full Arms + Full Legs + Underarms Korean Waxing Ritual', 'Korean waxing ritual with skin-prep and post-wax soothing treatment', 80, 1698, 899, 'Top Selling • 47% OFF', 1],
  ['waxing', 'Full Arms + Full Legs + Underarms Rica Gold Roll On Wax', 'Premium Italian Rica Gold roll-on wax, virtually painless depilation', 75, 1298, 879, 'Top Selling • 32% OFF', 1],
  ['waxing', 'Stripless Korean Bikini Wax', 'Gentle stripless hot peel-off wax | Free disposable hygiene kit included', 30, 1499, 899, '40% OFF', 0],
  ['waxing', 'Intimate Korean Bean Wax', 'Peel-off + Less Painful + Hygienic Korean Bean formulation', 25, 199, 92, '54% OFF', 0],
  ['waxing', 'Full Arms + Full Legs + Underarms Rica Wax (Pot)', 'Classic Italian Rica liposoluble wax with warm wooden spatula technique', 75, 799, 565, '29% OFF', 1],
  ['waxing', 'Soft Skin Ritual Package', 'Korean Waxing + Rica Wax + Threading combined package', 105, 1999, 1048, 'Package • 48% OFF', 1],
  ['waxing', 'Korean Waxing Ritual (Single Body Parts)', 'Custom body part waxing with Korean formulation', 30, 599, 449, '25% OFF', 0],
  ['waxing', 'Rica Gold Roll On Wax (Single Parts)', '100% Painless Warm Roll On Wax for custom sections', 30, 599, 439, '27% OFF', 0],
  ['waxing', 'Honey Wax (Rica)', 'Natural honey-enriched gentle strip wax', 30, 299, 219, '27% OFF', 0],
  ['waxing', 'Rica Wax (Lip / Facial Regions)', 'Rica delicate zone wax with zinc oxide for sensitive skin', 15, 399, 319, '20% OFF', 0],
  ['waxing', 'Intimate Bikini Wax (Custom Options)', 'Hygienic stripless wax for bikini line and intimate area', 25, 299, 193, '35% OFF', 0],
  ['waxing', 'Upper Lips Waxing Add-On', 'Quick peel-off wax for upper lip region', 5, 100, 76, '24% OFF', 0],

  // ================= 2. FACIAL (21) =================
  ['facial', 'Moroccan Argan Oil Facial', '6 Steps Facial with pure Moroccan Argan Oil for all skin types', 65, 2000, 939, 'Featured • 53% OFF', 0],
  ['facial', 'Detan Facial (Organica Da Roma)', '5 Steps Facial with Tomato Seed Oil to clear sun tan and restore glow', 65, 1499, 749, '50% OFF', 0],
  ['facial', 'Boutique Fruit Facial', '5 Steps Facial packed with natural fruit extracts for youthful shine', 65, 1499, 749, '50% OFF', 0],
  ['facial', 'O2+ Bridal Facial', '6 Steps all-in-one bridal radiance ritual with diamond glow formula', 80, 1999, 1049, 'Bridal • 48% OFF', 0],
  ['facial', 'O2+ Saundarya Facial', '7 Steps natural herbal Saundarya ingredients for organic radiance', 75, 1999, 1199, 'Ayurvedic • 40% OFF', 0],
  ['facial', 'Korean Glass Facial', '14 Steps 2-in-1 hydrating facial & Hydra Glow for translucent skin', 90, 2499, 1249, 'Top Selling • 50% OFF', 0],
  ['facial', 'Korean Facial & Galvano Ultrasound Duo', 'Includes Korean Sheet Mask + ultrasound deep active absorption', 90, 3499, 1749, 'Top Selling • 50% OFF', 0],
  ['facial', 'O2+ Shine & Glow Facial', '6 Steps Facial for lasting skin shine, hydration & tan removal', 75, 2398, 1199, 'Top Selling • 50% OFF', 0],
  ['facial', 'Vit-C Brightening Facial', '5 Steps Facial brightening skin from within with antioxidant boost', 65, 1498, 749, 'Top Selling • 50% OFF', 0],
  ['facial', 'Skin Tightening Facial (Youthful Art)', '5 Steps Facial designed to target 7 signs of ageing & firm contours', 65, 1498, 749, 'Top Selling • 50% OFF', 0],
  ['facial', 'Ultimate Pampering Pack', 'Korean Facial + Mani-Pedi + Underarm Threading full wellness bundle', 150, 4499, 2149, 'Package • 52% OFF', 1],
  ['facial', 'Glow & Gleam Combo', 'Korean Facial + Full Roll-On Wax + Threading complete makeover', 120, 3999, 1968, 'Package • 51% OFF', 1],
  ['facial', 'O2+ Stay Young Facial', '8 Steps Facial infused with Red Wine and Japanese Sea Algae', 80, 2498, 1249, 'Premium • 50% OFF', 0],
  ['facial', 'Berry Blend Ice Cream Facial', '7 Steps Facial berry-licious dessert nutrient infusion for tired skin', 75, 1999, 1049, 'Premium • 48% OFF', 0],
  ['facial', 'Eye Mask + Jade Roller Massage', 'Eye mask paired with relaxing lymphatic drainage roller massage', 8, 450, 89, '80% OFF', 0],
  ['facial', 'Sheet Mask + Jade Roller Face Massage', 'Serum-soaked sheet mask + cool jade rolling for deep serum penetration', 8, 450, 103, '77% OFF', 0],
  ['facial', 'Jade Roller & Gua Sha Face Massage', '100% natural rose quartz stone tool for jawline contouring and sculpting', 5, 200, 48, '76% OFF', 0],
  ['facial', 'Detan - Face & Neck Add-On', 'Instant detanning treatment for face and neck region', 15, 349, 209, '40% OFF', 0],
  ['facial', 'Bleach - Face & Neck Add-On', 'Face & neck brightening bleach treatment add-on', 15, 349, 209, '40% OFF', 0],
  ['facial', 'Eye Mask (Relax The Eyes)', '15 mins cooling hydrogel therapy for dark circles & puffed eyes', 15, 149, 79, '47% OFF', 0],
  ['facial', 'Sara D-Tan Pack Add-On', 'Sara professional cosmetic d-tan treatment add-on', 15, 499, 299, '40% OFF', 0],

  // ================= 3. MANI-PEDI (21) =================
  ['mani-pedi', 'Korean Mani & Pedi', 'Complete Korean ritual for hands and feet with deep exfoliation & mask', 90, 1498, 1087, 'Bestseller • 27% OFF', 1],
  ['mani-pedi', 'Classic Mani & Pedi', 'Essential nail shaping, cuticle cleaning, scrub & moisturizing massage', 75, 1398, 797, '43% OFF', 1],
  ['mani-pedi', 'Ice Cream Manicure & Pedicure', 'Blueberry-infused cream treat combo for hands and feet', 85, 1498, 890, '41% OFF', 1],
  ['mani-pedi', 'Korean Luxe Pedicure', 'Luxurious Korean foot soak, dead skin peel scrub & nourishing pack', 60, 1198, 749, '37% OFF', 0],
  ['mani-pedi', 'Classic Pedicure', 'Foot soaking, scrubbing, cuticle removal, massage and heel smoothing', 45, 599, 399, '33% OFF', 0],
  ['mani-pedi', 'O2+ Pedicure', 'Oxygenating pedicure kit for tan lightening and cracked heel relief', 60, 1198, 799, '33% OFF', 0],
  ['mani-pedi', 'Ice Cream Pedicure', 'Aromatic ice cream pedicure with rich fruit butters and softening soak', 55, 899, 499, '44% OFF', 0],
  ['mani-pedi', 'Sara Pedicure', 'Sara professional cosmetic pedicure pack for deep skin conditioning', 60, 899, 619, '31% OFF', 0],
  ['mani-pedi', 'Cut, File & Polish (Feet)', 'Quick toenail trim, file, buffing, and high shine polish', 15, 199, 119, '40% OFF', 0],
  ['mani-pedi', 'Nail Paint Apply (Feet)', 'Clean professional nail lacquer application for toenails', 10, 199, 60, '70% OFF', 0],
  ['mani-pedi', 'Classic Manicure', 'Hand soak, scrub, cuticle trimming, relaxing massage & nail shaping', 35, 599, 409, '32% OFF', 0],
  ['mani-pedi', 'O2+ Manicure', 'Oxygenating brightening manicure with deep nourishing cream', 50, 899, 619, '31% OFF', 0],
  ['mani-pedi', 'Sara Manicure', 'Sara professional manicure kit for soft, glowing hands', 50, 799, 539, '33% OFF', 0],
  ['mani-pedi', 'Ice Cream Manicure (Classic)', 'Fruity blueberry ice cream manicure with rich hydrating oils', 45, 699, 449, '36% OFF', 0],
  ['mani-pedi', 'Ice Cream Manicure (Premium)', 'Rich cream formulation for deep skin softening & glossy nail shine', 45, 1099, 669, '39% OFF', 0],
  ['mani-pedi', 'Cut, File & Polish (Hands - 20 mins)', 'Detailed nail buffing, shaping, edge smoothing & polish', 20, 299, 120, '60% OFF', 0],
  ['mani-pedi', 'Nail Paint Apply (Hands)', 'Clean professional nail lacquer application for fingernails', 10, 199, 60, '70% OFF', 0],
  ['mani-pedi', 'Bubble Jelly Foot Soak', 'Aromatic soothing jelly crystals foot soak for cracked heels', 8, 199, 99, '50% OFF', 0],
  ['mani-pedi', 'Eyebrows Threading (Mani-Pedi Add-On)', 'Quick precision eyebrow shaping while relaxing in mani-pedi', 7, 49, 42, '14% OFF', 0],
  ['mani-pedi', 'Upper Lips Waxing (Mani-Pedi Add-On)', 'Quick peel-off wax for upper lip add-on', 5, 100, 76, '24% OFF', 0],
  ['mani-pedi', 'Upper Lips Threading (Mani-Pedi Add-On)', 'Quick organic thread hair removal for upper lips add-on', 5, 49, 30, '39% OFF', 0],

  // ================= 4. DERMA FACIALS (6) =================
  ['derma-facials', 'Derma Oil Control Facial', 'Break the breakout cycle | Controls oil & clears pores | Infused with Salicylic & Glycolic Acid', 90, 2999, 1099, '63% OFF', 0],
  ['derma-facials', 'Derma Hydration Boost Facial', 'Hydration that goes deeper | Nourishes & smoothens skin | Ceramides & Hyaluronic Acid', 90, 4199, 1999, '52% OFF', 0],
  ['derma-facials', 'Derma Glow Routine Facial', 'Intense medical-grade glow | Infused with Glutathione & Kojic Acid', 90, 2999, 1099, '63% OFF', 0],
  ['derma-facials', 'Derma Age Lift Facial', 'Turn back the clock on ageing | Boosts collagen & firms skin | Designed by Top Dermats', 90, 4199, 1999, '52% OFF', 0],
  ['derma-facials', 'Korean HydraGlo Facial', 'Glass glow in 14 steps with vacuum suction, vortex infusion and pure hydration', 90, 4299, 2499, 'HydraGlo • 42% OFF', 0],
  ['derma-facials', 'Insta Collagen Boost HydraGlo Facial', 'Anti-ageing bond in 15 steps with collagen peptides and micro-current therapy', 90, 5299, 2041, 'HydraGlo • 61% OFF', 0],

  // ================= 5. BODY POLISHING (2) =================
  ['body-polishing', 'Korean Full Body Polishing Ritual', 'Complete 7-Step Luxury Ritual: Silk Serum + Gua Sha Body Massage + Radiant Cream Mask + Whip Body Butter + Bloom Glow Mist Spray', 90, 4999, 1899, 'Bestseller • 62% OFF', 1],
  ['body-polishing', 'Korean Full Body Scrub & Exfoliation', 'Your monthly exfoliation ritual | Deep pore exfoliation for soft, silky glowing skin', 60, 1100, 558, '49% OFF', 0],

  // ================= 6. CLEAN-UP (20) =================
  ['clean-up', 'Korean Clean Up', '7 Steps Clean-Up | Free Silicone Face Brush Included', 45, 1198, 699, 'Top Selling • 42% OFF', 0],
  ['clean-up', 'O2+ Detan Clean-Up', '5 Steps Clean-Up | Most Trusted Brand Since 1996 | Clears Tan & Lightens Dull Skin Tone', 45, 999, 819, 'Top Selling • 18% OFF', 0],
  ['clean-up', 'Sara Dtan Clean-Up', '4 Steps Clean-Up | Sara Professional Cosmetic | 4 Steps for Collagen Boost', 45, 999, 599, 'Top Selling • 40% OFF', 0],
  ['clean-up', 'Vit-C Brightening Clean-Up', '5 Steps Clean-Up | Brighten Dull Skin Instantly | Enriched With Pure Vitamin C & Niacinamide', 45, 999, 679, 'Top Selling • 32% OFF', 0],
  ['clean-up', 'Detan Clean-Up', '5 Steps Clean-Up | Detan On, Tan Gone | Mild exfoliation & tan-removing pack', 45, 999, 679, '32% OFF', 0],
  ['clean-up', 'Fruit Clean-Up', '5 Steps Clean-Up | Gives You A Fruity Glow | Fruit acids to unblock pores and refresh skin', 45, 999, 679, '32% OFF', 0],
  ['clean-up', 'Skin Tightening Clean-Up', '5 Steps Clean-Up | Treats the 7 Signs of Ageing | Tightening serum to firm skin & minimize pores', 45, 999, 679, '32% OFF', 0],
  ['clean-up', 'O2+ Pore Clean-Up', '5 Steps Clean-Up | Free Eye Mask Included | Pore-fect For You | Deep blackhead removal', 45, 999, 819, '18% OFF', 0],
  ['clean-up', '3 in 1 LED Light Therapy Face Mask', 'Phototherapy with Red, Blue & Orange LED lights for collagen & acne | Add On', 10, 299, 99, '67% OFF', 0],
  ['clean-up', 'Marine Algae Peel-Off Gel Mask', 'Rich ocean minerals for soothing cooling hydration and tight pores', 25, 499, 299, '40% OFF', 0],
  ['clean-up', 'Charcoal Algae Peel-Off Mousse Face Mask', 'Activated carbon mousse absorbing excess sebum and blackheads', 25, 499, 299, '40% OFF', 0],
  ['clean-up', 'Korean Day & Night Sheet Mask', 'Product Only | Intensive day & night hydration sheet mask', 5, 349, 159, 'Product Only • 54% OFF', 0],
  ['clean-up', 'Vitamin-C Face Serum', 'Product Only | Pure antioxidant brightening Vitamin-C serum', 5, 699, 419, 'Product Only • 40% OFF', 0],
  ['clean-up', 'Jade Stone Face Roller & Gua Sha Face Massage', '100% natural rose quartz stone tool for jawline contouring and sculpting', 5, 200, 48, '76% OFF', 0],
  ['clean-up', 'Eye Mask + Jade Roller Massage (Clean-Up)', 'Eye mask paired with relaxing lymphatic drainage roller massage', 8, 450, 89, '80% OFF', 0],
  ['clean-up', 'Sheet Mask + Jade Roller Face Massage (Clean-Up)', 'Serum-soaked sheet mask + cool jade rolling for deep serum penetration', 8, 450, 103, '77% OFF', 0],
  ['clean-up', 'Face & Neck Massage (Clean-Up Add-On)', 'Relaxing face & neck lymphatic drainage massage', 20, 499, 219, '56% OFF', 0],
  ['clean-up', 'De-Tan (Face & Neck) - Clean-Up', 'Deep tan removal for sun-exposed face and neck zones', 15, 349, 209, '40% OFF', 0],
  ['clean-up', 'Eyebrows Threading (Clean-Up Add-On)', 'Quick precision eyebrow shaping with organic thread', 7, 49, 42, '14% OFF', 0],
  ['clean-up', 'Upper Lips Threading (Clean-Up Add-On)', 'Quick organic thread hair removal for upper lips', 5, 49, 30, '39% OFF', 0],

  // ================= 7. BLEACH, DTAN & SCRUB (14) =================
  ['bleach-dtan-scrub', 'Korean Full Body Scrub', 'Your monthly exfoliation ritual | Fewer bumps, Silky soft body skin | Deep Exfoliation For Soft & Glowing Skin', 60, 1100, 558, 'Top Selling • 49% OFF', 0],
  ['bleach-dtan-scrub', 'Korean Gluta Glow Bleach', 'Want brighter skin? Brighten in minutes | Covers face & neck, Body areas also covered', 30, 299, 206, 'Top Selling • 31% OFF', 0],
  ['bleach-dtan-scrub', 'Detan Mask Treatment', 'Sun stole your glow? We bring it back | Restores lost glow, Works on all skin types | Removes stubborn sun tan', 25, 349, 239, 'Top Selling • 32% OFF', 0],
  ['bleach-dtan-scrub', 'Bleach - Face & Neck', 'Gentle bleach formulation for facial and neck hair lightening', 15, 349, 209, '40% OFF', 0],
  ['bleach-dtan-scrub', 'De-Tan - Face & Neck (D-Tan)', 'Deep tan removal for sun-exposed face and neck zones', 15, 349, 209, '40% OFF', 0],
  ['bleach-dtan-scrub', 'Marine Algae Peel-Off Gel Mask (D-Tan)', 'Rich ocean minerals for soothing cooling hydration and tight pores', 25, 499, 299, '40% OFF', 0],
  ['bleach-dtan-scrub', 'Charcoal Algae Peel-Off Mousse Face Mask (D-Tan)', 'Activated carbon mousse absorbing excess sebum and blackheads', 25, 499, 299, '40% OFF', 0],
  ['bleach-dtan-scrub', '3 in 1 LED Light Therapy Face Mask (D-Tan)', 'Phototherapy with Red, Blue & Orange LED lights for collagen & acne | Add On', 10, 299, 99, '67% OFF', 0],
  ['bleach-dtan-scrub', 'Korean Day & Night Sheet Mask (D-Tan)', 'Product Only | Intensive day & night hydration sheet mask', 5, 349, 159, '54% OFF', 0],
  ['bleach-dtan-scrub', 'Korean Oxy & Hydra Sheet Mask', 'Intensive oxygen and hydration sheet mask for rapid skin recovery', 15, 299, 149, '50% OFF', 0],
  ['bleach-dtan-scrub', 'Face & Neck Massage Add-On', 'Relaxing face & neck lymphatic drainage massage', 20, 499, 219, '56% OFF', 0],
  ['bleach-dtan-scrub', 'Jade Roller & Gua Sha Face Massage (Add-On)', '100% natural rose quartz stone tool for jawline contouring and sculpting', 5, 200, 48, '76% OFF', 0],
  ['bleach-dtan-scrub', 'Eyebrows Threading Add-On (D-Tan)', 'Quick precision eyebrow shaping with organic thread', 7, 49, 42, '14% OFF', 0],
  ['bleach-dtan-scrub', 'Upper Lips Threading Add-On (D-Tan)', 'Quick organic thread hair removal for upper lips', 5, 49, 30, '39% OFF', 0],

  // ================= 8. HAIR (5) =================
  ['hair', 'Korean Hair Spa', 'Korean Hair Spa with scalp revitalizing mask | Free Gifts Included', 60, 1600, 1149, 'Bestseller • 28% OFF', 0],
  ['hair', 'Hair Colour Application (Root Touch-Up)', "Touch up only with customer's hair colour product", 40, 700, 240, '66% OFF', 0],
  ['hair', 'Head Massage (15 mins)', 'Relaxing pressure-point dry or oil head massage for stress relief', 15, 299, 148, '51% OFF', 0],
  ['hair', 'Head Massage (30 mins)', 'Deep tissue head, neck & shoulder tension release massage', 30, 589, 238, '60% OFF', 0],
  ['hair', 'Henna Application', "Even henna paste application using customer's own product", 45, 299, 180, '40% OFF', 0],

  // ================= 9. THREADING & FACE WAX (6) =================
  ['threading-face-wax', 'Threading (Eyebrows / Forehead / Face)', 'Precision organic cotton threading for eyebrows, upper lip, or face', 10, 40, 30, '25% OFF', 0],
  ['threading-face-wax', 'Face Wax (Korean Bean Peel-Off)', 'Korean bean peel-off painless wax for delicate facial skin', 20, 99, 71, '28% OFF', 0],
  ['threading-face-wax', 'Eyebrows Threading Add-On', 'Quick precision eyebrow shaping with organic thread', 7, 49, 42, '14% OFF', 0],
  ['threading-face-wax', 'Upper Lips Threading Add-On', 'Quick organic thread hair removal for upper lips', 5, 49, 30, '39% OFF', 0],
  ['threading-face-wax', 'Forehead Threading Add-On', 'Clean hair removal and shaping for forehead area', 5, 49, 30, '39% OFF', 0],
  ['threading-face-wax', 'Upper Lips Waxing Add-On (Face)', 'Quick peel-off wax for upper lip hair removal', 5, 100, 76, '24% OFF', 0],

  // ================= 10. INSTA LIGHT PACK (4) =================
  ['insta-light-pack', 'Underarms Insta Light Pack', 'Instant skin brightening and tan removal pack for underarms', 25, 999, 249, '75% OFF', 0],
  ['insta-light-pack', 'Neck Insta Light Pack', 'Instant skin brightening and tan removal pack for neck', 25, 999, 249, '75% OFF', 0],
  ['insta-light-pack', 'Elbows Insta Light Pack', 'Instant skin brightening and dead skin removal for elbows', 25, 999, 249, '75% OFF', 0],
  ['insta-light-pack', 'Knees Insta Light Pack', 'Instant skin lightening and softening pack for dark knees', 25, 999, 249, '75% OFF', 0]
];
