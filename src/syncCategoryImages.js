import { initDatabase, query, queryAll, pool } from './db.js';
import { SUBCATEGORY_IMAGES } from '../../frontend/src/utils/servicePath.js';

const CATEGORY_CUSTOM_IMAGES = {
  salon: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733556/bnh-services/bnh_custom_waxing.jpg',
  spa: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733554/bnh-services/bnh_custom_spa.png',
  'hydraglo-facial':
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733557/bnh-services/bnh_custom_hydraglo_facial.jpg',
  laser: 'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733566/bnh-services/bnh_custom_laser.jpg',
  'body-polishing':
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733564/bnh-services/bnh_custom_body_polishing.jpg',
  'body-toning':
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733567/bnh-services/bnh_custom_body_toning.jpg',
  makeup:
    'https://res.cloudinary.com/hv2c92zk/image/upload/v1796733563/bnh-services/bnh_custom_bridal_makeup.jpg'
};

async function run() {
  await initDatabase();

  // Upgrade category cover images to our curated Cloudinary covers if currently using default Unsplash
  const cats = await queryAll('SELECT id, slug, image FROM categories');
  let catsUpdated = 0;
  for (const cat of cats) {
    const customImg = CATEGORY_CUSTOM_IMAGES[cat.slug];
    if (customImg && (!cat.image || cat.image.includes('images.unsplash.com'))) {
      await query('UPDATE categories SET image = $1 WHERE id = $2', [customImg, cat.id]);
      catsUpdated++;
    }
  }

  // Backfill empty subcategory images so Admin Panel immediately shows real thumbnails
  const subs = await queryAll('SELECT id, slug, image FROM subcategories');
  let subsUpdated = 0;
  for (const sub of subs) {
    const img = SUBCATEGORY_IMAGES[sub.slug];
    if (img && (!sub.image || !sub.image.trim())) {
      await query('UPDATE subcategories SET image = $1 WHERE id = $2', [img, sub.id]);
      subsUpdated++;
    }
  }

  console.log('SCHEMA_AND_IMAGES_SYNCED:', {
    totalCategories: cats.length,
    catsUpdated,
    totalSubcategories: subs.length,
    subsUpdated
  });

  await pool.end();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
