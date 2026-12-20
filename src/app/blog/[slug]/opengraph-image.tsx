import { ImageResponse } from 'next/og';
import { getBlogPostBySlug } from '@/content/blog/posts';
import { SITE_NAME } from '@/lib/seo/metadata';

export const alt = `JavaScript Engineering Guide — ${SITE_NAME}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function BlogOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  const title = post?.title ?? 'JavaScript Engineering Guide';
  const category = post?.category ?? 'JavaScript';
  const reading = post ? `${post.readingMinutes} min read` : 'Deep Dive';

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
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              fontSize: '24px',
              color: '#2dd4bf',
              fontWeight: 700,
            }}
          >
            <div
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '4px',
                backgroundColor: '#0d9488',
              }}
            />
            <span>{SITE_NAME} · Blog</span>
          </div>
          <span
            style={{
              fontSize: '20px',
              color: '#94a3b8',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '6px 16px',
            }}
          >
            {category}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: '50px',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>
          {post?.metaDescription ? (
            <div
              style={{
                fontSize: '24px',
                color: '#94a3b8',
                lineHeight: 1.4,
                maxWidth: '1000px',
              }}
            >
              {post.metaDescription}
            </div>
          ) : null}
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
          <span>{reading} · Examples, Tables &amp; FAQs</span>
          <span style={{ color: '#2dd4bf' }}>/blog/{slug}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
