import {
  getAllTopics,
  getGroupHref,
  getStageHref,
  getTopicHref,
  WEEKS,
} from '@/config/curriculum';
import { getAllBlogPosts } from '@/content/blog/posts';
import { ALL_REAL_WORLD_PROJECTS } from '@/content/projects';
import {
  buildLessonKeywords,
  buildLessonSeoTitle,
} from '@/lib/seo/lesson-seo';
import { stripMarkdownPlainText } from '@/lib/seo/metadata';

export type SearchIntentType =
  | 'informational'
  | 'commercial-investigation'
  | 'transactional'
  | 'navigational';

export type PageCategoryType =
  | 'homepage'
  | 'learning-hub'
  | 'stage-hub'
  | 'group-hub'
  | 'concept-lesson'
  | 'blog-hub'
  | 'blog-article'
  | 'projects-hub'
  | 'project-build'
  | 'practice-tool'
  | 'marketing'
  | 'legal';

export interface PageKeywordMapEntry {
  url: string;
  pageCategory: PageCategoryType;
  pageTitle: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  longTailModifiers: string[];
  semanticTerms: string[];
  questionKeywords: string[];
  searchIntent: SearchIntentType;
  businessRelevance: 'high' | 'medium' | 'low';
  conversionPotential: 'high' | 'medium' | 'low';
  /** External volume/KD metrics are never fabricated from source code. */
  searchVolume: string;
  keywordDifficulty: string;
  researchSource: string;
  researchDate: string;
  implementationStatus: 'optimized' | 'baseline-verified';
}

const RESEARCH_DATE = '2026-12-24';
const UNVERIFIED_METRIC = 'Unverified (connect GSC / Keyword Planner)';
const RESEARCH_SOURCE = 'Codebase functional audit + qualitative synonym/modifier expansion';

/**
 * Generates truthful, product-qualified modifier combinations for a JavaScript concept
 * (never claims unsupported features like paid certificates, mobile apps, or live React tracks).
 */
function buildConceptModifierCombos(
  conceptTitle: string,
  hasVisualizer: boolean
): {
  secondary: string[];
  longTail: string[];
  questions: string[];
} {
  const clean = stripMarkdownPlainText(conceptTitle)
    .replace(/\s*\([^)]*\)\s*/g, '')
    .trim();
  const lower = clean.toLowerCase();
  const hasJs = /javascript|\bjs\b|ecmascript/i.test(lower);
  const core = hasJs ? lower : `${lower} in javascript`;

  const secondary = [
    hasJs ? `${lower} examples` : `javascript ${lower} examples`,
    hasVisualizer
      ? `${core} visualizer`
      : `${core} tutorial`,
    `${core} explained`,
    `${core} common mistakes`,
  ];

  const longTail = [
    `${core} with output`,
    `${core} interactive practice`,
    `free ${core} guide online`,
    hasVisualizer
      ? `step by step ${core} execution`
      : `${core} for beginners`,
  ];

  const questions = [
    `what is ${core}`,
    `how does ${core} work`,
    `when to use ${core}`,
    `common mistakes with ${core}`,
  ];

  return { secondary, longTail, questions };
}

/**
 * Builds the complete, deduplicated global keyword-to-URL registry for every
 * indexable public route on Mastery Lab (197 routes).
 */
