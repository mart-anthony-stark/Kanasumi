import { ImageResponse } from 'next/og';

export function generateImageMetadata() {
  return [
    {
      contentType: 'image/png',
      size: { width: 192, height: 192 },
      id: '192',
    },
    {
      contentType: 'image/png',
      size: { width: 512, height: 512 },
      id: '512',
    },
  ];
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const resolvedId = await id;
  const size = resolvedId === '512' ? 512 : 192;
  const radius = Math.round(size * 0.22);
  const fontSize = Math.round(size * 0.54);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#E04F33',
          borderRadius: radius,
          color: '#FAF8F5',
          fontSize,
          fontWeight: 800,
        }}
      >
        あ
      </div>
    ),
    {
      width: size,
      height: size,
    }
  );
}
