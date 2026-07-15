// One-time importer: uploads assets/work-*.jpg to Sanity and creates one
// `piece` per group of shots. Everything it sets is a GUESS — Chenoa refines
// titles/categories/years in the Studio afterwards.
//
// Usage (from repo root or studio/):
//   SANITY_STUDIO_PROJECT_ID=xxxx SANITY_TOKEN=sk... node studio/scripts/seed.mjs --dry-run
//   SANITY_STUDIO_PROJECT_ID=xxxx SANITY_TOKEN=sk... node studio/scripts/seed.mjs
//
// --dry-run prints the groupings and guessed metadata without uploading anything.
// ponytail: filename grouping + keyword category guess are heuristics; --dry-run is the check.

import {createClient} from '@sanity/client'
import {readFileSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname, join, basename} from 'node:path'

const DRY = process.argv.includes('--dry-run')
const here = dirname(fileURLToPath(import.meta.url))
const assetsDir = join(here, '..', '..', 'assets')

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || process.env.SANITY_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
const token = process.env.SANITY_TOKEN

if (!projectId) throw new Error('Set SANITY_STUDIO_PROJECT_ID')
if (!DRY && !token) throw new Error('Set SANITY_TOKEN (Editor token from sanity.io/manage) — or pass --dry-run')

// keyword -> category. First match wins; order matters (specific before generic).
const CATEGORY_RULES = [
  [/moccasin|mocs|bootie|boot/, 'mocs'],
  [/earring|necklace|pendant|medallion|jewelry|bracelet|hummingbird|dentillium/, 'bead'],
  [/belt/, 'leather'],
  [/bead/, 'bead'],
  [/ribbon|skirt|dress|apparel/, 'ribbon'], // skirt+bag "sets" stay ribbon (this wins before bag)
  [/tote|pouch|drawstring|bag/, 'bag'],
  [/embroider/, 'embroidery'],
  [/leather|studded/, 'leather'],
]

function guessCategory(slug) {
  const hit = CATEGORY_RULES.find(([re]) => re.test(slug))
  return hit ? hit[1] : null
}

function titleCase(slug) {
  return slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

// Group files by base slug: strip leading "work-" and a trailing "-<digits>".
// numeric collation so shot -10 sorts after -9, not after -1 (images[0] is the cover).
const files = readdirSync(assetsDir)
  .filter((f) => /^work-.*\.jpe?g$/i.test(f))
  .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}))

const groups = new Map()
for (const file of files) {
  const slug = basename(file, '.jpg')
    .replace(/\.jpeg$/i, '')
    .replace(/^work-/, '')
    .replace(/-\d+$/, '')
  if (!groups.has(slug)) groups.set(slug, [])
  groups.get(slug).push(file)
}

console.log(`Found ${files.length} images → ${groups.size} pieces\n`)
for (const [slug, imgs] of groups) {
  console.log(`  ${titleCase(slug).padEnd(34)} [${guessCategory(slug) || '??'}]  ${imgs.length} photo(s)`)
}

if (DRY) {
  console.log('\n--dry-run: nothing uploaded. Re-run without --dry-run to import.')
  process.exit(0)
}

const client = createClient({projectId, dataset, token, apiVersion: '2024-01-01', useCdn: false})

// Re-runs resume instead of duplicating.
// ponytail: idempotency is by title. A piece that imported with a photo missing
// won't gain it on re-run — add that photo in Studio, or delete the piece and re-run.
const existing = new Set(await client.fetch('*[_type=="piece"].title'))
if (existing.size) console.log(`${existing.size} pieces already imported — those will be skipped.\n`)

let created = 0, skipped = 0
const badImages = []

for (const [slug, imgs] of groups) {
  const title = titleCase(slug)
  if (existing.has(title)) { skipped++; continue }

  process.stdout.write(`Uploading ${title} (${imgs.length})… `)
  const assets = []
  for (const file of imgs) {
    // One corrupt file must not kill the run — skip it and report at the end.
    try {
      const asset = await client.assets.upload('image', readFileSync(join(assetsDir, file)), {filename: file})
      assets.push({
        _type: 'image',
        _key: file.replace(/[^a-z0-9]/gi, ''),
        asset: {_type: 'reference', _ref: asset._id},
      })
    } catch (err) {
      badImages.push(`${file} — ${err?.response?.body?.details || err.message}`)
      process.stdout.write(`[SKIPPED ${file}] `)
    }
  }
  if (!assets.length) { console.log('no usable photos — piece not created'); continue }
  // Deliberately no orderRank: @sanity/orderable-document-list owns that field and
  // uses LexoRank ("0|hzzzzz:"). Hand-written values don't sort against LexoRank, so
  // the first drag-reorder throws pieces to unexpected positions. Run "Reset Order"
  // from the Gallery pieces list menu once after importing to have the plugin fill it in.
  await client.create({
    _type: 'piece',
    title,
    category: guessCategory(slug), // null if unknown — set it in Studio
    images: assets,
  })
  created++
  console.log('done')
}

console.log(`\nCreated ${created} pieces${skipped ? `, skipped ${skipped} already imported` : ''}.`)
if (badImages.length) {
  console.log(`\n${badImages.length} image(s) failed (corrupt source file — re-export it, then add it in Studio):`)
  for (const b of badImages) console.log(`  ! ${b}`)
}
console.log('\nNext: in the Studio, open "Gallery pieces" and choose "Reset Order" from the')
console.log('top-right menu to generate ordering ranks, then set categories, years, and badges.')
