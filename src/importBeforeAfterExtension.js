import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { pool, normalizeRichDetails, normalizeUrlArray } from './db.js';

const DEFAULT_PACK_DIR =
  'C:/Users/DHRUV PAL/Downloads/B_AND_H_BEFORE_AFTER_EXTENSION_PACK/bnh_before_after';
const DEFAULT_RECEIPT_PATH =
  'C:/Users/DHRUV PAL/.gemini/antigravity/brain/8341133d-c81c-474f-bb3e-7d5689c107a9/scratch/before-after-upload-results.json';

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

const REQUIRED_DISCLOSURE =
  'AI-generated illustration — not actual client results. Finish may vary.';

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

function buildAssetResolver(receipt) {
  const map = new Map();
  for (const a of receipt.assets || []) {
    if (a.catalog_key && a.role && a.secure_url && a.status !== 'error') {
      map.set(`${a.catalog_key}:${a.role}`, a);
    }
  }
  return (catalogKey, role, expectedRelPath) => {
    const asset = map.get(`${catalogKey}:${role}`);
    if (!asset || !asset.secure_url) {
      throw new Error(`Missing verified upload receipt for ${catalogKey}:${role}`);
    }
    if (expectedRelPath && asset.relative_path !== expectedRelPath) {
      throw new Error(
        `Receipt path mismatch for ${catalogKey}:${role}: ${asset.relative_path} !== ${expectedRelPath}`
      );
    }
    return asset;
  };
}

function upsertComparison(existingList, newEntry) {
  const list = Array.isArray(existingList) ? [...existingList] : [];
  const idx = list.findIndex((c) => c.key === newEntry.key);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...newEntry };
  } else {
    list.push(newEntry);
  }
  return list;
}

function upsertGalleryMeta(existingMeta, nextItems) {
  const map = new Map();
  for (const m of existingMeta || []) {
    if (m?.url) map.set(m.url, m);
  }
  for (const m of nextItems) {
    if (m?.url) map.set(m.url, m);
  }
  return [...map.values()];
}

