import { ImageResponse } from 'next/og';
import { SITE_NAME } from '@/lib/seo/metadata';

export const alt = `${SITE_NAME} — Interactive JavaScript Engineering Documentation`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0b0f14',
          color: '#f8fafc',
          padding: '64px',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            fontSize: '24px',
            color: '#2dd4bf',
            fontWeight: 600,
          }}
        >
          <div
            style={{
              width: '16px',
              height: '16px',
              borderRadius: '4px',
              backgroundColor: '#2dd4bf',
            }}
          />
          <span>{SITE_NAME}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: '60px',
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
            }}
          >
            Stop Memorizing Frontend. Start Understanding It.
          </div>
          <div
            style={{
              fontSize: '26px',
              color: '#94a3b8',
              lineHeight: 1.4,
              maxWidth: '960px',
            }}
          >
            124 interactive JavaScript lessons with live Web Worker code
            examples, runtime visualizers, and verified engineering builds.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '20px',
            color: '#64748b',
            borderTop: '1px solid #1e293b',
            paddingTop: '24px',
          }}
        >
          <span>9 Stages · 21 Concept Groups · 124 Lessons</span>
          <span style={{ color: '#2dd4bf' }}>/javascript</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
