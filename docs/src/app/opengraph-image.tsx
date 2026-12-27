import { createOgImage, ogSize } from '@/lib/og-image';

export const alt = 'Blaze Slider';
export const size = ogSize;
export const contentType = 'image/png';

export default function Image() {
  return createOgImage(
    'Blaze Slider',
    'A fast, lightweight carousel with zero layout shifts'
  );
}
