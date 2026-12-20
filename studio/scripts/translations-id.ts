/** Draft Indonesian copy, keyed by the English text it translates. Needs a native review. */

export type Json = {[key: string]: unknown}

/** In headlines, *asterisks* mark the italic accent. Keys never contain them. */
const DRAFTS: Record<string, string> = {
  // Site settings
  'Book a Session': 'Pesan Sesi',
  'Kayana Moment — Graduation Photography Agency': 'Kayana Moment — Jasa Fotografi Wisuda',
  'We make your Graduation effortlessly captured. Professional graduation photography, portraits, and event coverage.':
    'Abadikan momen wisudamu tanpa repot. Fotografi wisuda profesional, potret, dan dokumentasi acara.',

  // Hero
  'We make your graduation effortlessly captured.': 'Abadikan wisudamu *tanpa repot*.',
  'Graduation photography in Bali': 'Fotografi wisuda di Bali',
  'A Symphony of Toques': 'Simfoni Toga',
  'Last Bell, First Chapter': 'Akhir Kuliah, Awal Cerita',
  'Graduate holding cap': 'Wisudawati memegang topi toga',
  'Graduate in red kebaya': 'Wisudawati berkebaya merah',
  'Graduate in black kebaya with sash': 'Wisudawati berkebaya hitam dengan selempang',

  // About
  'About Us': 'Tentang Kami',
  'Graduation sessions captured across Bali': 'Sesi wisuda yang kami abadikan di seluruh Bali',
  'Universities and campuses represented': 'Universitas dan kampus asal klien kami',
  'Sessions delivered with care and heart': 'Sesi dikerjakan sepenuh hati',
  'Why It Matters': 'Mengapa Ini Berarti',
  'They’ve already crossed the stage, held their scrolls, and smiled for the last time as students. Their moments are captured beautifully, forever. Now it’s your turn.':
    'Mereka sudah melangkah di panggung, menggenggam ijazah, dan tersenyum untuk terakhir kalinya sebagai mahasiswa. Momen mereka terabadikan dengan *indah*, selamanya. Kini giliranmu.',

  // Our work
  'Our Work': 'Karya Kami',
  'The artistry behind a portfolio of timeless photographs': 'Seni di balik foto-foto yang *tak lekang waktu*',
  'A visual journey through graduation moments captured with creativity and precision — each frame preserving the weight of the day.':
    'Perjalanan visual lewat momen wisuda yang diabadikan dengan kreatif dan teliti. Setiap bingkai menyimpan makna hari itu.',
  'Explore more': 'Lihat lainnya',
  Ceremony: 'Upacara',
  Portrait: 'Potret',
  Candid: 'Candid',
  'Golden Hour Ceremonies': 'Upacara di Kala Senja',
  'A Robe’s Serene Silhouette': 'Siluet Toga yang Tenang',
  'Moments Framed in Joy': 'Momen dalam Bingkai Bahagia',
  'The Last Bell, First Chapter': 'Akhir Kuliah, Awal Cerita',

  // Why us
  'Why Us': 'Mengapa Kami',
  'The moments that mark the end of one chapter, and the beginning of everything.':
    'Momen yang menutup satu *babak*, dan mengawali segalanya.',
  'Your graduation only happens once. The nerves, the laughter, the quiet pride in your parents’ eyes — these are the details that disappear fastest. A professional session doesn’t just give you photos. It gives you a way back to exactly how this day felt, for the rest of your life.':
    'Wisuda hanya terjadi sekali. Rasa gugup, tawa, dan bangga di mata orang tuamu adalah detail yang paling cepat hilang. Sesi profesional tidak hanya memberimu foto, tetapi juga jalan untuk kembali merasakan hari itu, seumur hidupmu.',
  'Let’s capture it': 'Ayo abadikan',

  // Photo selection + albums
  'Pick your favourites, no list needed.': 'Pilih fotomu, *tanpa mencatat*.',
  'Soon you’ll choose your photos straight from your online gallery. Tap the ones you love and send them to us in one go, with no file numbers to type out.':
    'Sebentar lagi kamu bisa memilih foto langsung dari galeri online. Ketuk foto favoritmu lalu kirim sekaligus, tanpa perlu mengetik nomor file satu per satu.',
  'Your day, bound.': 'Harimu, dalam satu *album*.',
  'Your favourite frames, printed and bound in a square album with your photo on the cover. Order one after your session.':
    'Foto favoritmu, dicetak dan dijilid dalam album persegi dengan fotomu di sampulnya. Pesan setelah sesi fotomu.',
  'Order an album': 'Pesan album',
  'Design your album online yourself, page by page.': 'Susun albummu sendiri secara online, halaman demi halaman.',

  // Testimonials
  'What They Say': 'Kata Mereka',
  'Kind words.': 'Kata-kata *hangat*.',
  'Every session leaves a story. Here are a few.': 'Setiap sesi meninggalkan cerita. Ini beberapa di antaranya.',
  'Kayana Moment captured everything I didn’t know I needed. The candid shots between the formal ones are my absolute favorites.':
    'Kayana Moment menangkap semua yang tidak kusadari kubutuhkan. Foto candid di sela foto formal adalah favoritku.',
  'I was nervous in front of the camera but they made it feel completely natural. Every photo tells a real story.':
    'Aku gugup di depan kamera, tetapi mereka membuatnya terasa alami. Setiap foto menceritakan kisah yang nyata.',
  'The golden hour session was beyond anything I imagined. I still get emotional looking at the photos.':
    'Sesi golden hour-nya jauh melampaui bayanganku. Aku masih terharu setiap melihat fotonya.',
  'Professional, warm, and incredibly talented. Our whole family cried when we saw the final gallery.':
    'Profesional, hangat, dan sangat berbakat. Sekeluarga menangis saat melihat galeri akhirnya.',
  'Worth every penny. These photos will be on our walls forever. Kayana Moment truly understands the emotion of the day.':
    'Sepadan dengan harganya. Foto-foto ini akan selamanya terpajang di dinding kami. Kayana Moment sungguh memahami emosi hari itu.',
  'Universitas Indonesia — Class of 2024': 'Universitas Indonesia — Lulusan 2024',
  'ITB Graduation — Engineering Faculty': 'Wisuda ITB — Fakultas Teknik',
  'UGM — Faculty of Medicine, 2023': 'UGM — Fakultas Kedokteran, 2023',
  'Family Session — Wisuda IPB 2024': 'Sesi Keluarga — Wisuda IPB 2024',
  'Universitas Brawijaya — Class of 2024': 'Universitas Brawijaya — Lulusan 2024',

  // One last thing + contact
  'One Last Thing': 'Satu Hal Lagi',
  'Don’t let this moment pass without a frame.': 'Jangan biarkan momen ini berlalu tanpa *bingkai*.',
  'Years from now, you won’t remember the stress of the thesis or the chaos of the ceremony. You’ll remember how it felt to finally be done — and we’ll make sure you can see it.':
    'Bertahun-tahun lagi, kamu tidak akan mengingat penatnya skripsi atau riuhnya upacara. Kamu akan mengingat rasanya saat semua akhirnya selesai, dan kami pastikan kamu bisa melihatnya kembali.',
  'No commitment. Just a conversation.': 'Tanpa komitmen. Cukup ngobrol dulu.',
  'Contact Us': 'Kontak',
  'Book your graduation session.': 'Pesan sesi *wisudamu*.',
}

