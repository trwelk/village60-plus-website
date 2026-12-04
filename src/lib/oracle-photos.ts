import type { CmsImage } from '@/components/media/SanityImage';
import { sitePhoto } from '@/lib/site-photo';

type Shot = { src: string; alt: string };

export const ORACLE_HERO: Shot = {
  src: '/oracle/hero.jpg',
  alt: 'Oracle at Pepiliyana, with the residence frontage and tropical garden',
};

export const ORACLE_INDEPENDENCE: Shot = {
  src: '/oracle/exterior.jpg',
  alt: 'Oracle at Pepiliyana by day, with the carport and landscaped front garden',
};

/** Gallery order for hero, day-in-pictures sections, room strip, and everyday backdrop. */
export const ORACLE_GALLERY_SCENES: Shot[] = [
  { src: '/oracle/room-jade.jpg', alt: 'The Jade room at Oracle, with a green coverlet and a wooden bed' },
  { src: '/oracle/lounge.jpg', alt: 'The shared lounge and dining room at Oracle' },
  { src: '/oracle/sitting.jpg', alt: 'A quiet sitting area with upholstered chairs at Oracle' },
  { src: '/oracle/courtyard.jpg', alt: 'The planted courtyard at Oracle, with pool and balconied wings' },
  { src: '/oracle/kitchen.jpg', alt: 'The kitchen at Oracle with wood cabinetry and a central island' },
  { src: '/oracle/entrance.jpg', alt: 'The main entrance to Oracle with balconied upper floor and palm planting' },
];

const ORACLE_ROOM_ORDER = [
  'Jade',
  'Onyx',
  'Ruby',
  'Ivory',
  'Coral',
  'Pearl',
  'Amber',
  'Sapphire',
  'Opal',
  'Emerald',
] as const;

const ORACLE_ROOM_PHOTOS: Partial<Record<(typeof ORACLE_ROOM_ORDER)[number], Shot>> = {
  Jade: { src: '/oracle/room-jade.jpg', alt: 'The Jade room at Oracle' },
  Onyx: { src: '/oracle/room-onyx.jpg', alt: 'The Onyx room at Oracle' },
  Ruby: { src: '/oracle/room-ruby.jpg', alt: 'The Ruby room at Oracle' },
  Ivory: { src: '/oracle/room-ivory.jpg', alt: 'The Ivory room at Oracle' },
  Coral: { src: '/oracle/room-coral.jpg', alt: 'The Coral room at Oracle' },
  Pearl: { src: '/oracle/room-pearl.jpg', alt: 'The Pearl room at Oracle' },
  Amber: { src: '/oracle/room-amber.jpg', alt: 'The Amber room at Oracle' },
  Sapphire: { src: '/oracle/room-sapphire.jpg', alt: 'The Sapphire room at Oracle' },
  Opal: { src: '/oracle/room-opal.jpg', alt: 'The Opal room at Oracle' },
  Emerald: { src: '/oracle/room-emerald.jpg', alt: 'The Emerald room at Oracle' },
};

export function oracleRoomPhoto(name: string): Shot | null {
  return ORACLE_ROOM_PHOTOS[name as keyof typeof ORACLE_ROOM_PHOTOS] ?? null;
}

export const ORACLE_STORY: Shot = {
  src: '/oracle/room-coral.jpg',
  alt: 'The Coral room at Oracle',
};

/** Home page (`/`) full-bleed hero. */
export const ORACLE_HOME_PAGE_HERO: Shot = {
  src: '/home/lawn.jpg',
  alt: 'Residents on the lawn of a white house with a green tiled roof',
};

/** Home spotlight only. Order is the large frame, then the overlapping frame. */
export const ORACLE_SPOTLIGHT_PHOTOS: Shot[] = [
  {
    src: '/oracle/spotlight-lawn.jpg',
    alt: 'Oracle at Pepiliyana, the cream residence and tropical lawn',
  },
  {
    src: '/oracle/spotlight-court.jpg',
    alt: 'The entrance court at Oracle, with the balcony and a royal palm',
  },
];

export const ORACLE_INDEPENDENT_LIVING: Shot = {
  src: '/oracle/sitting.jpg',
  alt: 'A quiet sitting area with upholstered chairs at Oracle',
};

export const ORACLE_RESIDENTIAL_CARE: Shot = {
  src: '/oracle/bedroom.jpg',
  alt: 'A private bedroom at Oracle with curtains and a tufted headboard',
};

export const ORACLE_HOMES_TILES: ReadonlyArray<Shot & { caption: string }> = [
  { src: '/oracle/bedroom.jpg', alt: 'A private bedroom at Oracle with curtains and a tufted headboard', caption: 'Ten unique rooms' },
  { src: '/oracle/lounge.jpg', alt: 'The shared lounge and dining room at Oracle', caption: 'Elegant shared spaces' },
  { src: '/oracle/courtyard.jpg', alt: 'The planted courtyard at Oracle, with pool and balconied wings', caption: 'Private and peaceful' },
  { src: '/oracle/sitting.jpg', alt: 'A quiet sitting area with upholstered chairs at Oracle', caption: 'Independent living' },
];

export const ORACLE_LIFE_PHOTOS: Array<{ src: string; alt: string; caption: string }> = [
  { src: '/oracle/lounge.jpg', alt: 'The shared lounge and dining room at Oracle', caption: 'The lounge' },
  { src: '/oracle/kitchen.jpg', alt: 'The kitchen at Oracle with wood cabinetry and a central island', caption: 'The kitchen' },
  { src: '/oracle/verandah.jpg', alt: 'The covered verandah at Oracle, along the lawn and flower border', caption: 'The verandah' },
  { src: '/oracle/dining.jpg', alt: 'The dining room at Oracle, with a glass table set for six', caption: 'The dining room' },
  { src: '/oracle/spotlight-lawn.jpg', alt: 'House 1 at Oracle, the cream residence and tropical lawn', caption: 'House 1' },
  { src: '/oracle/spotlight-court.jpg', alt: 'House 2 at Oracle, the entrance court with the balcony and a royal palm', caption: 'House 2' },
  { src: '/oracle/quiet-corner.jpg', alt: 'A quiet reading corner at Oracle', caption: 'A quiet corner' },
  { src: '/oracle/bedroom.jpg', alt: 'A private bedroom at Oracle with curtains and a tufted headboard', caption: 'Your own room' },
];

type WithPhotos = {
  slug?: string | null;
  heroImage?: CmsImage | null;
  gallery?: Array<CmsImage | null> | null;
  rooms?: Array<{ name?: string | null; image?: CmsImage | null } | null> | null;
};

/** Real Oracle photography for the dedicated page only. */
export function withOraclePagePhotos<T extends WithPhotos>(residence: T): T {
  const gallery = ORACLE_GALLERY_SCENES.map((photo) => sitePhoto(photo.src, photo.alt));
  return {
    ...residence,
    heroImage: sitePhoto(ORACLE_HERO.src, ORACLE_HERO.alt),
    gallery,
    rooms: residence.rooms?.map((room) => {
      if (!room?.name) return room;
      const photo = ORACLE_ROOM_PHOTOS[room.name as keyof typeof ORACLE_ROOM_PHOTOS];
      if (!photo) return { ...room, image: null };
      return { ...room, image: sitePhoto(photo.src, photo.alt) };
    }),
  };
}