import type { PublicSidebarNav } from '@/types/nav';

export type NavIconKey =
  | 'dashboard'
  | 'learn'
  | 'daily'
  | 'feed'
  | 'bug-lab'
  | 'revision'
  | 'projects'
  | 'playground'
  | 'milestones'
  | 'settings';

export type WorkspaceSectionId =
  | 'overview'
  | 'learn'
  | 'practice'
  | 'projects'
  | 'playground'
  | 'progress'
  | 'settings';

export interface PrimaryNavItem {
  id: string;
  label: string;
  href: string;
  icon: NavIconKey;
  description: string;
  section: WorkspaceSectionId;
  matchPrefix?: string;
  exact?: boolean;
  badgeKey?: 'revisionDue';
}

export interface PrimaryNavGroup {
  id: string;
  label: string;
  items: PrimaryNavItem[];
}

export interface LearningPathRegistryItem {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  baseHref: string;
  status: 'available' | 'coming_soon';
}

export interface BreadcrumbSegment {
  label: string;
  href?: string;
}

export interface ResolvedWorkspaceRouteMeta {
  section: WorkspaceSectionId;
  title: string;
  breadcrumbs: BreadcrumbSegment[];
  showContextualPanel: boolean;
}

/**
 * Single source of truth for global workspace navigation rail.
 * Every destination maps to a real, working route.
 */
export const PRIMARY_NAV_GROUPS: PrimaryNavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        href: '/dashboard',
        icon: 'dashboard',
        description: 'Your learning overview, daily brainteaser, and telemetry.',
        section: 'overview',
        exact: true,
      },
    ],
  },
  {
    id: 'learn',
    label: 'Learn',
    items: [
      {
        id: 'javascript-docs',
        label: 'JavaScript',
        href: '/javascript',
        icon: 'learn',
        description: '9 stages, 21 concept groups, and 124 interactive lessons.',
        section: 'learn',
        matchPrefix: '/javascript',
      },
    ],
  },
  {
    id: 'practice',
    label: 'Practice',
    items: [
      {
        id: 'daily',
        label: 'Daily JS',
        href: '/daily',
        icon: 'daily',
        description: 'One fresh 60-second runtime brainteaser every day.',
        section: 'practice',
        matchPrefix: '/daily',
      },
      {
        id: 'feed',
        label: 'Quick Feed',
        href: '/feed',
        icon: 'feed',
        description: 'Rapid-fire code feed, 60-second Blitz, and Blitz reports.',
        section: 'practice',
        matchPrefix: '/feed',
      },
      {
        id: 'bug-lab',
        label: 'Bug Lab',
        href: '/bug-lab',
        icon: 'bug-lab',
        description: 'Debug real broken frontend widgets in a live sandbox.',
        section: 'practice',
        matchPrefix: '/bug-lab',
      },
      {
        id: 'revision',
        label: 'Revision',
        href: '/revision',
        icon: 'revision',
        description: 'Spaced repetition queue and personal mistakes log.',
        section: 'practice',
        matchPrefix: '/revision',
        badgeKey: 'revisionDue',
      },
    ],
  },
  {
    id: 'build',
    label: 'Build & Lab',
    items: [
      {
        id: 'projects',
        label: 'Real-World Builds',
        href: '/projects',
        icon: 'projects',
        description: '11 worker-tested utility builds like debounce & memoize.',
        section: 'projects',
        matchPrefix: '/projects',
      },
      {
        id: 'playground',
        label: 'Playground',
        href: '/playground',
        icon: 'playground',
        description: 'Isolated JavaScript Web Worker & live DOM sandbox.',
        section: 'playground',
        matchPrefix: '/playground',
      },
    ],
  },
  {
    id: 'progress',
    label: 'Progress',
    items: [
      {
        id: 'milestones',
        label: 'Milestones',
        href: '/milestones',
        icon: 'milestones',
        description: 'Stage 1–9 mastery badges and downloadable PNG skill card.',
        section: 'progress',
        matchPrefix: '/milestones',
      },
    ],
  },
];

