import { ImageResponse } from 'next/og';
import { getModuleForTopic, getStageForTopic, getTopicBySlug } from '@/config/curriculum';
import { SITE_NAME } from '@/lib/seo/metadata';

export const alt = 'JavaScript Lesson — Frontend Mastery Lab';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function LessonOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  const stage = topic ? getStageForTopic(topic.id) : undefined;
  const group = topic ? getModuleForTopic(topic.id) : undefined;

  const title = topic?.title ?? 'JavaScript Engineering Lesson';
  const summary =
    topic?.shortProblem ??
    'Interactive JavaScript documentation with live runnable code examples and runtime explanations.';
  const eyebrow =
    stage && group
      ? `${stage.stageLabel ?? `Stage ${stage.number}`} · ${group.title}`
      : 'JavaScript Documentation';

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
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '22px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#2dd4bf', fontWeight: 600 }}>
            <div
              style={{
                width: '14px',
                height: '14px',
                borderRadius: '3px',
                backgroundColor: '#2dd4bf',
              }}
            />
            <span>{SITE_NAME}</span>
          </div>
          <span style={{ color: '#94a3b8' }}>{eyebrow}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: '54px',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '24px',
              color: '#94a3b8',
              lineHeight: 1.4,
              maxWidth: '980px',
            }}
          >
            {summary.length > 170 ? `${summary.slice(0, 167)}...` : summary}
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
          <span>Live Runnable Code · Edge Cases · Practice Ladder</span>
          <span style={{ color: '#2dd4bf' }}>/javascript/{slug}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
