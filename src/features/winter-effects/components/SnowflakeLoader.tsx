import { Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface SnowflakeLoaderProps {
  className?: string;
  label?: string;
}

/**
 * Lightweight seasonal loading indicator using a gently rotating snowflake icon.
 * Preserves existing inline/compact layout dimensions and disables rotation under reduced motion.
 */
export function SnowflakeLoader({
  className,
  label = 'Loading…',
}: SnowflakeLoaderProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-1.5 text-muted-foreground',
        className
      )}
    >
      <Snowflake
        aria-hidden="true"
        className="h-3.5 w-3.5 text-sky-500/80 dark:text-sky-300/80 fml-snowflake-loader"
      />
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}
