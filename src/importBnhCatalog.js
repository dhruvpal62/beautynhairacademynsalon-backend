import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { pool } from './db.js';

const DEFAULT_PACK_DIR =
  'C:/Users/DHRUV PAL/Downloads/B_AND_H_SERVICE_CATALOG_IMAGE_PACK/bnh_catalog';
const DEFAULT_RECEIPT_PATH =
  'C:/Users/DHRUV PAL/.gemini/antigravity/brain/8341133d-c81c-474f-bb3e-7d5689c107a9/scratch/asset-upload-results.json';

// Deterministic mapping from catalog-manifest catalogKey to existing guide-* slug in DB
const CATALOG_KEY_TO_SLUG = {
  'party-makeup': 'guide-party-makeup',
  'bridal-makeup': 'guide-bridal-makeup',
  'hd-makeup': 'guide-hd-makeup',
  'premium-makeup': 'guide-premium-makeup',
  'engagement-makeup': 'guide-engagement-makeup',
  'kids-haircut': 'guide-kids-hair-cut',
  'adult-haircut': 'guide-adult-hair-cut',
  'hair-styling': 'guide-hair-styling',
  'loreal-hair-spa': 'guide-loreal-hair-spa',
  'deep-nourishment-spa': 'guide-deep-nourishment-spa',
  nanoplastia: 'guide-nanoplastia',
  'hair-botox': 'guide-hair-botox',
  'keratin-treatment': 'guide-keratin-creatine-treatment',
  'root-touch-up': 'guide-hair-color-root-touchup',
  'global-hair-colour': 'guide-hair-color-global',
  highlights: 'guide-hair-color-highlights',
  'nail-art': 'guide-nail-art',
  'gel-polish': 'guide-gel-nail-polish',
  'nail-extensions': 'guide-nail-extensions-nail-art',
  'full-arms-honey-wax': 'guide-waxing-full-arms-honey',
  'full-arms-rica-wax': 'guide-waxing-rica',
  'full-body-wax': 'guide-waxing-full-body',
  'upper-body-polishing': 'guide-upper-body-polishing',
  'lower-body-polishing': 'guide-lower-body-polishing',
  'hydraglo-facial': 'guide-hydrafacial',
  manicure: 'guide-manicure-process',
  pedicure: 'guide-pedicure-process'
};

// Map manifest subcategory names to existing active Salon subcategory slugs
const SUBCATEGORY_NAME_TO_SLUG = {
  Makeup: 'salon-makeup',
  'Hair Cut & Styling': 'hair-cut-styling',
  'Hair Spa': 'hair-spa',
  'Botox & Hair Treatments': 'botox-hair-treatments',
  'Hair Color': 'hair-color',
  Nails: 'salon-nails',
  Waxing: 'waxing',
  'Body Polishing': 'salon-body-polishing',
  'HydraGlo Facial': 'salon-hydraglo',
  'Mani-Pedi': 'mani-pedi'
};

