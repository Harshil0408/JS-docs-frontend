import { NextResponse } from 'next/server';
import {
  getAllTopics,
  getGroupHref,
  getModuleForTopic,
  getTopicHref,
  WEEKS,
} from '@/config/curriculum';
import { getTopicContentBundle } from '@/content';
import { ALL_REAL_WORLD_PROJECTS } from '@/content/projects';

interface SearchIndexDocument {
  id: string;
  kind: 'lesson' | 'group' | 'project';
  title: string;
  href: string;
  badge: string;
  concepts: string[];
  titleLower: string;
  conceptsLower: string;
  errorsLower: string;
  bodyText: string;
  bodyLower: string;
}

let cachedIndex: SearchIndexDocument[] | null = null;

function buildSearchIndex(): SearchIndexDocument[] {
  if (cachedIndex) return cachedIndex;

  const docs: SearchIndexDocument[] = [];

  for (const topic of getAllTopics()) {
    const mod = getModuleForTopic(topic.id);
    const bundle = getTopicContentBundle(topic.id);
    const guide = bundle?.guide;

    const errorParts: string[] = [];
    const bodyParts: string[] = [topic.shortProblem, topic.internalMechanism];

    if (guide) {
      if (guide.officialDefinition) {
        bodyParts.push(
          guide.officialDefinition.simpleExplanation,
          guide.officialDefinition.definition
        );
      }
      bodyParts.push(guide.problemSolved, ...guide.understanding, ...guide.howItWorks);
      for (const m of guide.commonMistakes) {
        errorParts.push(m.title, m.errorMessage ?? '', m.explanation);
        bodyParts.push(m.title, m.explanation, m.fix);
      }
      for (const ex of guide.practicalExamples) {
        bodyParts.push(ex.title, ex.context, ex.code, ex.output);
      }
      if (guide.story) {
        if (guide.story.mentalModel) {
          bodyParts.push(guide.story.mentalModel.summary, ...guide.story.mentalModel.paragraphs);
        }
        for (const p of guide.story.progression ?? []) {
          bodyParts.push(p.title, p.addsConcept, ...p.explanation, p.example.code);
        }
        for (const cm of guide.story.commonMistakes ?? []) {
          errorParts.push(cm.title, cm.whyItBreaks);
          bodyParts.push(cm.title, cm.whyItBreaks, cm.whyFixWorks);
        }
      }
    }

    const bodyText = bodyParts.filter(Boolean).join(' ').replace(/\s+/g, ' ');
    docs.push({
      id: topic.id,
      kind: 'lesson',
      title: topic.title,
      href: getTopicHref(topic),
      badge: mod?.code ?? 'JS',
      concepts: topic.concepts,
      titleLower: topic.title.toLowerCase(),
      conceptsLower: topic.concepts.join(' ').toLowerCase(),
      errorsLower: errorParts.join(' ').toLowerCase(),
      bodyText,
      bodyLower: bodyText.toLowerCase(),
    });
  }

  for (const stage of WEEKS) {
    for (const group of stage.modules) {
      const bodyText = `${group.title} ${group.description}`;
      docs.push({
        id: group.id,
        kind: 'group',
        title: `${group.title} (Group)`,
        href: getGroupHref(group.id),
        badge: group.code,
        concepts: [stage.title],
        titleLower: group.title.toLowerCase(),
        conceptsLower: stage.title.toLowerCase(),
        errorsLower: '',
        bodyText,
        bodyLower: bodyText.toLowerCase(),
      });
    }
  }

  for (const proj of ALL_REAL_WORLD_PROJECTS) {
    const bodyText = `${proj.realWorldProblem} ${proj.whyUseful}`;
    docs.push({
      id: proj.id,
      kind: 'project',
      title: proj.title,
      href: `/projects/${proj.id}`,
      badge: 'Build',
      concepts: ['Real-World Project'],
      titleLower: proj.title.toLowerCase(),
      conceptsLower: 'real-world project build',
      errorsLower: '',
      bodyText,
      bodyLower: bodyText.toLowerCase(),
    });
  }

  cachedIndex = docs;
  return docs;
}

function extractExcerpt(bodyText: string, queryLower: string): string {
  const idx = bodyText.toLowerCase().indexOf(queryLower);
  if (idx === -1) return bodyText.slice(0, 120);
  const start = Math.max(0, idx - 40);
  const end = Math.min(bodyText.length, idx + queryLower.length + 85);
  return `${start > 0 ? '…' : ''}${bodyText.slice(start, end).trim()}${end < bodyText.length ? '…' : ''}`;
}

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get('q') ?? '').trim();
  const docs = buildSearchIndex();

  if (!rawQuery) {
    return NextResponse.json({
      query: '',
      results: docs
        .filter((d) => d.kind === 'lesson')
        .slice(0, 15)
        .map((d) => ({
          id: d.id,
          kind: d.kind,
          title: d.title,
          href: d.href,
          badge: d.badge,
          concepts: d.concepts.slice(0, 3),
          excerpt: d.bodyText.slice(0, 110),
        })),
    });
  }

  const q = rawQuery.toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);

  const scored = [];
  for (const doc of docs) {
    let score = 0;
    if (doc.titleLower === q) score += 100;
    else if (doc.titleLower.includes(q)) score += 60;
    if (doc.conceptsLower.includes(q)) score += 35;
    if (doc.errorsLower.includes(q)) score += 30;
    if (doc.bodyLower.includes(q)) score += 18;

    if (score === 0 && tokens.length > 1) {
      const allMatch = tokens.every(
        (tok) =>
          doc.titleLower.includes(tok) ||
          doc.conceptsLower.includes(tok) ||
          doc.bodyLower.includes(tok)
      );
      if (allMatch) score += 14;
    }

    if (score > 0) {
      if (doc.kind === 'lesson') score += 5;
      scored.push({ doc, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  return NextResponse.json(
    {
      query: rawQuery,
      results: scored.slice(0, 20).map(({ doc }) => ({
        id: doc.id,
        kind: doc.kind,
        title: doc.title,
        href: doc.href,
        badge: doc.badge,
        concepts: doc.concepts.slice(0, 3),
        excerpt: extractExcerpt(doc.bodyText, q),
      })),
    },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  );
}