export const ALL_PRIMARY_NAV_ITEMS: PrimaryNavItem[] =
  PRIMARY_NAV_GROUPS.flatMap((group) => group.items);

/**
 * Learning path registry prepared for future expansion (React, Next.js, TypeScript).
 * Non-available paths are clearly labeled and non-clickable.
 */
export const LEARNING_PATHS: LearningPathRegistryItem[] = [
  {
    id: 'javascript',
    title: 'JavaScript',
    shortLabel: 'JS',
    description: 'Language fundamentals, runtime internals, async & architecture.',
    baseHref: '/javascript',
    status: 'available',
  },
  {
    id: 'typescript',
    title: 'TypeScript',
    shortLabel: 'TS',
    description: 'Type systems, narrowing, generics, and type-safe patterns.',
    baseHref: '/typescript',
    status: 'coming_soon',
  },
  {
    id: 'react',
    title: 'React.js',
    shortLabel: 'React',
    description: 'Component architecture, reconciliation, hooks, and performance.',
    baseHref: '/react',
    status: 'coming_soon',
  },
  {
    id: 'nextjs',
    title: 'Next.js',
    shortLabel: 'Next',
    description: 'App Router, Server Components, caching, and production apps.',
    baseHref: '/nextjs',
    status: 'coming_soon',
  },
];

/**
 * Single source of truth for PublicNavbar (desktop + mobile synchronized).
 */
export const PUBLIC_NAV_LINKS = [
  { href: '/javascript', label: 'JavaScript Docs' },
  { href: '/blog', label: 'Blog' },
  { href: '/daily', label: 'Daily JS' },
  { href: '/feed', label: 'Quick Feed' },
  { href: '/bug-lab', label: 'Bug Lab' },
  { href: '/projects', label: 'Builds' },
  { href: '/features', label: 'Features' },
] as const;

export function isNavItemActive(pathname: string, item: PrimaryNavItem): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  const prefix = item.matchPrefix ?? item.href;
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Centralized route metadata & clickable breadcrumb resolver for every workspace route.
 * Eliminates hardcoded fallback strings like "Week 1 Roadmap".
 */
