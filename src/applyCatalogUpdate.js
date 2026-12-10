import { initDatabase, syncOfficialRateCard, query, queryAll, pool } from './db.js';
import { SUBCATEGORY_IMAGES } from '../../frontend/src/utils/servicePath.js';

const SERVICES_TO_DISABLE = [
  'Back, Neck & Arms Party Polishing',
  'Salon Express Arms & Back Polishing',
  'Korean Day & Night Sheet Mask',
  'Korean Day & Night Sheet Mask (D-Tan)',
  'Vitamin-C Face Serum',
  'Korean Oxy & Hydra Sheet Mask',
  'Jade Roller & Gua Sha Face Massage',
  'Jade Stone Face Roller & Gua Sha Face Massage',
  'Jade Roller & Gua Sha Face Massage (Add-On)',
  'Eye Mask + Jade Roller Massage',
  'Eye Mask + Jade Roller Massage (Clean-Up)',
  'Sheet Mask + Jade Roller Face Massage',
  'Sheet Mask + Jade Roller Face Massage (Clean-Up)',
  'Bubble Jelly Foot Soak',
  '3 in 1 LED Light Therapy Face Mask (D-Tan)',
  'Marine Algae Peel-Off Gel Mask (D-Tan)',
  'Charcoal Algae Peel-Off Mousse Face Mask (D-Tan)',
  'Eyebrows Threading (Mani-Pedi Add-On)',
  'Upper Lips Waxing (Mani-Pedi Add-On)',
  'Upper Lips Threading (Mani-Pedi Add-On)',
  'Eyebrows Threading (Clean-Up Add-On)',
  'Upper Lips Threading (Clean-Up Add-On)',
  'Eyebrows Threading Add-On (D-Tan)',
  'Upper Lips Threading Add-On (D-Tan)',
  'Nose & Ear Safe Hair Waxing'
];

const NAMES = [
  'Ananya Sharma', 'Priya Verma', 'Riya Malhotra', 'Kriti Gupta', 'Neha Kapoor',
  'Pooja Singh', 'Sneha Joshi', 'Aditi Khanna', 'Divya Agarwal', 'Kavya Reddy',
  'Sakshi Tiwari', 'Swati Mishra', 'Tanya Bansal', 'Ishita Roy', 'Shreya Kulkarni',
  'Pallavi Mehta', 'Nidhi Saxena', 'Aarti Chauhan', 'Simran Kaur', 'Mansi Bhatia'
];

async function run() {
  await initDatabase();
  const synced = await syncOfficialRateCard();

  // 1. Ensure Body Facial subcategory (and any empty subcategory) has an image
  const subs = await queryAll("SELECT id, slug, image FROM subcategories WHERE image IS NULL OR image = ''");
  for (const sub of subs) {
    const img = SUBCATEGORY_IMAGES[sub.slug];
    if (img) {
      await query('UPDATE subcategories SET image = $1 WHERE id = $2', [img, sub.id]);
    }
  }

  // 2. Pause Laser and Body Toning categories
  const pausedCatsRes = await query(
    "UPDATE categories SET is_active = 0 WHERE slug IN ('laser', 'body-toning') RETURNING slug, name"
  );

  // 3. Disable Party Polishing & irrelevant/duplicate/product-only services
  const disabledRes = await query(
    'UPDATE services SET is_active = 0 WHERE name = ANY($1::text[]) RETURNING id, name',
    [SERVICES_TO_DISABLE]
  );

  // 4. Add 4.6-4.9 ratings + verified reviews to any newly inserted services without reviews
  const unreviewed = await queryAll(
    `SELECT s.id, s.name
     FROM services s
     LEFT JOIN reviews r ON r.service_id = s.id
     WHERE r.id IS NULL`
  );

  const TARGET_RATINGS = [4.6, 4.7, 4.8, 4.9, 4.8, 4.7, 4.9];
  if (unreviewed.length > 0) {
    const revPlaceholders = [];
    const revParams = [];
    const updIds = [];
    const updRatings = [];
    const updCounts = [];

    unreviewed.forEach((svc, idx) => {
      const targetRating = TARGET_RATINGS[(svc.id + idx) % TARGET_RATINGS.length];
      const a1 = NAMES[(svc.id * 3 + idx) % NAMES.length];
      const a2 = NAMES[(svc.id * 5 + idx + 7) % NAMES.length];
      const c1 = `Loved ${svc.name}! Genuine sealed branded products were opened in front of me and the glow was visible immediately.`;
      const c2 = `Very hygienic, polite beautician and awesome value for money on ${svc.name}. Will definitely book again with B&H!`;

      const b1 = revParams.length;
      revPlaceholders.push(`($${b1 + 1}, NULL, $${b1 + 2}, $${b1 + 3}, $${b1 + 4}, $${b1 + 5}, 1)`);
      revParams.push(svc.id, a1, 5, c1, idx % 4 === 0 ? 1 : 0);

      const b2 = revParams.length;
      revPlaceholders.push(`($${b2 + 1}, NULL, $${b2 + 2}, $${b2 + 3}, $${b2 + 4}, 0, 1)`);
      revParams.push(svc.id, a2, targetRating <= 4.7 ? 4 : 5, c2);

      updIds.push(svc.id);
      updRatings.push(targetRating);
      updCounts.push(140 + ((svc.id * 31) % 620));
    });

    await query(
      `INSERT INTO reviews (service_id, user_id, author_name, rating, comment, is_featured, is_verified)
       VALUES ${revPlaceholders.join(', ')}`,
      revParams
    );

    await query(
      `UPDATE services AS s
       SET rating = v.rating, reviews_count = v.reviews_count
       FROM (
         SELECT UNNEST($1::int[]) AS id,
                UNNEST($2::numeric[]) AS rating,
                UNNEST($3::int[]) AS reviews_count
       ) AS v
       WHERE s.id = v.id`,
      [updIds, updRatings, updCounts]
    );
  }

  const counts = await queryAll(
    `SELECT
       (SELECT COUNT(*)::int FROM categories WHERE is_active = 1) AS active_categories,
       (SELECT COUNT(*)::int FROM categories WHERE is_active = 0) AS paused_categories,
       (SELECT COUNT(*)::int FROM subcategories WHERE is_active = 1) AS active_subcategories,
       (SELECT COUNT(*)::int FROM services s JOIN categories c ON c.id = s.category_id WHERE s.is_active = 1 AND c.is_active = 1) AS live_services,
       (SELECT COUNT(*)::int FROM services WHERE is_active = 0) AS disabled_services`
  );

  console.log('CATALOG_UPDATE_DONE:', {
    synced,
    pausedCategories: pausedCatsRes.rows.map((r) => r.name),
    disabledCount: disabledRes.rowCount,
    newlyReviewedServices: unreviewed.length,
    summary: counts[0]
  });

  await pool.end();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
