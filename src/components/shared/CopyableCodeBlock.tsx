import { CopyCodeButton } from '@/components/shared/CopyCodeButton';
import { cn } from '@/lib/utils/cn';

interface CopyableCodeBlockProps {
  code: string;
  label?: string;
  output?: string;
  className?: string;
}

export function CopyableCodeBlock({
  code,
  label = 'js',
  output,
  className,
}: CopyableCodeBlockProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-md border border-border bg-surface',
        className
      )}
    >
      <div className="flex h-8 items-center justify-between border-b border-border bg-surface-subtle/60 px-3">
        <span className="font-mono text-[11px] text-muted-foreground">
          {label}
        </span>
        <CopyCodeButton code={code} />
      </div>

      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>

      {output !== undefined ? (
        <div className="border-t border-border bg-surface-subtle/35 px-3 py-2 font-mono text-[11px] text-muted-foreground">
          <span className="font-semibold text-foreground">Output: </span>
          <span>{output}</span>
        </div>
      ) : null}
    </div>
  );
}
