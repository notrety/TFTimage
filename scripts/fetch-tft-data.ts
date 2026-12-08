/**
 * Downloads current-set TFT data and icons from Riot's Data Dragon.
 *
 *   npm run fetch-data                       # latest Data Dragon version, skip icons already on disk
 *   npm run fetch-data -- --force            # re-download every icon
 *   npm run fetch-data -- --version 16.23.1  # pin a Data Dragon version
 *
 * Writes:
 *   public/assets/tft/{champions,items,augments,traits}/*.png
 *   src/data/tft.json
 *
 * Notes on the source data, checked against the real files:
 * - https://ddragon.leagueoflegends.com/api/versions.json lists versions, newest first.
 * - /cdn/{version}/data/en_US/tft-{champion,item,augments,trait}.json each have
 *   `{ type, version, data: { [id]: entry } }`. They hold the current set only (plus a few
 *   shared items/augments), so no set filtering is needed.
 * - Entries are minimal: `{ id, name, image: { full, group } }`. Champions add `cost`, `tier`
 *   and `image.icon` (128x128 square; `image.full` is a 256x152 splash). Champions don't list
 *   their traits and items have no category, so items are categorized from their ids/names.
 * - Images: /cdn/{version}/img/{image.group}/{file}. They are plain PNGs, not sprite sheets.
 * - Augments have no tier field: the tier is read from the icon's colors (scripts/lib/augmentTier.ts).
 * - Items have no "support" tag: support item names come from Community Dragon's item tags
 *   (with a built-in fallback list if that download fails).
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { decodePng } from './lib/png.ts'
import { classifyAugmentTier, type AugmentTier } from './lib/augmentTier.ts'

const DDRAGON = 'https://ddragon.leagueoflegends.com'
const VERSIONS_URL = `${DDRAGON}/api/versions.json`
/** Only used for item tags (support items); everything else comes from Data Dragon. */
const CDRAGON_ITEMS_URL = 'https://raw.communitydragon.org/latest/cdragon/tft/en_us.json'
/** Community Dragon's tag on support items (Chalice, Zeke's Herald...), checked against its data. */
const CDRAGON_SUPPORT_TAG = '{27557a09}'
/** Used if Community Dragon can't be reached. */
const FALLBACK_SUPPORT_ITEMS = [
  'Aegis of the Legion', "Banshee's Veil", 'Chalice of Power', "Knight's Vow", 'Locket of the Iron Solari',
  'Moonstone Renewer', 'Needlessly Big Gem', 'Obsidian Cleaver', "Randuin's Omen", 'Shroud of Stillness',
  'The Eternal Flame', 'Virtue of the Martyr', "Zeke's Herald", 'Zephyr', "Zz'Rot Portal",
]

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ICON_DIR = path.join(ROOT, 'public', 'assets', 'tft')
const OUT_FILE = path.join(ROOT, 'src', 'data', 'tft.json')
/** Records which Data Dragon version the icons on disk came from. */
const STAMP_FILE = path.join(ICON_DIR, 'source.txt')
const CONCURRENCY = 8

// ---------- Source shapes ----------

interface RawImage {
  full: string
  group: string
  /** Champions only: square portrait. */
  icon?: string
}
interface RawEntry {
  id: string
  name: string
  image: RawImage
}
interface RawChampion extends RawEntry {
  /** 1-5, or 7 for special units (which have tier 5). */
  cost: number
  tier: number
}
interface RawFile<T> {
  version: string
  data: Record<string, T>
}

// ---------- Output shapes (mirrored in src/types/tft.ts) ----------

type Category = 'champions' | 'items' | 'augments' | 'traits'
type ItemCategory = 'component' | 'completed' | 'support' | 'radiant' | 'emblem' | 'artifact' | 'special'

interface OutChampion { id: string; name: string; cost: number; icon: string }
interface OutItem { id: string; name: string; category: ItemCategory; icon: string }
interface OutAsset { id: string; name: string; icon: string }
interface OutAugment extends OutAsset { tier?: AugmentTier }

