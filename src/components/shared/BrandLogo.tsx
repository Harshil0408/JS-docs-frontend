import { cn } from '@/lib/utils/cn';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn('h-7 w-7 shrink-0', className)}
    >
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
  );
}

interface BrandLogoProps {
  /** 'full' renders hexagon mark + "Mastery Lab" wordmark; 'mark' renders hexagon mark only. */
  variant?: 'full' | 'mark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const MARK_SIZE: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-6 w-6',
  md: 'h-7 w-7',
  lg: 'h-8 w-8',
};

const TEXT_SIZE: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

export function BrandLogo({
  variant = 'full',
  size = 'md',
  className,
}: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <BrandMark className={MARK_SIZE[size]} />
      {variant === 'full' ? (
        <span
          className={cn(
            'font-bold tracking-tight text-foreground leading-none',
            TEXT_SIZE[size]
          )}
        >
          Mastery <span className="text-[#0D9488] dark:text-accent">Lab</span>
        </span>
      ) : null}
    </span>
  );
}