/** Fields that have an `_id` twin in the schema (`localized` in schemaTypes/helpers.ts). */
const FIELDS = new Set([
  'alt', 'blurb', 'body', 'bookingLabel', 'ctaLabel', 'description', 'eyebrow', 'headline',
  'label', 'makerNote', 'note', 'occasion', 'quote', 'quoteEyebrow', 'subline', 'title',
])

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isBlocks = (value: unknown): value is Json[] =>
  Array.isArray(value) && isObject(value[0]) && value[0]._type === 'block'

const blockText = (blocks: Json[]) =>
  blocks.map((block) => (block.children as {text?: string}[]).map((span) => span.text ?? '').join('')).join('\n')

function headline(draft: string) {
  return [
    {
      _type: 'block',
      _key: 'id',
      style: 'normal',
      markDefs: [],
      children: draft
        .split('*')
        .map((text, i) => ({_type: 'span', _key: `id${i}`, text, marks: i % 2 ? ['em'] : []}))
        .filter((span) => span.text),
    },
  ]
}

/** The patch that fills a document's empty Indonesian fields, and the ones without a draft. */
export function translateDocument(document: Json) {
  const set: Json = {}
  const untranslated: string[] = []

  const visit = (node: Json, path: string) => {
    for (const [field, value] of Object.entries(node)) {
      if (field.startsWith('_')) continue
      const at = path ? `${path}.${field}` : field
      const blocks = isBlocks(value)

      if (FIELDS.has(field) && (blocks || typeof value === 'string')) {
        const twin = node[`${field}_id`]
        if (!value || (Array.isArray(twin) ? twin.length : twin)) continue
        const draft = DRAFTS[(blocks ? blockText(value) : value).trim()]
        if (draft) set[`${at}_id`] = blocks ? headline(draft) : draft
        else untranslated.push(at)
      } else if (Array.isArray(value) && !field.endsWith('_id')) {
        for (const item of value) if (isObject(item) && item._key) visit(item, `${at}[_key=="${item._key}"]`)
      } else if (isObject(value)) {
        visit(value, at)
      }
    }
  }

  visit(document, '')
  return {set, untranslated}
}
