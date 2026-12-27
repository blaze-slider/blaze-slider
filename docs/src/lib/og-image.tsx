import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const ogSize = { width: 1200, height: 630 };

const load = (path: string) => readFile(join(process.cwd(), path));
const fonts = 'node_modules/geist/dist/fonts/geist-sans';

/** The image shown when a page is shared: its title above a row of slides. */
export async function createOgImage(title: string, description: string) {
  const [mark, regular, medium] = await Promise.all([
    load('src/app/android-chrome-192x192.png'),
    load(`${fonts}/Geist-Regular.ttf`),
    load(`${fonts}/Geist-Medium.ttf`),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#f5f5f4',
        padding: '72px 0 0 84px',
        fontFamily: 'Geist',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img
        src={`data:image/png;base64,${mark.toString('base64')}`}
        width={96}
        height={96}
      />
      <div
        style={{
          marginTop: 44,
          fontSize: 80,
          fontWeight: 500,
          letterSpacing: '-0.03em',
          lineHeight: 1.1,
          color: '#1a1817',
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 14,
          paddingRight: 84,
          fontSize: 34,
          lineHeight: 1.35,
          color: '#635d58',
        }}
      >
        {description}
      </div>
      <div
        style={{ position: 'absolute', left: 84, top: 440, display: 'flex' }}
      >
        {[1, 2, 3, 4].map((slide) => (
          <div
            key={slide}
            style={{
              width: 330,
              height: 240,
              marginRight: 24,
              flexShrink: 0,
              display: 'flex',
              justifyContent: 'center',
              paddingTop: 70,
              borderRadius: 28,
              backgroundColor: '#fff',
              fontSize: 44,
              fontWeight: 500,
              color: '#716963',
            }}
          >
            {slide}
          </div>
        ))}
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: 'Geist', data: regular, weight: 400 },
        { name: 'Geist', data: medium, weight: 500 },
      ],
    }
  );
}
