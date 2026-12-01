import { describe, expect, it } from 'vitest';
import type { CmsImage } from '@/components/media/SanityImage';
import { oracleRoomPhoto, withOraclePagePhotos } from './oracle-photos';

describe('oracle room photos', () => {
  it('puts the cream bedroom on Opal and the curtain bedroom on Pearl', () => {
    expect(oracleRoomPhoto('Opal')?.src).toBe('/oracle/room-opal.jpg');
    expect(oracleRoomPhoto('Pearl')?.src).toBe('/oracle/room-pearl.jpg');
    expect(oracleRoomPhoto('Ivory')?.src).toBe('/oracle/room-ivory.jpg');
    const rooms: Array<{ name: string; image: CmsImage | null }> = [
      { name: 'Opal', image: null },
      { name: 'Pearl', image: null },
      { name: 'Ivory', image: null },
    ];
    const residence = withOraclePagePhotos({ rooms });
    expect(residence.rooms?.[0]?.image?.asset?.url).toBe('/oracle/room-opal.jpg');
    expect(residence.rooms?.[1]?.image?.asset?.url).toBe('/oracle/room-pearl.jpg');
    expect(residence.rooms?.[2]?.image?.asset?.url).toBe('/oracle/room-ivory.jpg');
  });
});
