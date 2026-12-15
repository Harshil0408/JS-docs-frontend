import { describe, expect, it } from 'vitest';
import {
  ALL_PRIMARY_NAV_ITEMS,
  isNavItemActive,
  LEARNING_PATHS,
  PUBLIC_NAV_LINKS,
  resolveWorkspaceRouteMeta,
} from '@/config/navigation';

describe('Centralized Navigation Config & Breadcrumb Resolver', () => {
  it('resolves accurate breadcrumbs and contextual panel visibility for all workspace routes', () => {
    const cases: Array<{
      path: string;
      expectedLastLabel: string;
      expectedContextPanel: boolean;
    }> = [
      { path: '/dashboard', expectedLastLabel: 'Dashboard', expectedContextPanel: false },
      { path: '/daily', expectedLastLabel: 'Daily JS', expectedContextPanel: false },
      { path: '/feed', expectedLastLabel: 'Quick Feed', expectedContextPanel: false },
      { path: '/bug-lab', expectedLastLabel: 'Bug Lab', expectedContextPanel: false },
      { path: '/revision', expectedLastLabel: 'Revision', expectedContextPanel: false },
      { path: '/playground', expectedLastLabel: 'Playground', expectedContextPanel: false },
      { path: '/milestones', expectedLastLabel: 'Milestones', expectedContextPanel: false },
      { path: '/settings', expectedLastLabel: 'Settings', expectedContextPanel: false },
      { path: '/projects', expectedLastLabel: 'Real-World Builds', expectedContextPanel: false },
      { path: '/javascript', expectedLastLabel: 'JavaScript', expectedContextPanel: false },
      {
        path: '/javascript/closures-lexical-env',
        expectedLastLabel: 'Closures Lexical Env',
        expectedContextPanel: true,
      },
    ];

    for (const tc of cases) {
      const meta = resolveWorkspaceRouteMeta(tc.path);
      const last = meta.breadcrumbs[meta.breadcrumbs.length - 1];
      expect(last?.label).toBe(tc.expectedLastLabel);
      expect(meta.showContextualPanel).toBe(tc.expectedContextPanel);
      expect(meta.title).not.toContain('Week 1 Roadmap');
    }
  });

  it('matches active primary navigation items accurately', () => {
    const jsItem = ALL_PRIMARY_NAV_ITEMS.find((i) => i.id === 'javascript-docs')!;
    expect(isNavItemActive('/javascript', jsItem)).toBe(true);
    expect(isNavItemActive('/javascript/closures-lexical-env', jsItem)).toBe(true);
    expect(isNavItemActive('/javascript/stages/stage-1', jsItem)).toBe(true);
    expect(isNavItemActive('/playground', jsItem)).toBe(false);

    const dashItem = ALL_PRIMARY_NAV_ITEMS.find((i) => i.id === 'dashboard')!;
    expect(isNavItemActive('/dashboard', dashItem)).toBe(true);
    expect(isNavItemActive('/daily', dashItem)).toBe(false);
  });

  it('keeps public navbar synchronized with real routes including /projects', () => {
    const hrefs = PUBLIC_NAV_LINKS.map((l) => l.href);
    expect(hrefs).toContain('/javascript');
    expect(hrefs).toContain('/projects');
    expect(hrefs).toContain('/daily');
    expect(hrefs).toContain('/feed');
    expect(hrefs).toContain('/bug-lab');
  });

  it('registers JavaScript as available and future paths as coming_soon', () => {
    const js = LEARNING_PATHS.find((p) => p.id === 'javascript');
    expect(js?.status).toBe('available');
    const comingSoon = LEARNING_PATHS.filter((p) => p.status === 'coming_soon');
    expect(comingSoon.length).toBeGreaterThanOrEqual(2);
  });
});
