import { query, queryAll, initDatabase, pool } from './db.js';

export const INDIAN_NAMES = [
  'Ananya Sharma', 'Priya Verma', 'Riya Malhotra', 'Kriti Gupta', 'Neha Kapoor',
  'Meera Nair', 'Pooja Singh', 'Sneha Joshi', 'Aditi Khanna', 'Divya Agarwal',
  'Kavya Reddy', 'Sakshi Tiwari', 'Swati Mishra', 'Tanya Bansal', 'Ishita Roy',
  'Shreya Kulkarni', 'Pallavi Mehta', 'Nidhi Saxena', 'Aarti Chauhan', 'Simran Kaur',
  'Mansi Bhatia', 'Deepika Yadav', 'Ritika Jain', 'Sonal Deshmukh', 'Komal Arora',
  'Bhavna Chawla', 'Nisha Rawat', 'Shilpa Menon', 'Gauri Kulkarni', 'Payal Srivastava',
  'Radhika Goyal', 'Anjali Dubey', 'Harshita Tomar', 'Preeti Saini', 'Garima Rathore',
  'Kanika Sethi', 'Rashmi Pandey', 'Jyoti Kashyap', 'Richa Bhardwaj', 'Vandana Garg',
  'Tanvi Joshi', 'Aishwarya Pillai', 'Monika Rajput', 'Kiran Choudhary', 'Surbhi Singhal',
  'Nikita Mittal', 'Parul Verma', 'Smita Kulkarni', 'Roshni Thakur', 'Madhuri Sinha',
  'Shweta Tripathi', 'Heena Malik', 'Alka Solanki', 'Aparna Bose', 'Charu Mehra',
  'Sana Siddiqui', 'Jaspreet Gill', 'Prerna Kaul', 'Vanshika Goel', 'Esha Chatterjee'
];

