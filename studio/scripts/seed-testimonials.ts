/**
 * Seeds curated real-client testimonials into Sanity. Safe to re-run: documents
 * use fixed IDs and existing ones are left untouched so Studio edits are never
 * overwritten. Pass --replace to overwrite them, or --dry-run to preview.
 *
 *   pnpm seed:testimonials                  (from studio/, after `npx sanity login`)
 *   pnpm seed:testimonials -- --dry-run
 *   pnpm seed:testimonials -- --replace
 */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2026-10-01'})

interface TestimonialSeed {
  _id: string
  _type: 'testimonial'
  name: string
  occasion: string
  occasion_id: string
  quote: string
  quote_id: string
  orderRank: string
}

/** Valid LexoRank sequence matching @sanity/orderable-document-list's resetOrder(). */
const ORDER_RANKS = [
  '0|100008:',
  '0|10000o:',
  '0|100014:',
  '0|10001k:',
  '0|100020:',
  '0|10002g:',
  '0|10002w:',
  '0|10003c:',
  '0|10003s:',
] as const

const TESTIMONIALS: TestimonialSeed[] = [
  {
    _id: 'testimonial-sri-putriani',
    _type: 'testimonial',
    name: 'Kadek Sri Putriani, S.Kom.',
    occasion: 'STMIK Bandung Bali — Graduation, 2026',
    occasion_id: 'STMIK Bandung Bali — Wisuda, 2026',
    quote:
      'The shoot felt super comfortable and not stiff at all even though I was shooting solo. Everyone was so friendly, patient with poses, and quick to fix every tiny detail.',
    quote_id:
      'Sesi fotonya super nyaman dan sama sekali nggak terasa kaku meski foto sendiri. Kakak-kakaknya ramah banget, sabar ngarahin gaya, dan selalu sigap bantu rapihin detail kecil selama pemotretan.',
    orderRank: ORDER_RANKS[0],
  },
  {
    _id: 'testimonial-susmitha-dewi',
    _type: 'testimonial',
    name: 'Made Susmitha Kusuma Dewi, S.A., M.Ak.',
    occasion: 'Universitas Udayana — Graduation, 2026',
    occasion_id: 'Universitas Udayana — Wisuda, 2026',
    quote:
      'So happy with how guided the whole shoot was. I’ve never done a photoshoot before and had zero references, yet they made it so easy.',
    quote_id:
      'Sangat puas bener2 diarahin. Aku yang ga pernah pemotretan ga punya referensi juga bener2 kebantu.',
    orderRank: ORDER_RANKS[1],
  },
  {
    _id: 'testimonial-kusumarani',
    _type: 'testimonial',
    name: 'A.A. Istri Kusumarani Kepakisan, S.T.',
    occasion: 'Universitas Udayana — Graduation, 2026',
    occasion_id: 'Universitas Udayana — Wisuda, 2026',
    quote:
      'Had such a fun time because the photographer and assistant were so humble and funny. Great pose direction, open to my preferences, and never felt rushed at all.',
    quote_id:
      'Enjoy banget karena fotografer sm asistennya humble dan kocak. Selalu bisa ngarahin buat foto dan nerima preferensi dari akuu. Seneng ga diburu-buru trs dapet tambahan waktu jugaa krn ada antre dan cuaca.',
    orderRank: ORDER_RANKS[2],
  },
  {
    _id: 'testimonial-trisna-dewi',
    _type: 'testimonial',
    name: 'Komang Ayu Trisna Dewi, S.Tr.Par.',
    occasion: 'Politeknik Negeri Bali — Graduation, 2026',
    occasion_id: 'Politeknik Negeri Bali — Wisuda, 2026',
    quote:
      'So glad I booked my graduation photographer here. Super friendly, helped direct every pose so I never felt lost, and the photos turned out great — totally worth it!',
    quote_id:
      'Puas banget sewa fg di sini, fgnya juga ramah dan dibantu arahin pose juga jadi ga bingung pas foto. Hasilnya bagus, worth it banget pokoknya!',
    orderRank: ORDER_RANKS[3],
  },
  {
    _id: 'testimonial-sintha-karmila',
    _type: 'testimonial',
    name: 'Sintha Karmila Dewi, S.Pd.',
    occasion: 'Universitas Pendidikan Ganesha — Graduation, 2026',
    occasion_id: 'Universitas Pendidikan Ganesha — Wisuda, 2026',
    quote:
      'Such a fun shoot! They really helped guide every pose, and the assistant helped carry my things and fix my outfit so I never felt alone out there.',
    quote_id:
      'Seru bgt sihhh, kakaknya bantu bgt buat arahin gaya dan kak anggi juga bantuin aku bawa barang dan rapi2in jadi gaa ngerasa sendiri banget huhu.',
    orderRank: ORDER_RANKS[4],
  },
  {
    _id: 'testimonial-endah-puspitasari',
    _type: 'testimonial',
    name: 'Endah Puspitasari, S.E., M.M.',
    occasion: 'UNDIKNAS Denpasar — Graduation, 2026',
    occasion_id: 'UNDIKNAS Denpasar — Wisuda, 2026',
    quote:
      'Loved it so much! Super helpful and warm. I brought my parents along and they guided everyone with so much patience, down to every pose and graduation detail.',
    quote_id:
      'Sukak banget kak.. sangat helpfull and ramah sekalii.. aku bawa ortu diarahin dengan sabar.. semua pose dan atribut dibantu.. thankyou banget kak widi as fotographer and team..',
    orderRank: ORDER_RANKS[5],
  },
  {
    _id: 'testimonial-naomi-halim',
    _type: 'testimonial',
    name: 'Naomi Keiza Halim',
    occasion: 'IPB Internasional — Graduation, 2025',
    occasion_id: 'IPB Internasional — Wisuda, 2025',
    quote:
      'Loved the photoshoot so much! The photographer guided every pose really well, actually looked at my moodboard, and made every single one happen.',
    quote_id:
      'Sukaaakkk bangett sama sesi fotonyaa, fg pinter ngarahin, moodboardku diliat dan diwujudin semuaaa.',
    orderRank: ORDER_RANKS[6],
  },
  {
    _id: 'testimonial-bayu-mahendra',
    _type: 'testimonial',
    name: 'I Wayan Bayu Mahendra Putra, S.Tr.T.',
    occasion: 'Universitas Bali Internasional — Graduation, 2025',
    occasion_id: 'Universitas Bali Internasional — Wisuda, 2025',
    quote:
      'Honestly, this is my second time booking Kayana and they’re still just as good — wouldn’t be coming back if they weren’t.',
    quote_id:
      'Sumpahhh kedua kalinya pake jasa kayana memang sebagus itu, klo nggabagus nggamungkin booking lgi.',
    orderRank: ORDER_RANKS[7],
  },
  {
    _id: 'testimonial-felicia-amalia',
    _type: 'testimonial',
    name: 'Felicia Amalia Rajagukguk, S.Tr.Par.',
    occasion: 'PIB College — Graduation, 2026',
    occasion_id: 'PIB College — Wisuda, 2026',
    quote:
      'One of the most fun, detailed, creative, and everything a good photographer can have. Shout out to Kak Elsa and Kak Manda.',
    quote_id:
      'One of the most fun, detail, creative, and whatever a good photographer can have. Shout out to kak elsa and kak manda.',
    orderRank: ORDER_RANKS[8],
  },
]

