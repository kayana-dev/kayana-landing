import type { Locale } from "next-intl";

/**
 * Stand-in photos for reviewing the layout. They fill sections that have no real photos yet,
 * on local and Vercel preview builds only, and each names the kind of photo that fits its slot.
 * Delete this file and public/dummy/ once the real photos are in the Studio.
 * Sources are CC0 (StockSnap, rawpixel, WordPress Photos) plus Kayana's own hero cutouts.
 */
export const SHOW_DUMMY_PHOTOS = process.env.VERCEL_ENV !== "production";

export type DummyPhoto = { src: string; width: number; height: number; hint: string };
type DummyCategory = Record<Locale, string>;

const portrait: DummyCategory = { en: "Portrait", id: "Potret" };
const ceremony: DummyCategory = { en: "Ceremony", id: "Upacara" };
const candid: DummyCategory = { en: "Candid", id: "Candid" };

const photo = (name: string, width: number, height: number, hint: string): DummyPhoto => ({
  src: `/dummy/${name}.jpg`,
  width,
  height,
  hint,
});

export const DUMMY_GALLERY: { photo: DummyPhoto; category: DummyCategory }[] = [
  { photo: photo("gallery-1", 1000, 1333, "Solo portrait, 3:4"), category: portrait },
  { photo: photo("gallery-2", 1000, 667, "Cap toss, 3:2"), category: candid },
  { photo: photo("gallery-3", 650, 867, "At the ceremony, 3:4"), category: ceremony },
  { photo: photo("gallery-4", 960, 640, "Close-up smile, 3:2"), category: candid },
  { photo: photo("gallery-5", 960, 1440, "Full outfit, 2:3"), category: portrait },
  { photo: photo("gallery-6", 1000, 667, "With friends, 3:2"), category: ceremony },
  { photo: photo("gallery-7", 1000, 1250, "Portrait with sash, 4:5"), category: portrait },
  { photo: photo("gallery-8", 692, 865, "Candid moment, 4:5"), category: candid },
  { photo: photo("gallery-9", 649, 865, "Whole group, 3:4"), category: ceremony },
];

export const DUMMY_STORY = [
  photo("story-1", 960, 640, "1. Getting ready, 3:2"),
  photo("story-2", 960, 1280, "2. Portrait on campus, 3:4"),
  photo("story-3", 480, 640, "3. With family, 3:4"),
  photo("story-4", 1000, 667, "4. Celebrating, 3:2"),
];

export const DUMMY_TEAM = [
  photo("team-1", 960, 640, "Team on location, 3:2"),
  photo("team-2", 480, 640, "Directing a pose, 3:4"),
  photo("team-3", 1000, 667, "Fixing makeup or toga, 3:2"),
  photo("team-4", 960, 640, "Photographer with client, 3:2"),
  photo("team-5", 866, 1155, "Camera and gear, 3:4"),
];

export const DUMMY_TITLES = {
  gallery: { en: "Recent graduates", id: "Wisudawan terbaru" },
  story: { en: "One session, start to finish", id: "Satu sesi, dari awal sampai akhir" },
  team: { en: "Behind the scenes", id: "Di balik layar" },
} satisfies Record<string, Record<Locale, string>>;