interface Pending {
  category: Category
  entry: { id: string; name: string } & Record<string, unknown>
  remote: string
}

// ---------- Helpers ----------

function parseArgs(argv: string[]) {
  const args = { force: false, version: undefined as string | undefined }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--force') args.force = true
    else if (argv[i] === '--version') args.version = argv[++i]
  }
  return args
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`)
  return (await res.json()) as T
}

/**
 * File-system-safe name derived from the id. `+` is spelled out because ids like
 * `DA_AllThatShimmers` and `DA_AllThatShimmers+` would otherwise share a file.
 */
function slug(id: string) {
  return id.toLowerCase().replace(/\+/g, '_plus').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}

/** A name we can show: present, and not an unfilled template like "Gain @Gold@ Gold". */
const isCleanName = (name: string | undefined) => !!name && !/[@<>]/.test(name)

async function runPool<T>(items: T[], limit: number, worker: (item: T) => Promise<void>) {
  let next = 0
  const run = async () => {
    while (next < items.length) await worker(items[next++])
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run))
}

async function exists(file: string) {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

async function download(url: string, file: string) {
  let lastError: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const buf = Buffer.from(await res.arrayBuffer())
      // PNG signature check: guards against error pages saved as icons.
      if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG')
      await fs.writeFile(file, buf)
      return
    } catch (err) {
      lastError = err
    }
  }
  throw lastError
}

/** Set number = the most common 2-digit number in champion ids (e.g. `DA_Lux19` -> 19). */
function detectSet(champions: RawChampion[]) {
  const counts = new Map<number, number>()
  for (const c of champions) {
    const n = c.id.match(/(\d{2})/)?.[1]
    if (n) counts.set(Number(n), (counts.get(Number(n)) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0
}

// ---------- Item rules (Data Dragon has no item tags) ----------

/** Generic mode items that aren't useful in graphics. Set-numbered items are kept as 'special'. */
const NOISE_ITEM = /Consumable|LuckyItemChest|MasterworkUpgrade|Reforger|Salvager/i

function itemCategory(item: RawEntry, setNumber: number, supportNames: ReadonlySet<string>): ItemCategory | null {
  const { id, name } = item
  const setSpecific = new RegExp(`\\D${setNumber}(?:_|$)`).test(id)
  if (/Component_/.test(id)) return 'component'
  // Tactician's Cape/Crown/Shield add team size, like emblems add traits: grouped with them.
  if (/Emblem$/.test(name) || /_Emblem/.test(id) || /Tactician/i.test(id)) return 'emblem'
  if (supportNames.has(normalizeName(name))) return 'support'
  if (/Artifact_/.test(id)) return 'artifact'
  if (/Radiant/i.test(id) && !/LuckyItemChest/i.test(id)) return 'radiant'
  if (setSpecific) return 'special' // set mechanics: quest items, scrolls, charms...
  if (NOISE_ITEM.test(id)) return null
  return 'completed'
}

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name)

const normalizeName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')

/** Names of support items, from Community Dragon's item tags (fallback: a built-in list). */
async function fetchSupportItemNames(): Promise<Set<string>> {
  const fallback = new Set(FALLBACK_SUPPORT_ITEMS.map(normalizeName))
  try {
    const data = await fetchJson<{ items: { name: string | null; tags: string[] | null }[] }>(CDRAGON_ITEMS_URL)
    const names = data.items
      .filter((i) => i.name && i.tags?.includes(CDRAGON_SUPPORT_TAG))
      .map((i) => normalizeName(i.name!))
    if (names.length) return new Set([...names, ...fallback])
  } catch (err) {
    console.warn(`Could not load support item tags from Community Dragon, using the built-in list: ${err instanceof Error ? err.message : err}`)
  }
  return fallback
}

/** Reads a downloaded augment icon and classifies its tier from the glyph colors. */
async function augmentTierFromFile(file: string): Promise<AugmentTier | null> {
  const png = decodePng(await fs.readFile(file))
  return png ? classifyAugmentTier(png) : null
}

/** Keeps one entry per name, preferring ids from the current set. */
function dedupeByName<T extends RawEntry>(entries: T[], setNumber: number) {
  const current = (e: T) => (e.id.includes(String(setNumber)) ? 1 : 0)
  const best = new Map<string, T>()
  for (const e of entries) {
    const key = e.name.toLowerCase()
    const prev = best.get(key)
    if (!prev || current(e) > current(prev)) best.set(key, e)
  }
  return [...best.values()]
}

// ---------- Main ----------

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const version = args.version ?? (await fetchJson<string[]>(VERSIONS_URL))[0]
  const dataUrl = (file: string) => `${DDRAGON}/cdn/${version}/data/en_US/${file}.json`
  // File names can contain characters like '+', which must be URL-encoded.
  const imgUrl = (image: RawImage, file = image.full) =>
    `${DDRAGON}/cdn/${version}/img/${image.group}/${encodeURIComponent(file)}`

  console.log(`Data Dragon ${version}`)
  const [champFile, itemFile, augFile, traitFile, supportNames] = await Promise.all([
    fetchJson<RawFile<RawChampion>>(dataUrl('tft-champion')),
    fetchJson<RawFile<RawEntry>>(dataUrl('tft-item')),
    fetchJson<RawFile<RawEntry>>(dataUrl('tft-augments')),
    fetchJson<RawFile<RawEntry>>(dataUrl('tft-trait')),
    fetchSupportItemNames(),
  ])

  const championsRaw = Object.values(champFile.data).filter((c) => isCleanName(c.name) && (c.image.icon || c.image.full))
  const setNumber = detectSet(championsRaw)
  const patch = version.split('.').slice(0, 2).join('.')
  console.log(`Set ${setNumber}, patch ${patch}`)

  const itemsRaw = Object.values(itemFile.data).filter((i) => isCleanName(i.name))
  const items = dedupeByName(itemsRaw, setNumber)
    .map((i) => ({ raw: i, category: itemCategory(i, setNumber, supportNames) }))
    .filter((i): i is { raw: RawEntry; category: ItemCategory } => i.category !== null)
  const augments = dedupeByName(Object.values(augFile.data).filter((a) => isCleanName(a.name)), setNumber)
  const traits = dedupeByName(Object.values(traitFile.data).filter((t) => isCleanName(t.name)), setNumber)

  // Champions are not deduped by name: e.g. two Akali forms share a name but have their own art.
  const pending: Pending[] = [
    ...championsRaw.map((c) => ({
      category: 'champions' as const,
      // Real cost is kept: 7-cost units get the prismatic style in the editor.
      entry: { id: c.id, name: c.name, cost: c.cost },
      remote: imgUrl(c.image, c.image.icon ?? c.image.full),
    })),
    ...items.map(({ raw, category }) => ({
      category: 'items' as const,
      entry: { id: raw.id, name: raw.name, category },
      remote: imgUrl(raw.image),
    })),
    ...augments.map((a) => ({ category: 'augments' as const, entry: { id: a.id, name: a.name }, remote: imgUrl(a.image) })),
    ...traits.map((t) => ({ category: 'traits' as const, entry: { id: t.id, name: t.name }, remote: imgUrl(t.image) })),
  ]

  // ---------- Icons ----------
  // Icons on disk are only reused if they came from this exact Data Dragon version.
  const source = `ddragon ${version}`
  const stamp = await fs.readFile(STAMP_FILE, 'utf8').catch(() => '')
  const force = args.force || stamp.trim() !== source
  if (force && !args.force) console.log(`Icons on disk are from "${stamp.trim() || 'unknown'}", re-downloading all`)
  const categories: Category[] = ['champions', 'items', 'augments', 'traits']
  for (const c of categories) await fs.mkdir(path.join(ICON_DIR, c), { recursive: true })

  const results = new Map<Pending, string>()
  const failed: string[] = []
  let downloaded = 0
  let skipped = 0
  await runPool(pending, CONCURRENCY, async (p) => {
    const fileName = `${slug(p.entry.id)}.png`
    const file = path.join(ICON_DIR, p.category, fileName)
    const local = `/assets/tft/${p.category}/${fileName}`
    if (!force && (await exists(file))) {
      skipped++
      results.set(p, local)
      return
    }
    try {
      await download(p.remote, file)
      downloaded++
      results.set(p, local)
      if (downloaded % 100 === 0) console.log(`  ${downloaded} icons downloaded...`)
    } catch (err) {
      failed.push(`${p.category}/${p.entry.name} (${p.remote}): ${err instanceof Error ? err.message : err}`)
    }
  })

  // Entries whose icon failed are left out: the editor can't place them anyway.
  const finished = <T>(category: Category) =>
    pending
      .filter((p) => p.category === category && results.has(p))
      .map((p) => ({ ...p.entry, icon: results.get(p)! }) as T)

  // Augment tiers come from the icons (Data Dragon has no tier field).
  const unclassified: string[] = []
  const augmentsOut: OutAugment[] = []
  for (const a of finished<OutAsset>('augments')) {
    const tier = await augmentTierFromFile(path.join(ROOT, 'public', a.icon))
    if (!tier) unclassified.push(a.name)
    augmentsOut.push(tier ? { ...a, tier } : a)
  }

  const output = {
    set: setNumber,
    patch,
    version,
    champions: finished<OutChampion>('champions').sort((a, b) => a.cost - b.cost || byName(a, b)),
    items: finished<OutItem>('items').sort(byName),
    augments: augmentsOut.sort(byName),
    traits: finished<OutAsset>('traits').sort(byName),
  }
  if (failed.length === 0) await fs.writeFile(STAMP_FILE, `${source}\n`)
  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true })
  await fs.writeFile(OUT_FILE, JSON.stringify(output, null, 2) + '\n')

  // Remove icons left over from a previous set/patch.
  const keep = new Set([...results.values()].map((l) => path.join(ROOT, 'public', l)))
  keep.add(STAMP_FILE)
  let removed = 0
  for (const c of categories) {
    for (const f of await fs.readdir(path.join(ICON_DIR, c))) {
      const full = path.join(ICON_DIR, c, f)
      if (!keep.has(full)) {
        await fs.unlink(full)
        removed++
      }
    }
  }

  // ---------- Report ----------
  const itemCounts = output.items.reduce<Record<string, number>>((m, i) => ((m[i.category] = (m[i.category] ?? 0) + 1), m), {})
  console.log(`\nSet ${output.set}, patch ${output.patch} (Data Dragon ${version})`)
  console.log(`  champions: ${output.champions.length}`)
  console.log(`  items:     ${output.items.length}  ${JSON.stringify(itemCounts)}`)
  const tierCounts = output.augments.reduce<Record<string, number>>((m, a) => ((m[a.tier ?? 'unknown'] = (m[a.tier ?? 'unknown'] ?? 0) + 1), m), {})
  console.log(`  augments:  ${output.augments.length}  ${JSON.stringify(tierCounts)}`)
  console.log(`  traits:    ${output.traits.length}`)
  console.log(`Support items: ${output.items.filter((i) => i.category === 'support').map((i) => i.name).join(', ') || 'none'}`)
  console.log(`Icons: ${downloaded} downloaded, ${skipped} already present, ${removed} stale removed, ${failed.length} failed`)
  if (failed.length) console.log('Failed icons:\n  ' + failed.join('\n  '))
  if (unclassified.length) console.log(`Augments without a tier (icon couldn't be read): ${unclassified.join(', ')}`)
  console.log(`Wrote ${path.relative(ROOT, OUT_FILE)}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