export function resolveWorkspaceRouteMeta(
  pathname: string,
  nav?: PublicSidebarNav | null
): ResolvedWorkspaceRouteMeta {
  if (pathname === '/dashboard') {
    return {
      section: 'overview',
      title: 'Learning Overview',
      breadcrumbs: [{ label: 'Dashboard' }],
      showContextualPanel: false,
    };
  }

  if (pathname === '/daily') {
    return {
      section: 'practice',
      title: 'Daily 60-Second JS',
      breadcrumbs: [
        { label: 'Practice', href: '/feed' },
        { label: 'Daily JS' },
      ],
      showContextualPanel: false,
    };
  }

  if (pathname === '/feed') {
    return {
      section: 'practice',
      title: 'Quick-Fire Code Feed & Blitz',
      breadcrumbs: [
        { label: 'Practice', href: '/daily' },
        { label: 'Quick Feed' },
      ],
      showContextualPanel: false,
    };
  }

  if (pathname === '/bug-lab') {
    return {
      section: 'practice',
      title: 'Live Bug Lab',
      breadcrumbs: [
        { label: 'Practice', href: '/feed' },
        { label: 'Bug Lab' },
      ],
      showContextualPanel: false,
    };
  }

  if (pathname === '/revision') {
    return {
      section: 'practice',
      title: 'Spaced Revision & Mistakes',
      breadcrumbs: [
        { label: 'Practice', href: '/feed' },
        { label: 'Revision' },
      ],
      showContextualPanel: false,
    };
  }

  if (pathname === '/playground') {
    return {
      section: 'playground',
      title: 'JavaScript & DOM Playground',
      breadcrumbs: [{ label: 'Playground' }],
      showContextualPanel: false,
    };
  }

  if (pathname === '/milestones') {
    return {
      section: 'progress',
      title: 'Mastery Milestones',
      breadcrumbs: [
        { label: 'Progress', href: '/dashboard' },
        { label: 'Milestones' },
      ],
      showContextualPanel: false,
    };
  }

  if (pathname === '/settings') {
    return {
      section: 'settings',
      title: 'Workspace Settings & Backup',
      breadcrumbs: [{ label: 'Settings' }],
      showContextualPanel: false,
    };
  }

  if (pathname === '/projects') {
    return {
      section: 'projects',
      title: 'Real-World Utility Builds',
      breadcrumbs: [{ label: 'Real-World Builds' }],
      showContextualPanel: false,
    };
  }

  if (pathname.startsWith('/projects/')) {
    const projectSlug = pathname.replace('/projects/', '').split('/')[0] ?? '';
    const readable = projectSlug
      .replace(/^rw-/, '')
      .split('-')
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ');
    return {
      section: 'projects',
      title: readable || 'Project Build',
      breadcrumbs: [
        { label: 'Real-World Builds', href: '/projects' },
        { label: readable || 'Project' },
      ],
      showContextualPanel: false,
    };
  }

  if (pathname === '/javascript') {
    return {
      section: 'learn',
      title: 'JavaScript Learning Path',
      breadcrumbs: [{ label: 'JavaScript' }],
      showContextualPanel: false,
    };
  }

  if (pathname.startsWith('/javascript/stages/')) {
    const stageSlug =
      pathname.replace('/javascript/stages/', '').split('/')[0] ?? '';
    const stage = nav?.weeks.find((w) => w.slug === stageSlug);
    const label = stage
      ? `${stage.stageLabel} · ${stage.title}`
      : stageSlug.replace('-', ' ').toUpperCase();
    return {
      section: 'learn',
      title: label,
      breadcrumbs: [
        { label: 'JavaScript', href: '/javascript' },
        { label },
      ],
      showContextualPanel: false,
    };
  }

  if (pathname.startsWith('/javascript/groups/')) {
    const groupSlug =
      pathname.replace('/javascript/groups/', '').split('/')[0] ?? '';
    const mod = nav?.modules.find((m) => m.id === groupSlug);
    const stage = nav?.weeks.find((w) =>
      w.modules.some((m) => m.id === groupSlug)
    );
    const breadcrumbs: BreadcrumbSegment[] = [
      { label: 'JavaScript', href: '/javascript' },
    ];
    if (stage) {
      breadcrumbs.push({
        label: stage.stageLabel ?? stage.title,
        href: `/javascript/stages/${stage.slug}`,
      });
    }
    breadcrumbs.push({ label: mod?.title ?? groupSlug });
    return {
      section: 'learn',
      title: mod?.title ?? 'Concept Group',
      breadcrumbs,
      showContextualPanel: false,
    };
  }

  if (pathname.startsWith('/javascript/')) {
    if (nav) {
      for (const week of nav.weeks) {
        for (const mod of week.modules) {
          const match = mod.topics.find((t) => t.href === pathname);
          if (match) {
            return {
              section: 'learn',
              title: match.sidebarLabel ?? match.title,
              breadcrumbs: [
                { label: 'JavaScript', href: '/javascript' },
                { label: mod.title, href: `/javascript/groups/${mod.id}` },
                { label: match.sidebarLabel ?? match.title },
              ],
              showContextualPanel: true,
            };
          }
        }
      }
    }
    const slug = pathname.replace('/javascript/', '').split('/')[0] ?? '';
    const readable = slug
      .split('-')
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ');
    return {
      section: 'learn',
      title: readable || 'JavaScript Lesson',
      breadcrumbs: [
        { label: 'JavaScript', href: '/javascript' },
        { label: readable || 'Lesson' },
      ],
      showContextualPanel: true,
    };
  }

  return {
    section: 'overview',
    title: 'Mastery Lab',
    breadcrumbs: [{ label: 'Workspace', href: '/dashboard' }],
    showContextualPanel: false,
  };
}