function assertSchemaLimits(docs: TestimonialSeed[]) {
  for (const doc of docs) {
    if (doc.name.length > 40) throw new Error(`${doc._id}: name exceeds 40 chars (${doc.name.length})`)
    if (doc.occasion.length > 60) throw new Error(`${doc._id}: occasion exceeds 60 chars (${doc.occasion.length})`)
    if (doc.occasion_id.length > 60)
      throw new Error(`${doc._id}: occasion_id exceeds 60 chars (${doc.occasion_id.length})`)
    if (doc.quote.length > 220) throw new Error(`${doc._id}: quote exceeds 220 chars (${doc.quote.length})`)
    if (doc.quote_id.length > 220) throw new Error(`${doc._id}: quote_id exceeds 220 chars (${doc.quote_id.length})`)
  }
}

async function main() {
  assertSchemaLimits(TESTIMONIALS)

  const replace = process.argv.includes('--replace')
  const dryRun = process.argv.includes('--dry-run')

  let pending = TESTIMONIALS
  if (!replace) {
    const ids = TESTIMONIALS.map((d) => d._id)
    const existing = new Set(await client.fetch<string[]>('*[_id in $ids]._id', {ids}))
    pending = TESTIMONIALS.filter((d) => !existing.has(d._id))
  }

  if (pending.length === 0) {
    console.log('Nothing to seed.')
    return
  }

  if (dryRun) {
    console.log(
      `Dry run: would ${replace ? 'replace' : 'create'} ${pending.length} testimonials:\n` +
        pending.map((d) => `  - ${d._id} (${d.name} | ${d.occasion_id})`).join('\n'),
    )
    return
  }

  const transaction = client.transaction()
  for (const document of pending) {
    if (replace) transaction.createOrReplace(document)
    else transaction.createIfNotExists(document)
  }
  await transaction.commit()

  console.log(
    `${replace ? 'Replaced' : 'Seeded (missing only)'} ${pending.length} testimonials: ${pending.map((d) => d._id).join(', ')}`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
