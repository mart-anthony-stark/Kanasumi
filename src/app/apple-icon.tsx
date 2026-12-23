import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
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
          borderRadius: 40,
          color: '#FAF8F5',
          fontSize: 98,
          fontWeight: 800,
        }}
      >
        あ
      </div>
    ),
    {
      ...size,
    }
  );
}
