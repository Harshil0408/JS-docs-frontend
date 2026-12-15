'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import type { OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';

const Editor = dynamic(
  () => import('@monaco-editor/react').then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-surface-subtle/50 font-mono text-xs text-muted-foreground animate-pulse">
        Loading interactive editor…
      </div>
    ),
  }
);
import { useTheme } from 'next-themes';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppTooltip } from '@/features/tooltips';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

interface CodePlaygroundProps {
  code: string;
  onChange?: (nextCode: string) => void;
  onReset?: () => void;
  activeLine?: number | null;
  readOnly?: boolean;
  height?: string;
  language?: 'javascript' | 'typescript';
  label?: string;
  headerActions?: React.ReactNode;
  className?: string;
}

export function CodePlayground({
  code,
  onChange,
  onReset,
  activeLine = null,
  readOnly = false,
  height = '280px',
  language = 'javascript',
  label = 'script.js',
  headerActions,
  className,
}: CodePlaygroundProps) {
  const { resolvedTheme } = useTheme();
  const preferences = useLearningStore((s) => s.preferences);
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);
  const decorationsRef = useRef<Monaco.editor.IEditorDecorationsCollection | null>(null);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    decorationsRef.current = editor.createDecorationsCollection([]);

    // Define refined custom light/dark Monaco themes matching Perplexity palette
    monaco.editor.defineTheme('fml-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#ffffff',
        'editor.lineHighlightBackground': '#f3f3ee',
        'editorLineNumber.foreground': '#9aa0a8',
        'editorLineNumber.activeForeground': '#17181a',
        'editor.selectionBackground': '#0d948826',
      },
    });

    monaco.editor.defineTheme('fml-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#18191c',
        'editor.lineHighlightBackground': '#202226',
        'editorLineNumber.foreground': '#5a606b',
        'editorLineNumber.activeForeground': '#eceef0',
        'editor.selectionBackground': '#2dd4bf28',
      },
    });

    monaco.editor.setTheme(resolvedTheme === 'dark' ? 'fml-dark' : 'fml-light');
  };

  useEffect(() => {
    if (!monacoRef.current) return;
    monacoRef.current.editor.setTheme(
      resolvedTheme === 'dark' ? 'fml-dark' : 'fml-light'
    );
  }, [resolvedTheme]);

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const collection = decorationsRef.current;
    if (!editor || !monaco || !collection) return;

    if (activeLine && activeLine > 0) {
      const model = editor.getModel();
      const maxLine = model ? model.getLineCount() : activeLine;
      const clampedLine = Math.min(activeLine, maxLine);
      collection.set([
        {
          range: new monaco.Range(clampedLine, 1, clampedLine, 1),
          options: {
            isWholeLine: true,
            className: 'fml-exec-line-highlight',
            glyphMarginClassName: 'fml-exec-line-glyph',
          },
        },
      ]);
      editor.revealLineInCenterIfOutsideViewport(clampedLine);
    } else {
      collection.set([]);
    }
  }, [activeLine, code]);

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-md border border-border bg-surface',
        className
      )}
    >
      <div className="flex h-9 items-center justify-between border-b border-border bg-surface-subtle/60 px-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-medium text-muted-foreground">
            {label}
          </span>
          {activeLine ? (
            <span className="rounded-sm bg-accent/12 px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent">
              Line {activeLine}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          {headerActions}
          {onReset && !readOnly ? (
            <AppTooltip content="Reset editor to original code" placement="top">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onReset}
                className="h-6 px-2 text-[11px]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            </AppTooltip>
          ) : null}
        </div>
      </div>

      <div style={{ height }} className="w-full">
        <Editor
          height="100%"
          language={language}
          value={code}
          theme={resolvedTheme === 'dark' ? 'fml-dark' : 'fml-light'}
          onMount={handleMount}
          onChange={(val) => {
            if (!readOnly && onChange) {
              onChange(val ?? '');
            }
          }}
          loading={
            <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
              Loading editor…
            </div>
          }
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: preferences.fontSize,
            fontFamily: 'var(--font-jetbrains-mono), monospace',
            lineNumbers: preferences.showLineNumbers ? 'on' : 'off',
            glyphMargin: true,
            folding: false,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 10, bottom: 10 },
            renderLineHighlight: activeLine ? 'none' : 'line',
            overviewRulerBorder: false,
            scrollbar: {
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
            },
          }}
        />
      </div>
    </div>
  );
}
