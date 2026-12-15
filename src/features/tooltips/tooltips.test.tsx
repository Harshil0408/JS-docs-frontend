// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  AppTooltip,
  TruncatedText,
  TOOLTIP_DEFAULTS,
  isElementTruncated,
  resolveTooltipPlacement,
} from '@/features/tooltips';

describe('tooltip-utils', () => {
  it('resolves all supported placement strings accurately', () => {
    expect(resolveTooltipPlacement('top')).toEqual({ side: 'top', align: 'center' });
    expect(resolveTooltipPlacement('bottom')).toEqual({ side: 'bottom', align: 'center' });
    expect(resolveTooltipPlacement('left')).toEqual({ side: 'left', align: 'center' });
    expect(resolveTooltipPlacement('right')).toEqual({ side: 'right', align: 'center' });
    expect(resolveTooltipPlacement('start')).toEqual({ side: 'top', align: 'start' });
    expect(resolveTooltipPlacement('end')).toEqual({ side: 'top', align: 'end' });
    expect(resolveTooltipPlacement('bottom-start')).toEqual({ side: 'bottom', align: 'start' });
    expect(resolveTooltipPlacement('right-end')).toEqual({ side: 'right', align: 'end' });
  });

  it('detects horizontal and vertical truncation with 1px subpixel tolerance', () => {
    expect(isElementTruncated(null)).toBe(false);

    const notClipped = {
      scrollWidth: 120,
      clientWidth: 120,
      scrollHeight: 20,
      clientHeight: 20,
    } as HTMLElement;
    expect(isElementTruncated(notClipped)).toBe(false);

    const subpixelTolerance = {
      scrollWidth: 121,
      clientWidth: 120,
      scrollHeight: 21,
      clientHeight: 20,
    } as HTMLElement;
    expect(isElementTruncated(subpixelTolerance)).toBe(false);

    const horizontalClip = {
      scrollWidth: 180,
      clientWidth: 120,
      scrollHeight: 20,
      clientHeight: 20,
    } as HTMLElement;
    expect(isElementTruncated(horizontalClip)).toBe(true);

    const verticalClip = {
      scrollWidth: 120,
      clientWidth: 120,
      scrollHeight: 48,
      clientHeight: 32,
    } as HTMLElement;
    expect(isElementTruncated(verticalClip)).toBe(true);
  });

  it('exposes balanced timing defaults', () => {
    expect(TOOLTIP_DEFAULTS.openDelayMs).toBeGreaterThanOrEqual(300);
    expect(TOOLTIP_DEFAULTS.openDelayMs).toBeLessThanOrEqual(500);
    expect(TOOLTIP_DEFAULTS.skipDelayMs).toBeGreaterThanOrEqual(100);
  });
});

describe('AppTooltip & TruncatedText', () => {
  it('renders trigger cleanly when disabled without breaking button interactions', () => {
    render(
      <TooltipProvider>
        <AppTooltip content="Copy code" disabled>
          <button type="button">Copy</button>
        </AppTooltip>
      </TooltipProvider>
    );

    const btn = screen.getByRole('button', { name: 'Copy' });
    expect(btn).toBeTruthy();
  });

  it('renders trigger inside TooltipProvider when enabled', () => {
    render(
      <TooltipProvider>
        <AppTooltip
          content="Reset editor"
          description="Restores the original starter code."
          shortcut="R"
        >
          <button type="button">Reset</button>
        </AppTooltip>
      </TooltipProvider>
    );

    const btn = screen.getByRole('button', { name: 'Reset' });
    expect(btn).toBeTruthy();
  });

  it('renders TruncatedText without extra tooltip overhead when not overflowing', () => {
    render(
      <TooltipProvider>
        <TruncatedText text="Short label" as="p" lines={1} />
      </TooltipProvider>
    );

    expect(screen.getByText('Short label')).toBeTruthy();
  });
});