// Strip Cloudinary version segment so URL identity checks remain stable even if CDN delivery differs
function normalizeCloudinaryAssetPath(url) {
  const clean = String(url || '').trim();
  return clean.replace(/\/upload\/v\d+\//, '/upload/');
}

function mergeGalleryAppends(existingGallery, primaryCover, appendItems) {
  const base = normalizeUrlArray(existingGallery);
  const seenNormalized = new Set([normalizeCloudinaryAssetPath(primaryCover), ...base.map(normalizeCloudinaryAssetPath)].filter(Boolean));
  const merged = [...base];
  let appendedCount = 0;

  for (const item of appendItems) {
    const norm = normalizeCloudinaryAssetPath(item.url);
    if (!item.url || seenNormalized.has(norm)) continue;
    seenNormalized.add(norm);
    merged.push(item.url);
    appendedCount += 1;
  }

  return { merged, appendedCount };
}

export async function runBeforeAfterImport({
  apply = false,
  rollbackPath = '',
  packDir = DEFAULT_PACK_DIR,
  receiptPath = DEFAULT_RECEIPT_PATH,
  reportPath = ''
} = {}) {
  if (rollbackPath) {
    if (!fs.existsSync(rollbackPath)) {
      throw new Error(`Rollback backup file not found: ${rollbackPath}`);
    }
    const backup = JSON.parse(fs.readFileSync(rollbackPath, 'utf8'));
    const client = await pool.connect();
    let restored = 0;
    try {
      await client.query('BEGIN');
      for (const s of backup.services || []) {
        await client.query(
          'UPDATE services SET gallery_images = $1, rich_details = $2 WHERE id = $3',
          [
            typeof s.gallery_images === 'string'
              ? s.gallery_images
              : JSON.stringify(s.gallery_images || []),
            typeof s.rich_details === 'string'
              ? s.rich_details
              : JSON.stringify(s.rich_details || {}),
            s.id
          ]
        );
        restored += 1;
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    console.log(JSON.stringify({ mode: 'ROLLBACK', restoredServices: restored, rollbackPath }));
    return { restored };
  }

  const manifestPath = path.join(packDir, 'before-after-manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Manifest not found: ${manifestPath}`);
  }
  if (!fs.existsSync(receiptPath)) {
    throw new Error(`Upload receipt not found: ${receiptPath}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const receipt = JSON.parse(fs.readFileSync(receiptPath, 'utf8'));
  if (!Array.isArray(manifest.services) || manifest.services.length !== 27) {
    throw new Error(`Expected 27 services in manifest, got ${manifest.services?.length || 0}`);
  }
  if (receipt.errorCount > 0 || receipt.deliveryFailureCount > 0) {
    throw new Error('Upload receipt contains unresolved errors or delivery failures; refusing partial apply');
  }

  const resolveAsset = buildAssetResolver(receipt);

  let client = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      client = await pool.connect();
      break;
    } catch (connErr) {
      if (attempt === 3) throw connErr;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
  const actions = [];
  let updatedCount = 0;
  let unchangedCount = 0;
  let skippedCount = 0;

  try {
    const dbRes = await client.query('SELECT * FROM services ORDER BY id ASC');
    const bySlug = new Map(dbRes.rows.map((r) => [r.slug, r]));

    if (apply) await client.query('BEGIN');

    for (const svc of manifest.services) {
      const slug = CATALOG_KEY_TO_SLUG[svc.catalogKey];
      const existing = slug ? bySlug.get(slug) : null;
      if (!existing) {
        skippedCount += 1;
        actions.push({
          catalogKey: svc.catalogKey,
          serviceName: svc.serviceName,
          action: 'conflict_skip',
          reason: `Target service slug ${slug || '(unmapped)'} not found in DB`
        });
        continue;
      }

      const ic = svc.illustrativeComparison;
      if (!ic?.disclosure || !ic.disclosure.includes('AI-generated illustration')) {
        throw new Error(`Missing required AI disclosure on ${svc.catalogKey}`);
      }

      const beforeAsset = resolveAsset(svc.catalogKey, 'before', ic.beforeImage);
      const afterAsset = resolveAsset(svc.catalogKey, 'after', ic.afterImage);
      const detailAsset = resolveAsset(svc.catalogKey, 'result-detail', ic.resultDetailImage);
      const comparisonAsset = resolveAsset(svc.catalogKey, 'comparison', ic.comparisonImage);

      const comparisonEntry = {
        key: ic.comparisonKey || 'ai-style-preview-v1',
        title: ic.title || 'Illustrative Before & After',
        description: ic.description || '',
        before_image: beforeAsset.secure_url,
        after_image: afterAsset.secure_url,
        result_detail_image: detailAsset.secure_url,
        comparison_image: comparisonAsset.secure_url,
        before_alt: ic.beforeAlt || '',
        after_alt: ic.afterAlt || '',
        detail_alt: ic.detailAlt || '',
        comparison_alt: ic.comparisonAlt || '',
        source: 'ai-generated',
        illustration_only: true,
        disclosure: ic.disclosure || REQUIRED_DISCLOSURE,
        before_public_id: beforeAsset.public_id,
        after_public_id: afterAsset.public_id,
        detail_public_id: detailAsset.public_id,
        comparison_public_id: comparisonAsset.public_id,
        updated_at: receipt.generatedAt || new Date().toISOString()
      };

      const appendMetaList = [];
      for (const item of svc.appendGalleryImages || []) {
        let asset = null;
        if (item.image === ic.afterImage) asset = afterAsset;
        else if (item.image === ic.resultDetailImage) asset = detailAsset;
        else {
          throw new Error(`Unexpected appendGalleryImages path on ${svc.catalogKey}: ${item.image}`);
        }
        appendMetaList.push({
          url: asset.secure_url,
          caption: item.caption || '',
          source: 'ai-generated',
          disclosure: item.disclosure || REQUIRED_DISCLOSURE
        });
      }

      const existingGallery = normalizeUrlArray(parseJsonSafe(existing.gallery_images, []));
      const { merged: nextGallery, appendedCount } = mergeGalleryAppends(
        existingGallery,
        existing.image,
        appendMetaList
      );

      const currentRich = normalizeRichDetails(parseJsonSafe(existing.rich_details, {}));
      const nextRich = normalizeRichDetails({
        ...currentRich,
        illustrative_comparisons: upsertComparison(currentRich.illustrative_comparisons, comparisonEntry),
        gallery_meta: upsertGalleryMeta(currentRich.gallery_meta, appendMetaList)
      });

      const nextGalleryJson = JSON.stringify(nextGallery);
      const prevGalleryJson = JSON.stringify(existingGallery);
      const nextRichJson = JSON.stringify(nextRich);
      const prevRichJson = JSON.stringify(currentRich);

      const changedFields = [];
      if (nextGalleryJson !== prevGalleryJson) changedFields.push('gallery_images');
      if (nextRichJson !== prevRichJson) changedFields.push('rich_details');

      if (changedFields.length === 0) {
        unchangedCount += 1;
        actions.push({
          catalogKey: svc.catalogKey,
          id: existing.id,
          slug: existing.slug,
          name: existing.name,
          action: 'unchanged',
          galleryCount: existingGallery.length,
          comparisonCount: nextRich.illustrative_comparisons.length
        });
        continue;
      }

      if (apply) {
        await client.query(
          'UPDATE services SET gallery_images = $1, rich_details = $2 WHERE id = $3',
          [nextGalleryJson, nextRichJson, existing.id]
        );
      }

      updatedCount += 1;
      actions.push({
        catalogKey: svc.catalogKey,
        id: existing.id,
        slug: existing.slug,
        name: existing.name,
        action: apply ? 'updated' : 'would_update',
        changedFields,
        previousGalleryCount: existingGallery.length,
        nextGalleryCount: nextGallery.length,
        appendedGalleryCount: appendedCount,
        comparisonKey: comparisonEntry.key,
        extraSectionsPreservedCount: nextRich.extra_sections.length
      });
    }

    if (apply) await client.query('COMMIT');
  } catch (err) {
    if (apply) await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  const report = {
    summary: {
      mode: apply ? 'APPLY' : 'DRY_RUN',
      timestamp: new Date().toISOString(),
      totalManifestEntries: manifest.services.length,
      updatedCount,
      unchangedCount,
      skippedCount
    },
    actions
  };

  if (reportPath) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  }

  console.log(JSON.stringify(report.summary));
  for (const a of actions) {
    console.log(
      `${a.action.toUpperCase()} [id=${a.id ?? '-'}] ${a.catalogKey} (${a.name}) gallery=${a.previousGalleryCount ?? a.galleryCount}->${a.nextGalleryCount ?? a.galleryCount}`
    );
  }
  return report;
}

function readCliFlagValue(args, flagName) {
  const eqArg = args.find((a) => a.startsWith(`${flagName}=`));
  if (eqArg) return eqArg.slice(flagName.length + 1);
  const idx = args.indexOf(flagName);
  if (idx >= 0 && args[idx + 1] && !args[idx + 1].startsWith('--')) return args[idx + 1];
  return '';
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  runBeforeAfterImport({
    apply,
    rollbackPath: readCliFlagValue(args, '--rollback'),
    reportPath: readCliFlagValue(args, '--report')
  })
    .then(() => pool.end())
    .catch(async (err) => {
      console.error('BEFORE_AFTER_IMPORT_FAILED:', err);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}