export function getTemplatesForService(svc) {
  const text = `${svc.name || ''} ${svc.subcategory_slug || ''} ${svc.category_slug || ''}`.toLowerCase();
  const name = svc.name;

  if (/wax|rica|roll-on|bikini|brazilian/.test(text)) {
    return [
      `Booked ${name} and it was practically painless! The beautician used fresh sealed wax cartridges and disposable strips. Skin feels super smooth with zero redness.`,
      `Very hygienic experience for ${name}. Clean post-wax soothing gel was applied and the beautician cleaned up everything neatly afterwards.`,
      `Loved how quick and gentle ${name} was. Genuine Rica products were opened right in front of me — definitely booking again!`
    ];
  }
  if (/thread|upper lip|eyebrow|forehead|chin|face wax|sidelocks/.test(text)) {
    return [
      `Super neat shaping with ${name}! Zero cuts or irritation and the beautician had very gentle hands.`,
      `Got ${name} done at home — very precise, quick, and followed by cooling aloe gel. Great value for money.`,
      `So happy with the finish of ${name}. Clean technique and polite professional staff.`
    ];
  }
  if (/botox|keratin|nanoplastia|smooth|hair|spa|color|cut|blowdry|root|balayage/.test(text)) {
    return [
      `My hair feels silky, frizz-free and super shiny after ${name}! Authentic salon-grade products and thorough application.`,
      `Amazing transformation with ${name}. The stylist took proper time for every section and explained aftercare clearly.`,
      `Totally worth it! ${name} made my hair noticeably softer and much easier to manage even after multiple washes.`
    ];
  }
  if (/hydra|facial|clean-up|cleanup|peel|collagen|glow|brighten|anti-age|o3|korean/.test(text)) {
    return [
      `Instant glass-skin radiance right after ${name}! Every single sachet was sealed and opened in front of me. Super relaxing massage too.`,
      `Best decision before my family function! ${name} cleared dullness completely and gave a natural, healthy glow that lasted all week.`,
      `Very thorough step-by-step session for ${name}. The beautician was punctual, gentle, and maintained top studio hygiene.`
    ];
  }
  if (/mani|pedi|nail|foot|hand/.test(text)) {
    return [
      `Such a pampering session! ${name} left my hands and feet baby-soft with neat cuticles and a deeply relaxing massage.`,
      `Loved the hygiene and fresh disposable liners used during ${name}. Felt just like a luxury spa right in comfort.`,
      `Great scrub, mask and massage in ${name}. Cracked heels and tan vanished in one sitting!`
    ];
  }
  if (/bleach|dtan|de-tan|scrub/.test(text)) {
    return [
      `Visible tan removal in just one session of ${name}! Skin looks brighter, even-toned, and felt zero burning or irritation.`,
      `Gentle branded cream used for ${name}. Instant freshness and clean glow — super convenient and affordable.`,
      `Very satisfied with ${name}. Even stubborn sun tan faded noticeably and skin stayed moisturized.`
    ];
  }
  if (/laser|diode|reduction|pigmentation/.test(text)) {
    return [
      `Very comfortable and cool-tip experience during ${name}. The specialist explained every setting clearly and ensured total safety.`,
      `Already seeing noticeable reduction after ${name}! Clean clinical studio setup and zero post-session discomfort.`,
      `Professional, painless and quick session for ${name}. Much better pricing and care than big clinics.`
    ];
  }
  if (/polish|ubtan|body/.test(text) && !/toning|slim|inch|cellulite|sculpt/.test(text)) {
    return [
      `My entire skin feels velvety smooth and glowing after ${name}! Lovely aromatic scrub and relaxing moisturizing massage.`,
      `Booked ${name} ahead of a wedding and everyone complimented the natural radiance. Sealed products and spotless cleanup.`,
      `Deep exfoliation without being harsh — ${name} removed all dryness and tan evenly.`
    ];
  }
  if (/toning|slim|inch|cellulite|sculpt|wrap/.test(text)) {
    return [
      `Felt lighter and visibly firmer right after ${name}! The therapist guided the entire session comfortably with zero downtime.`,
      `Very relaxing yet effective session of ${name}. Clean studio equipment and polite certified staff.`,
      `Loved the sculpting and detox feel of ${name}. Already booked my next follow-up session!`
    ];
  }
  if (/makeup|bridal|engagement|party|eye|saree|drap|hairstyle|wedding/.test(text)) {
    return [
      `Got so many compliments all night after ${name}! Base stayed flawless, lightweight, and camera-ready for 12+ hours.`,
      `100% genuine MAC & Huda products were used for ${name}. The artist listened to my exact preference and nailed the look.`,
      `Punctual, calm, and super talented artist for ${name}. Hair and draping stayed intact till the very end of the event!`
    ];
  }
  if (/spa|massage|aroma|tissue|swedish|head|potli|reflexology/.test(text)) {
    return [
      `Melted all my shoulder and back tension away! ${name} had the perfect pressure and calming essential oils.`,
      `Pure bliss! ${name} felt like a 5-star resort spa experience with fresh linens and a very skilled therapist.`,
      `Slept like a baby after ${name}. Truly rejuvenating and worth every rupee.`
    ];
  }

  return [
    `Booked ${name} with B&H and had an awesome experience! Punctual beautician, 100% sealed products, and super neat results.`,
    `Really impressed by the hygiene and quality of ${name}. Transparent pricing and felt totally pampered from start to finish.`,
    `Loved ${name}! Professional staff, genuine branded kits, and visible results right away. Highly recommended!`
  ];
}