function parseJsonSafe(raw, fallback) {
  if (raw && typeof raw === 'object') return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function buildUrlResolver(receipt) {
  const map = new Map();
  for (const a of receipt.assets || []) {
    if (a.relative_path && a.secure_url && !a.error) {
      map.set(a.relative_path, a.secure_url);
    }
  }
  return (relPath, context) => {
    if (!relPath) return '';
    const url = map.get(relPath);
    if (!url) {
      throw new Error(`Missing Cloudinary secure_url in receipt for ${relPath} (${context})`);
    }
    return url;
  };
}

function validateManifestAndUrls(manifest, resolveUrl) {
  if (!Array.isArray(manifest.services) || manifest.services.length !== 27) {
    throw new Error(`Expected 27 services in manifest, found ${manifest.services?.length || 0}`);
  }
  const covers = new Set();
  for (const svc of manifest.services) {
    const cover = svc.media?.primaryCoverImage;
    if (!cover || covers.has(cover)) {
      throw new Error(`Duplicate or missing primary cover image on ${svc.catalogKey}: ${cover}`);
    }
    covers.add(cover);
    resolveUrl(cover, `${svc.catalogKey}.primaryCoverImage`);
    for (const g of svc.media?.additionalGalleryImages || []) {
      resolveUrl(g, `${svc.catalogKey}.additionalGalleryImages`);
    }
    for (const o of svc.fullDetails?.overview?.images || []) {
      resolveUrl(o, `${svc.catalogKey}.overview.images`);
    }
    for (const st of svc.fullDetails?.procedure || []) {
      if (st.image) resolveUrl(st.image, `${svc.catalogKey}.procedure.${st.title}`);
    }
    for (const p of svc.fullDetails?.productsAndMachines || []) {
      if (p.image) resolveUrl(p.image, `${svc.catalogKey}.products.${p.name}`);
    }
    for (const cb of svc.fullDetails?.customBlocks || []) {
      if (cb.image) resolveUrl(cb.image, `${svc.catalogKey}.customBlocks.${cb.title}`);
    }
  }
}

function buildTargetRecord(svc, resolveUrl) {
  const coverUrl = resolveUrl(svc.media.primaryCoverImage, `${svc.catalogKey}.cover`);
  const galleryImages = (svc.media.additionalGalleryImages || []).map((rel, i) =>
    resolveUrl(rel, `${svc.catalogKey}.gallery[${i}]`)
  );
  const overviewImages = (svc.fullDetails?.overview?.images || []).map((rel, i) =>
    resolveUrl(rel, `${svc.catalogKey}.overview[${i}]`)
  );
  const procedureSteps = [...(svc.fullDetails?.procedure || [])]
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
    .map((st) => ({
      title: String(st.title || '').trim(),
      description: String(st.description || '').trim(),
      duration: st.durationMinutes != null ? `${st.durationMinutes} mins` : '',
      image: st.image ? resolveUrl(st.image, `${svc.catalogKey}.step.${st.title}`) : '',
      video_url: ''
    }));
  const productsUsed = (svc.fullDetails?.productsAndMachines || []).map((p) => ({
    name: String(p.name || '').trim(),
    detail: String(p.description || '').trim(),
    image: p.image ? resolveUrl(p.image, `${svc.catalogKey}.product.${p.name}`) : ''
  }));
  const extraSections = (svc.fullDetails?.customBlocks || []).map((cb) => ({
    title: String(cb.title || '').trim(),
    content: String(cb.text || '').trim(),
    image: cb.image ? resolveUrl(cb.image, `${svc.catalogKey}.customBlock.${cb.title}`) : ''
  }));

  const richDetails = {
    overview_text: String(svc.fullDetails?.overview?.text || '').trim(),
    overview_images: overviewImages,
    procedure_steps: procedureSteps,
    benefits: (svc.fullDetails?.benefits || []).map((b) => String(b || '').trim()).filter(Boolean),
    products_used: productsUsed,
    suitable_for: String(svc.fullDetails?.suitableFor || '').trim(),
    before_care: (svc.fullDetails?.preCare || []).map((c) => String(c || '').trim()).filter(Boolean),
    after_care: (svc.fullDetails?.afterCare || []).map((c) => String(c || '').trim()).filter(Boolean),
    faqs: (svc.fullDetails?.faqs || [])
      .slice(0, 5)
      .map((f) => ({
        question: String(f.question || '').trim(),
        answer: String(f.answer || '').trim()
      }))
      .filter((f) => f.question && f.answer),
    extra_sections: extraSections
  };

  return {
    name: String(svc.serviceName || '').trim(),
    description: String(svc.description || '').trim(),
    inclusions: String(svc.rawInclusions || '').trim(),
    image: coverUrl,
    gallery_images: galleryImages,
    rich_details: richDetails,
    proposedDurationMinutes: Number(svc.proposedDurationMinutes || 45),
    proposedMrpINR: Number(svc.samplePricing?.proposedMrpINR || svc.samplePricing?.guideSampleRateINR || 0),
    proposedOfferINR: Number(svc.samplePricing?.proposedOfferINR || svc.samplePricing?.guideSampleRateINR || 0)
  };
}

export async function runBnhCatalogImport({
  apply = false,
  packDir = DEFAULT_PACK_DIR,
  receiptPath = DEFAULT_RECEIPT_PATH,
  reportPath = null
} = {}) {
  const manifest = JSON.parse(fs.readFileSync(path.join(packDir, 'catalog-manifest.json'), 'utf8'));
  const receipt = JSON.parse(fs.readFileSync(receiptPath, 'utf8'));
  const resolveUrl = buildUrlResolver(receipt);

  validateManifestAndUrls(manifest, resolveUrl);

  const client = await pool.connect();
  try {
    const salonCat = (
      await client.query(`SELECT id, name, slug FROM categories WHERE LOWER(slug) = 'salon' LIMIT 1`)
    ).rows[0];
    if (!salonCat) throw new Error('Salon category not found in database');

    const subs = (
      await client.query(`SELECT id, name, slug FROM subcategories WHERE category_id = $1`, [salonCat.id])
    ).rows;
    const subBySlug = new Map(subs.map((s) => [s.slug, s]));

    const existingServices = (
      await client.query(`SELECT * FROM services ORDER BY id ASC`)
    ).rows;
    const bySlug = new Map(existingServices.map((s) => [s.slug, s]));

    const actions = [];
    if (apply) {
      await client.query('BEGIN');
    }

    for (const svc of manifest.services) {
      const targetSlug = CATALOG_KEY_TO_SLUG[svc.catalogKey];
      const targetSubSlug = SUBCATEGORY_NAME_TO_SLUG[svc.subcategory];
      const subRow = subBySlug.get(targetSubSlug);
      if (!targetSlug || !subRow) {
        actions.push({
          catalogKey: svc.catalogKey,
          serviceName: svc.serviceName,
          action: 'conflict_skip',
          reason: `Missing slug or subcategory mapping (${targetSlug}, ${targetSubSlug})`
        });
        continue;
      }

      const target = buildTargetRecord(svc, resolveUrl);
      const existing = bySlug.get(targetSlug);

      if (existing) {
        // Merge any non-old-guide existing gallery images carefully without deleting user-added assets
        const currentGallery = parseJsonSafe(existing.gallery_images, []);
        const extraExistingGallery = Array.isArray(currentGallery)
          ? currentGallery.filter(
              (u) =>
                u &&
                !String(u).includes('/bnh-guide/') &&
                !target.gallery_images.includes(u) &&
                u !== target.image
            )
          : [];
        const mergedGallery = [...target.gallery_images, ...extraExistingGallery];

        const currentRichJson = JSON.stringify(parseJsonSafe(existing.rich_details, {}));
        const nextRichJson = JSON.stringify(target.rich_details);
        const currentGalleryJson = JSON.stringify(Array.isArray(currentGallery) ? currentGallery : []);
        const nextGalleryJson = JSON.stringify(mergedGallery);

        const changedFields = [];
        if (existing.name !== target.name) changedFields.push('name');
        if (existing.description !== target.description) changedFields.push('description');
        if (existing.inclusions !== target.inclusions) changedFields.push('inclusions');
        if (existing.image !== target.image) changedFields.push('image');
        if (currentGalleryJson !== nextGalleryJson) changedFields.push('gallery_images');
        if (currentRichJson !== nextRichJson) changedFields.push('rich_details');
        if (Number(existing.category_id) !== Number(salonCat.id)) changedFields.push('category_id');
        if (Number(existing.subcategory_id) !== Number(subRow.id)) changedFields.push('subcategory_id');

        const actionType = changedFields.length === 0 ? 'unchanged' : 'update_existing';

        if (apply && changedFields.length > 0) {
          // Preserve existing approved prices, original_price, duration_mins, rating, reviews_count, badge, service_mode, is_active, videos
          await client.query(
            `UPDATE services
             SET category_id = $1,
                 subcategory_id = $2,
                 name = $3,
                 description = $4,
                 inclusions = $5,
                 image = $6,
                 gallery_images = $7,
                 rich_details = $8
             WHERE id = $9`,
            [
              salonCat.id,
              subRow.id,
              target.name,
              target.description,
              target.inclusions,
              target.image,
              nextGalleryJson,
              nextRichJson,
              existing.id
            ]
          );
        }

        actions.push({
          catalogKey: svc.catalogKey,
          recordId: existing.id,
          slug: targetSlug,
          serviceName: target.name,
          previousName: existing.name,
          subcategory: subRow.slug,
          action: actionType,
          changedFields,
          preserved: {
            price: existing.price,
            original_price: existing.original_price,
            duration_mins: existing.duration_mins,
            rating: existing.rating,
            reviews_count: existing.reviews_count,
            badge: existing.badge,
            service_mode: existing.service_mode,
            is_active: existing.is_active
          },
          counts: {
            gallery: mergedGallery.length,
            overviewImages: target.rich_details.overview_images.length,
            procedureSteps: target.rich_details.procedure_steps.length,
            products: target.rich_details.products_used.length,
            faqs: target.rich_details.faqs.length,
            customBlocks: target.rich_details.extra_sections.length
          }
        });
      } else {
        // Fallback: if a record wasn't matched, insert as draft (is_active = 0)
        let newId = null;
        if (apply) {
          const inserted = (
            await client.query(
              `INSERT INTO services (
                category_id, subcategory_id, name, slug, description, inclusions,
                duration_mins, original_price, price, rating, reviews_count,
                image, gallery_images, rich_details, service_mode, is_package, is_active
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 4.8, 0, $10, $11, $12, 'both', 0, 0)
              RETURNING id`,
              [
                salonCat.id,
                subRow.id,
                target.name,
                targetSlug,
                target.description,
                target.inclusions,
                target.proposedDurationMinutes,
                target.proposedMrpINR,
                target.proposedOfferINR,
                target.image,
                JSON.stringify(target.gallery_images),
                nextRichJsonFromTarget(target.rich_details)
              ]
            )
          ).rows[0];
          newId = inserted.id;
        }
        actions.push({
          catalogKey: svc.catalogKey,
          recordId: newId,
          slug: targetSlug,
          serviceName: target.name,
          action: 'new_draft',
          publicationState: 'draft (is_active=0)',
          counts: {
            gallery: target.gallery_images.length,
            overviewImages: target.rich_details.overview_images.length,
            procedureSteps: target.rich_details.procedure_steps.length,
            products: target.rich_details.products_used.length,
            faqs: target.rich_details.faqs.length,
            customBlocks: target.rich_details.extra_sections.length
          }
        });
      }
    }

    if (apply) {
      await client.query('COMMIT');
    }

    const summary = {
      mode: apply ? 'APPLY' : 'DRY_RUN',
      timestamp: new Date().toISOString(),
      totalManifestEntries: manifest.services.length,
      updateExistingCount: actions.filter((a) => a.action === 'update_existing').length,
      unchangedCount: actions.filter((a) => a.action === 'unchanged').length,
      newDraftCount: actions.filter((a) => a.action === 'new_draft').length,
      conflictCount: actions.filter((a) => a.action === 'conflict_skip').length
    };

    const report = { summary, actions };
    if (reportPath) {
      fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    }
    return report;
  } catch (err) {
    if (apply) {
      await client.query('ROLLBACK').catch(() => {});
    }
    throw err;
  } finally {
    client.release();
  }
}

function nextRichJsonFromTarget(rd) {
  return JSON.stringify(rd);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = new Set(process.argv.slice(2));
  const isApply = args.has('--apply');
  const reportArgIdx = process.argv.indexOf('--report');
  const reportPath = reportArgIdx !== -1 ? process.argv[reportArgIdx + 1] : null;

  try {
    const report = await runBnhCatalogImport({ apply: isApply, reportPath });
    console.log(JSON.stringify(report.summary));
    for (const a of report.actions) {
      console.log(
        `${a.action.toUpperCase()} [id=${a.recordId}] ${a.serviceName} (${a.changedFields?.join(',') || 'no changes'}) steps=${a.counts?.procedureSteps}`
      );
    }
  } finally {
    await pool.end();
  }
}