export function buildGlobalKeywordMap(): PageKeywordMapEntry[] {
  const entries: PageKeywordMapEntry[] = [];

  // 1. Core Static, Marketing, Practice & Legal Pages (13 pages)
  const staticPages: Array<Omit<PageKeywordMapEntry, 'searchVolume' | 'keywordDifficulty' | 'researchSource' | 'researchDate'>> = [
    {
      url: '/',
      pageCategory: 'homepage',
      pageTitle: 'Mastery Lab — Stop Memorizing Frontend. Start Understanding It.',
      primaryKeyword: 'interactive javascript learning platform free',
      secondaryKeywords: [
        'learn javascript interactively online',
        'javascript execution visualizer platform',
        'javascript coding practice free no signup',
        'understand javascript internals',
      ],
      longTailModifiers: [
        'free browser based javascript learning lab',
        'interactive javascript docs with code runner',
      ],
      semanticTerms: ['Web Worker sandbox', 'Call Stack visualizer', 'spaced recall', 'ECMAScript'],
      questionKeywords: [
        'is mastery lab free',
        'do i need an account to learn javascript',
        'best interactive way to learn javascript',
      ],
      searchIntent: 'commercial-investigation',
      businessRelevance: 'high',
      conversionPotential: 'high',
      implementationStatus: 'optimized',
    },
    {
      url: '/javascript',
      pageCategory: 'learning-hub',
      pageTitle: 'JavaScript Tutorial & Roadmap: 124 Interactive Lessons',
      primaryKeyword: 'javascript tutorial and roadmap interactive',
      secondaryKeywords: [
        'complete javascript curriculum online',
        'learn javascript from scratch free',
        'javascript fundamentals to advanced guide',
        'structured javascript learning path',
      ],
      longTailModifiers: [
        '9 stage javascript roadmap with practice',
        'interactive javascript documentation with examples',
      ],
      semanticTerms: ['stages', 'concept groups', 'ECMAScript', 'DOM APIs', 'async JavaScript'],
      questionKeywords: [
        'how to learn javascript step by step',
        'what topics are in a complete javascript roadmap',
      ],
      searchIntent: 'informational',
      businessRelevance: 'high',
      conversionPotential: 'high',
      implementationStatus: 'optimized',
    },
    {
      url: '/blog',
      pageCategory: 'blog-hub',
      pageTitle: 'JavaScript Engineering Blog — Deep Guides, Internals & Interview Prep',
      primaryKeyword: 'javascript engineering blog and deep guides',
      secondaryKeywords: [
        'javascript internals articles',
        'javascript interview output guides',
        'javascript debugging explanations',
      ],
      longTailModifiers: [
        'javascript tutorials with runnable playground examples',
        'javascript common mistakes explained',
      ],
      semanticTerms: ['hoisting', 'closures', 'Event Loop', 'Promises', 'debounce', 'prototypes'],
      questionKeywords: [
        'where to read deep javascript explanations',
        'javascript interview output prediction articles',
      ],
      searchIntent: 'informational',
      businessRelevance: 'high',
      conversionPotential: 'medium',
      implementationStatus: 'optimized',
    },
    {
      url: '/projects',
      pageCategory: 'projects-hub',
      pageTitle: 'Real-World JavaScript Projects & Utility Builds (11 Tested Labs)',
      primaryKeyword: 'real world javascript projects with automated tests',
      secondaryKeywords: [
        'javascript utility coding challenges',
        'frontend interview javascript builds',
        'hands on javascript engineering projects',
      ],
      longTailModifiers: [
        'implement debounce deep clone event emitter javascript',
        'browser tested javascript coding projects free',
      ],
      semanticTerms: ['Web Worker test suite', 'LRU memoizer', 'concurrency pool', 'retry backoff'],
      questionKeywords: [
        'what javascript projects prepare you for frontend interviews',
        'how to test javascript utility implementations online',
      ],
      searchIntent: 'commercial-investigation',
      businessRelevance: 'high',
      conversionPotential: 'high',
      implementationStatus: 'optimized',
    },
    {
      url: '/daily',
      pageCategory: 'practice-tool',
      pageTitle: 'Daily JavaScript Output Puzzle & 60-Second Brainteaser',
      primaryKeyword: 'daily javascript output puzzle online',
      secondaryKeywords: [
        'javascript brainteaser of the day',
        'predict javascript output daily practice',
        '60 second javascript challenge',
      ],
      longTailModifiers: [
        'free daily javascript quiz for developers',
        'short javascript coding puzzle for work breaks',
      ],
      semanticTerms: ['output prediction', 'Web Worker verification', 'runtime quirks'],
      questionKeywords: [
        'how to practice javascript in 2 minutes a day',
        'where to find daily javascript output puzzles',
      ],
      searchIntent: 'transactional',
      businessRelevance: 'high',
      conversionPotential: 'high',
      implementationStatus: 'optimized',
    },
    {
      url: '/feed',
      pageCategory: 'practice-tool',
      pageTitle: 'JavaScript Quick-Fire Practice & 60-Second Blitz Quiz',
      primaryKeyword: 'javascript quick fire quiz and 60 second blitz',
      secondaryKeywords: [
        'timed javascript quiz online free',
        'javascript spot the bug practice cards',
        'rapid javascript recall drill',
      ],
      longTailModifiers: [
        '60 second javascript output prediction test',
        'keyboard shortcut javascript mcq practice',
      ],
      semanticTerms: ['spaced review queue', 'weak spots', 'blitz report', 'output prediction'],
      questionKeywords: [
        'how to test javascript speed and accuracy',
        'free timed javascript practice quiz without login',
      ],
      searchIntent: 'transactional',
      businessRelevance: 'high',
      conversionPotential: 'high',
      implementationStatus: 'optimized',
    },
    {
      url: '/bug-lab',
      pageCategory: 'practice-tool',
      pageTitle: 'JavaScript Live Bug Lab: Debug Stale Closures & Async Widgets',
      primaryKeyword: 'interactive javascript debugging lab online',
      secondaryKeywords: [
        'fix broken javascript widgets practice',
        'frontend bug fixing exercises javascript',
        'debug stale closure and race condition lab',
      ],
      longTailModifiers: [
        'sandboxed iframe javascript bug fixing challenges',
        'practice debugging real frontend bugs free',
      ],
      semanticTerms: ['stale closure', 'debounce flood', 'shared mutation', 'async race condition'],
      questionKeywords: [
        'how to practice javascript debugging online',
        'real frontend bug scenarios to fix in browser',
      ],
      searchIntent: 'transactional',
      businessRelevance: 'high',
      conversionPotential: 'high',
      implementationStatus: 'optimized',
    },
    {
      url: '/features',
      pageCategory: 'marketing',
      pageTitle: 'Features & Engineering Workspace',
      primaryKeyword: 'mastery lab interactive javascript workspace features',
      secondaryKeywords: [
        'javascript execution visualizer tool',
        'browser web worker javascript runner',
        'spaced repetition javascript learning tool',
      ],
      longTailModifiers: ['free javascript learning tools without trackers'],
      semanticTerms: ['AST interpreter', 'Monaco Editor', 'Web Worker', 'spaced revision'],
      questionKeywords: ['what features does mastery lab include', 'how does mastery lab run javascript safely'],
      searchIntent: 'commercial-investigation',
      businessRelevance: 'medium',
      conversionPotential: 'medium',
      implementationStatus: 'optimized',
    },
    {
      url: '/about',
      pageCategory: 'marketing',
      pageTitle: 'About',
      primaryKeyword: 'about mastery lab javascript education philosophy',
      secondaryKeywords: ['understand javascript instead of memorizing', 'privacy first coding platform'],
      longTailModifiers: ['why mastery lab focuses on javascript internals'],
      semanticTerms: ['first principles', 'editorial accuracy', 'MDN', 'ECMA-262'],
      questionKeywords: ['who built mastery lab', 'why learn javascript internals'],
      searchIntent: 'navigational',
      businessRelevance: 'low',
      conversionPotential: 'low',
      implementationStatus: 'baseline-verified',
    },
    {
      url: '/contact',
      pageCategory: 'marketing',
      pageTitle: 'Contact & Grievance Intake',
      primaryKeyword: 'contact mastery lab support and grievance',
      secondaryKeywords: ['mastery lab feedback', 'privacy grievance intake'],
      longTailModifiers: [],
      semanticTerms: ['support', 'privacy rights', 'grievance'],
      questionKeywords: ['how to contact mastery lab'],
      searchIntent: 'navigational',
      businessRelevance: 'low',
      conversionPotential: 'low',
      implementationStatus: 'baseline-verified',
    },
    {
      url: '/privacy-policy',
      pageCategory: 'legal',
      pageTitle: 'Privacy Policy',
      primaryKeyword: 'mastery lab privacy policy zero trackers',
      secondaryKeywords: ['data export and deletion policy'],
      longTailModifiers: [],
      semanticTerms: ['privacy', 'zero third-party trackers', 'DPDP'],
      questionKeywords: ['does mastery lab track user data'],
      searchIntent: 'navigational',
      businessRelevance: 'low',
      conversionPotential: 'low',
      implementationStatus: 'baseline-verified',
    },
    {
      url: '/terms',
      pageCategory: 'legal',
      pageTitle: 'Terms of Service',
      primaryKeyword: 'mastery lab terms of service',
      secondaryKeywords: ['mastery lab usage terms'],
      longTailModifiers: [],
      semanticTerms: ['terms', 'acceptable use'],
      questionKeywords: [],
      searchIntent: 'navigational',
      businessRelevance: 'low',
      conversionPotential: 'low',
      implementationStatus: 'baseline-verified',
    },
    {
      url: '/cookie-policy',
      pageCategory: 'legal',
      pageTitle: 'Cookie Policy',
      primaryKeyword: 'mastery lab cookie policy essential cookies',
      secondaryKeywords: ['session cookie usage mastery lab'],
      longTailModifiers: [],
      semanticTerms: ['HttpOnly session cookie', 'zero advertising cookies'],
      questionKeywords: ['what cookies does mastery lab use'],
      searchIntent: 'navigational',
      businessRelevance: 'low',
      conversionPotential: 'low',
      implementationStatus: 'baseline-verified',
    },
    {
      url: '/privacy-rights',
      pageCategory: 'legal',
      pageTitle: 'Privacy Rights Portal',
      primaryKeyword: 'mastery lab data export and account deletion',
      secondaryKeywords: ['download learning progress json', 'delete mastery lab account'],
      longTailModifiers: [],
      semanticTerms: ['JSON export', 'consent preferences', 'account deletion'],
      questionKeywords: ['how to export or delete my mastery lab data'],
      searchIntent: 'navigational',
      businessRelevance: 'low',
      conversionPotential: 'low',
      implementationStatus: 'baseline-verified',
    },
  ];

  for (const item of staticPages) {
    entries.push({
      ...item,
      searchVolume: UNVERIFIED_METRIC,
      keywordDifficulty: UNVERIFIED_METRIC,
      researchSource: RESEARCH_SOURCE,
      researchDate: RESEARCH_DATE,
    });
  }

  // 2. 9 Stage Hubs
  for (const stage of WEEKS) {
    const cleanTitle = stripMarkdownPlainText(stage.title);
    const hasJs = /javascript|\bjs\b/i.test(cleanTitle);
    entries.push({
      url: getStageHref(stage.slug),
      pageCategory: 'stage-hub',
      pageTitle: hasJs
        ? `${cleanTitle}: Complete Guide & Capstone`
        : `${cleanTitle} in JavaScript: Complete Guide & Capstone`,
      primaryKeyword: `${cleanTitle.toLowerCase()} javascript stage guide`,
      secondaryKeywords: stage.modules.map((m) => `${m.title.toLowerCase()} javascript`),
      longTailModifiers: [
        `learn ${cleanTitle.toLowerCase()} with examples`,
        `${cleanTitle.toLowerCase()} capstone challenge`,
      ],
      semanticTerms: stage.modules.map((m) => m.title),
      questionKeywords: [
        `what does ${cleanTitle.toLowerCase()} cover in javascript`,
        `how to practice ${cleanTitle.toLowerCase()}`,
      ],
      searchIntent: 'informational',
      businessRelevance: 'high',
      conversionPotential: 'medium',
      searchVolume: UNVERIFIED_METRIC,
      keywordDifficulty: UNVERIFIED_METRIC,
      researchSource: RESEARCH_SOURCE,
      researchDate: RESEARCH_DATE,
      implementationStatus: 'optimized',
    });
  }

  // 3. 21 Concept Group Hubs
  for (const stage of WEEKS) {
    for (const group of stage.modules) {
      const cleanTitle = stripMarkdownPlainText(group.title);
      const hasJs = /javascript|\bjs\b/i.test(cleanTitle);
      entries.push({
        url: getGroupHref(group.id),
        pageCategory: 'group-hub',
        pageTitle: hasJs
          ? `${cleanTitle}: Complete Learning Guide`
          : `${cleanTitle} in JavaScript: Concepts, Examples & Practice`,
        primaryKeyword: `${cleanTitle.toLowerCase()} javascript learning guide`,
        secondaryKeywords: group.topics
          .slice(0, 5)
          .map((t) => `${t.title.toLowerCase()} javascript`),
        longTailModifiers: [
          `${cleanTitle.toLowerCase()} examples and exercises`,
          `${cleanTitle.toLowerCase()} lessons online free`,
        ],
        semanticTerms: group.topics.flatMap((t) => t.concepts).slice(0, 8),
        questionKeywords: [
          `what topics are in ${cleanTitle.toLowerCase()}`,
          `how to master ${cleanTitle.toLowerCase()} in javascript`,
        ],
        searchIntent: 'informational',
        businessRelevance: 'high',
        conversionPotential: 'medium',
        searchVolume: UNVERIFIED_METRIC,
        keywordDifficulty: UNVERIFIED_METRIC,
        researchSource: RESEARCH_SOURCE,
        researchDate: RESEARCH_DATE,
        implementationStatus: 'optimized',
      });
    }
  }

  // 4. 124 JavaScript Concept Lessons
  for (const topic of getAllTopics()) {
    const seoTitle = buildLessonSeoTitle(topic);
    const combos = buildConceptModifierCombos(topic.title, Boolean(topic.labKind));
    const kwList = buildLessonKeywords(topic);
    entries.push({
      url: getTopicHref(topic),
      pageCategory: 'concept-lesson',
      pageTitle: seoTitle,
      primaryKeyword: `${stripMarkdownPlainText(topic.title).toLowerCase()} javascript lesson`,
      secondaryKeywords: Array.from(new Set([...kwList.slice(0, 4), ...combos.secondary])).slice(0, 6),
      longTailModifiers: combos.longTail,
      semanticTerms: topic.concepts,
      questionKeywords: combos.questions,
      searchIntent: 'informational',
      businessRelevance: 'high',
      conversionPotential: 'high',
      searchVolume: UNVERIFIED_METRIC,
      keywordDifficulty: UNVERIFIED_METRIC,
      researchSource: RESEARCH_SOURCE,
      researchDate: RESEARCH_DATE,
      implementationStatus: 'optimized',
    });
  }

  // 5. 18 Blog Articles
  for (const post of getAllBlogPosts()) {
    entries.push({
      url: `/blog/${post.slug}`,
      pageCategory: 'blog-article',
      pageTitle: post.seoTitle,
      primaryKeyword: post.keywords[0] ?? post.slug.replace(/-/g, ' '),
      secondaryKeywords: post.keywords.slice(1),
      longTailModifiers: [
        `${post.category.toLowerCase()} javascript guide`,
        'runnable javascript playground examples',
      ],
      semanticTerms: post.relatedLessonSlugs.map((s) => s.replace(/-/g, ' ')),
      questionKeywords: post.faqs.map((f) => f.question),
      searchIntent: 'informational',
      businessRelevance: 'high',
      conversionPotential: 'high',
      searchVolume: UNVERIFIED_METRIC,
      keywordDifficulty: UNVERIFIED_METRIC,
      researchSource: RESEARCH_SOURCE,
      researchDate: RESEARCH_DATE,
      implementationStatus: 'optimized',
    });
  }

  // 6. 11 Real-World Projects
  for (const proj of ALL_REAL_WORLD_PROJECTS) {
    const cleanTitle = stripMarkdownPlainText(proj.title);
    entries.push({
      url: `/projects/${proj.id}`,
      pageCategory: 'project-build',
      pageTitle: `${cleanTitle}: JavaScript Implementation & Tests`,
      primaryKeyword: `implement ${cleanTitle.toLowerCase()} in javascript`,
      secondaryKeywords: [
        `${cleanTitle.toLowerCase()} javascript tutorial`,
        `${cleanTitle.toLowerCase()} interview coding challenge`,
        `${cleanTitle.toLowerCase()} unit tests javascript`,
      ],
      longTailModifiers: [
        `build ${cleanTitle.toLowerCase()} from scratch javascript`,
        `${cleanTitle.toLowerCase()} edge cases javascript`,
      ],
      semanticTerms: ['Web Worker tests', proj.difficulty, 'edge cases', 'production utility'],
      questionKeywords: [
        `how to implement ${cleanTitle.toLowerCase()} in javascript`,
        `what edge cases matter in ${cleanTitle.toLowerCase()}`,
      ],
      searchIntent: 'transactional',
      businessRelevance: 'high',
      conversionPotential: 'high',
      searchVolume: UNVERIFIED_METRIC,
      keywordDifficulty: UNVERIFIED_METRIC,
      researchSource: RESEARCH_SOURCE,
      researchDate: RESEARCH_DATE,
      implementationStatus: 'optimized',
    });
  }

  return entries;
}