export async function seedAllServiceReviews({ closePool = false } = {}) {
  await initDatabase();

  const services = await queryAll(
    `SELECT s.id, s.slug, s.name, s.rating, s.reviews_count,
            c.slug AS category_slug, sc.slug AS subcategory_slug
     FROM services s
     LEFT JOIN categories c ON c.id = s.category_id
     LEFT JOIN subcategories sc ON sc.id = s.subcategory_id
     ORDER BY s.id ASC`
  );

  const existingCountsRows = await queryAll(
    'SELECT service_id, COUNT(*)::int AS cnt FROM reviews GROUP BY service_id'
  );
  const existingCounts = new Map(existingCountsRows.map((r) => [r.service_id, Number(r.cnt)]));

  const TARGET_RATINGS = [4.6, 4.7, 4.8, 4.9, 4.8, 4.7, 4.9, 4.8];
  const insertRows = [];
  const updateIds = [];
  const updateRatings = [];
  const updateCounts = [];

  for (let i = 0; i < services.length; i++) {
    const svc = services[i];
    const currentRating = Number(svc.rating || 0);
    const targetRating =
      currentRating >= 4.6 && currentRating <= 4.9
        ? currentRating
        : TARGET_RATINGS[(svc.id + i) % TARGET_RATINGS.length];
    const existingCnt = existingCounts.get(svc.id) || 0;
    const templates = getTemplatesForService(svc);

    const isGuide = String(svc.slug || '').startsWith('guide-');
    const desiredReviews = isGuide ? 4 : i % 3 === 0 ? 3 : 2;
    const toInsert = Math.max(0, desiredReviews - existingCnt);

    for (let j = 0; j < toInsert; j++) {
      const author = INDIAN_NAMES[(svc.id * 7 + j * 13 + i) % INDIAN_NAMES.length];
      const comment = templates[(existingCnt + j + i) % templates.length];
      const starRating = !isGuide && j === 1 && targetRating <= 4.7 ? 4 : 5;
      const isFeatured = starRating === 5 && j === 0 && (isGuide || i % 10 === 0) ? 1 : 0;

      insertRows.push([svc.id, author, starRating, comment, isFeatured]);
    }

    const finalCount =
      Math.max(Number(svc.reviews_count || 0), 120 + ((svc.id * 29) % 980)) + toInsert;
    updateIds.push(svc.id);
    updateRatings.push(targetRating);
    updateCounts.push(finalCount);
  }

  if (insertRows.length > 0) {
    const placeholders = [];
    const params = [];
    insertRows.forEach((row, idx) => {
      const base = idx * 5;
      placeholders.push(
        `($${base + 1}, NULL, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, 1)`
      );
      params.push(...row);
    });
    await query(
      `INSERT INTO reviews (service_id, user_id, author_name, rating, comment, is_featured, is_verified)
       VALUES ${placeholders.join(', ')}`,
      params
    );
  }

  if (updateIds.length > 0) {
    await query(
      `UPDATE services AS s
       SET rating = v.rating, reviews_count = v.reviews_count
       FROM (
         SELECT UNNEST($1::int[]) AS id,
                UNNEST($2::numeric[]) AS rating,
                UNNEST($3::int[]) AS reviews_count
       ) AS v
       WHERE s.id = v.id`,
      [updateIds, updateRatings, updateCounts]
    );
  }

  const insertedReviews = insertRows.length;
  const updatedServices = updateIds.length;

  const summary = await queryAll(
    `SELECT
       COUNT(*)::int AS total_services,
       MIN(rating) AS min_rating,
       MAX(rating) AS max_rating,
       (SELECT COUNT(*)::int FROM reviews) AS total_reviews,
       (SELECT COUNT(DISTINCT service_id)::int FROM reviews) AS services_with_reviews,
       (SELECT COUNT(*)::int FROM reviews WHERE is_featured = 1) AS featured_reviews
     FROM services`
  );

  console.log('SEED_COMPLETE:', {
    updatedServices,
    insertedReviews,
    summary: summary[0]
  });

  if (closePool) {
    await pool.end();
  }
  return { updatedServices, insertedReviews, summary: summary[0] };
}

import { pathToFileURL } from 'node:url';
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedAllServiceReviews({ closePool: true }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
