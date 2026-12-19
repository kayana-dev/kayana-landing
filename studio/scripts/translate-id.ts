/**
 * Fills the empty Indonesian (`<field>_id`) fields with draft translations of the copy the
 * site shipped with. Matches on the English text, so anything edited since is reported instead
 * of getting a stale translation, and existing Indonesian text is never overwritten.
 *
 *   pnpm translate:id               dry run: prints what would change
 *   pnpm translate:id -- --write    writes to the dataset
 */
import {getCliClient} from 'sanity/cli'
import {translateDocument, type Json} from './translations-id'

const client = getCliClient({apiVersion: '2026-10-01'})
const TYPES = ['siteSettings', 'hero', 'about', 'home', 'project', 'category', 'testimonial']

async function main() {
  const write = process.argv.includes('--write')
  // Raw, so a pending draft is translated too and publishing it doesn't drop the Indonesian text
  const documents = await client.fetch<Json[]>(
    '*[_type in $types]',
    {types: TYPES},
    {perspective: 'raw'},
  )

  const transaction = client.transaction()
  let count = 0
  for (const document of documents) {
    const {set, untranslated} = translateDocument(document)
    const id = String(document._id)
    for (const path of untranslated) console.warn(`  ? ${id} ${path}: no draft, translate it in the Studio`)
    const paths = Object.keys(set)
    if (paths.length === 0) continue
    count += paths.length
    console.log(`  + ${id}: ${paths.join(', ')}`)
    // The revision check stops this from racing an editor
    transaction.patch(id, (patch) => patch.set(set).ifRevisionId(String(document._rev)))
  }

  if (count === 0) return console.log('Nothing to translate.')
  if (!write) return console.log(`Dry run: ${count} fields. Add -- --write to save them.`)
  await transaction.commit()
  console.log(`Saved ${count} Indonesian fields.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
