/**
 * Seeds the dataset with the copy and images the landing page shipped with,
 * so the site looks identical on day one. Safe to re-run: documents use fixed
 * IDs and existing ones are left untouched, so editors' changes are never
 * overwritten. Pass --replace to reset everything to the original copy.
 *
 * Gallery photos and testimonials are real client content, so they are not
 * seeded; their sections stay off the site until they are added in the Studio.
 * Images are uploaded only for the documents being created.
 *
 *   pnpm seed               (from studio/, after `npx sanity login`)
 *   pnpm seed -- --replace
 */
import {readFile} from 'node:fs/promises'
import {basename, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2026-10-01'})
const ASSET_DIR = resolve(process.cwd(), 'seed-assets')

let keyCounter = 0
const key = () => `k${(keyCounter++).toString(36).padStart(4, '0')}`

/** Headline Portable Text: strings are plain, [strings] are italic. */
function headline(...parts: (string | [string])[]) {
  return [
    {
      _type: 'block',
      _key: key(),
      style: 'normal',
      markDefs: [],
      children: parts.map((part) => ({
        _type: 'span',
        _key: key(),
        text: Array.isArray(part) ? part[0] : part,
        marks: Array.isArray(part) ? ['em'] : [],
      })),
    },
  ]
}

async function uploadFile(file: string) {
  const path = resolve(ASSET_DIR, file)
  const asset = await client.assets.upload('image', await readFile(path), {
    filename: basename(path),
  })
  return asset._id
}

function image(assetId: string, alt?: string) {
  return {_type: 'image', asset: {_type: 'reference', _ref: assetId}, ...(alt ? {alt} : {})}
}

type Doc = {_id: string; _type: string; [field: string]: unknown}

/** A document plus how to build it; `build` does the document's own uploads. */
type Seed = {_id: string; build: () => Promise<Doc>}

/** A seed for a document with no images. */
const seed = (document: Doc): Seed => ({_id: document._id, build: async () => document})

async function main() {
  const seeds: Seed[] = [
    seed({
      _id: 'siteSettings',
      _type: 'siteSettings',
      siteName: 'Kayana Moment',
      whatsappNumber: '6289606620616',
      whatsappLabel: '+62 896-0662-0616',
      bookingLabel: 'Book a Session',
      email: 'hello@kayanamoment.com',
      instagram: 'kayana.moment',
      location: 'Bali, Indonesia',
      seo: {
        title: 'Kayana Moment — Graduation Photography Agency',
        description:
          'We make your Graduation effortlessly captured. Professional graduation photography, portraits, and event coverage.',
      },
    }),
    {
      _id: 'hero',
      build: async () => {
        return {
          _id: 'hero',
          _type: 'hero',
          headline: headline('We make your graduation ', ['effortlessly'], ' captured.'),
          subline: 'Graduation photography in Bali',
          photo: image(await uploadFile('hero-bg-bw.jpg'), 'Balinese temple gate'),
        }
      },
    },
    seed({
      _id: 'about',
      _type: 'about',
      eyebrow: 'About Us',
      stats: [
        {value: 1000, suffix: '+', label: 'Graduation sessions captured across Bali'},
        {value: 50, suffix: '+', label: 'Universities and campuses represented'},
        {value: 100, suffix: '%', label: 'Sessions delivered with care and heart'},
      ].map((stat) => ({_key: key(), _type: 'stat', ...stat})),
      quoteEyebrow: 'Why It Matters',
      quote: headline(
        'They’ve already crossed the stage, held their scrolls, and smiled for the last time as students. Their moments are captured ',
        ['beautifully'],
        ', forever. Now it’s your turn.',
      ),
      attribution: 'Kayana Moment',
    }),
    {
      _id: 'home',
      build: async () => ({
        _id: 'home',
        _type: 'home',
        projects: {
          eyebrow: 'Our Work',
          title: headline('The artistry behind a portfolio of ', ['timeless'], ' photographs'),
          blurb:
            'A visual journey through graduation moments captured with creativity and precision — each frame preserving the weight of the day.',
          ctaLabel: 'Explore more',
          ctaHref: 'https://instagram.com/kayana.moment',
        },
        ctaPrimary: {
          _type: 'ctaBlock',
          eyebrow: 'Why Us',
          title: headline(
            'The moments that mark the end of one ',
            ['chapter'],
            ', and the beginning of everything.',
          ),
          body: 'Your graduation only happens once. The nerves, the laughter, the quiet pride in your parents’ eyes — these are the details that disappear fastest. A professional session doesn’t just give you photos. It gives you a way back to exactly how this day felt, for the rest of your life.',
          ctaLabel: 'Let’s capture it',
        },
        // The photos are added in the Studio; each section stays off the site until they are
        selection: {
          title: headline('Pick your favourites, ', ['no list needed'], '.'),
          body: 'Soon you’ll choose your photos straight from your online gallery. Tap the ones you love and send them to us in one go, with no file numbers to type out.',
        },
        albums: {
          title: headline('Your day, ', ['bound'], '.'),
          body: 'Your favourite frames, printed and bound in a square album with your photo on the cover. Order one after your session.',
          size: 25,
          ctaLabel: 'Order an album',
          makerNote: 'Design your album online yourself, page by page.',
        },
        testimonials: {
          eyebrow: 'What They Say',
          title: headline('Kind ', ['words'], '.'),
          blurb: 'Every session leaves a story. Here are a few.',
        },
        ctaClosing: {
          _type: 'ctaBlock',
          eyebrow: 'One Last Thing',
          title: headline('Don’t let this moment pass without a ', ['frame'], '.'),
          body: 'Years from now, you won’t remember the stress of the thesis or the chaos of the ceremony. You’ll remember how it felt to finally be done — and we’ll make sure you can see it.',
          ctaLabel: 'Let’s capture it',
          note: 'No commitment. Just a conversation.',
        },
        contact: {
          eyebrow: 'Contact Us',
          title: headline('Book your graduation ', ['session'], '.'),
        },
      }),
    },
  ]

  const replace = process.argv.includes('--replace')

  // Build (and upload images for) only the documents that will be written
  let pending = seeds
  if (!replace) {
    const ids = seeds.map((s) => s._id)
    const existing = new Set(await client.fetch<string[]>('*[_id in $ids]._id', {ids}))
    pending = seeds.filter((s) => !existing.has(s._id))
  }
  if (pending.length === 0) {
    console.log('Nothing to seed.')
    return
  }

  console.log(`Building ${pending.length} documents (uploading their images)…`)
  const documents = await Promise.all(pending.map((s) => s.build()))
  const transaction = client.transaction()
  for (const document of documents) {
    if (replace) transaction.createOrReplace(document)
    else transaction.createIfNotExists(document)
  }
  await transaction.commit()

  console.log(
    `${replace ? 'Replaced' : 'Seeded (missing only)'} ${documents.length} documents: ${documents.map((d) => d._id).join(', ')}`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
