export type SupportedLanguage = 'javascript' | 'typescript';

export interface LanguagePrepareResult {
  language: SupportedLanguage;
  executableCode: string;
  warnings: string[];
}

export interface LanguageAdapter {
  id: SupportedLanguage;
  label: string;
  shortLabel: string;
  fileName: string;
  executesDirectlyInBrowser: boolean;
  prepareExecutableCode(source: string): LanguagePrepareResult;
}

/**
 * Lightweight conservative TypeScript annotation stripper used only when
 * previewing TS snippets without bundling the full `typescript` compiler.
 */
function stripBasicTypeScriptSyntax(source: string): string {
  return source
    .replace(/^(?:export\s+)?interface\s+\w+[\s\S]*?^\}/gm, '')
    .replace(/^(?:export\s+)?type\s+\w+\s*=[\s\S]*?;/gm, '')
    .replace(/:\s*(?:string|number|boolean|unknown|any|void|never|object)(?=\s*[,)=;])/g, '');
}

const JAVASCRIPT_ADAPTER: LanguageAdapter = {
  id: 'javascript',
  label: 'JavaScript (ES2024)',
  shortLabel: 'JS',
  fileName: 'solution.js',
  executesDirectlyInBrowser: true,
  prepareExecutableCode(source) {
    return {
      language: 'javascript',
      executableCode: source,
      warnings: [],
    };
  },
};

const TYPESCRIPT_ADAPTER: LanguageAdapter = {
  id: 'typescript',
  label: 'TypeScript (Experimental Strip)',
  shortLabel: 'TS',
  fileName: 'solution.ts',
  executesDirectlyInBrowser: false,
  prepareExecutableCode(source) {
    return {
      language: 'typescript',
      executableCode: stripBasicTypeScriptSyntax(source),
      warnings: [
        'Running in lightweight type-strip preview mode; complex generic signatures should be kept simple.',
      ],
    };
  },
};

const ADAPTERS: Record<SupportedLanguage, LanguageAdapter> = {
  javascript: JAVASCRIPT_ADAPTER,
  typescript: TYPESCRIPT_ADAPTER,
};

export function getLanguageAdapter(
  language: SupportedLanguage = 'javascript'
): LanguageAdapter {
  return ADAPTERS[language];
}
