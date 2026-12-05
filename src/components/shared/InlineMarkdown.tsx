import * as React from 'react';

interface InlineMarkdownProps {
  text: string;
}

/**
 * Safely renders inline backtick code spans and **bold** spans without HTML injection.
 */
export function InlineMarkdown({ text }: InlineMarkdownProps) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={`c-${idx}`}
              className="rounded-xs border border-border/60 bg-surface-subtle px-1 py-0.5 font-mono text-[11px] text-foreground break-words"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong key={`b-${idx}`} className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={`t-${idx}`}>{part}</React.Fragment>;
      })}
    </>
  );
}
