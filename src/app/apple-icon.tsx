import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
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
          backgroundColor: '#ffffff',
        }}
      >
        <svg width="156" height="156" viewBox="0 0 64 64" fill="none">
          <path
            d="M29.5 3.44a5 5 0 0 1 5 0l21.65 12.5a5 5 0 0 1 2.5 4.33v25a5 5 0 0 1-2.5 4.33L34.5 62.1a5 5 0 0 1-5 0L7.85 49.6a5 5 0 0 1-2.5-4.33v-25a5 5 0 0 1 2.5-4.33L29.5 3.44Z"
            fill="#0D9488"
          />
          <path
            d="M20.5 44.5V21.5L32 34.5L43.5 21.5V44.5"
            stroke="#FFFFFF"
            strokeWidth="6.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
