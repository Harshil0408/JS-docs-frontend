import { z } from 'zod';

export const ReadingDepthTierSchema = z.enum(['essentials', 'deep-dive']);

export const StoryCodeExampleSchema = z.object({
  id: z.string().optional(),
  label: z.string().optional(),
  code: z.string().min(1),
  output: z.string(),
  runnable: z.boolean().optional(),
  tryChanging: z.array(z.string().min(1)).optional(),
  predictPrompt: z.string().min(1).optional(),
});

export const StoryLessonContentSchema = z.object({
  whyItExists: z
    .object({
      headline: z.string().min(1),
      scenario: z.array(z.string().min(1)).min(1),
      brokenWithoutIt: StoryCodeExampleSchema.extend({
        caption: z.string().optional(),
      }).optional(),
    })
    .optional(),
  mentalModel: z
    .object({
      headline: z.string().min(1),
      summary: z.string().min(1),
      paragraphs: z.array(z.string().min(1)).min(1),
      keyTakeaways: z.array(z.string().min(1)).optional(),
      diagram: z
        .object({
          caption: z.string().min(1),
          ascii: z.string().min(1),
        })
        .optional(),
      inlineLabKind: z.string().optional(),
    })
    .optional(),
  syntaxAnatomy: z
    .object({
      headline: z.string().min(1),
      intro: z.string().optional(),
      example: StoryCodeExampleSchema,
      parts: z
        .array(
          z.object({
            token: z.string().min(1),
            meaning: z.string().min(1),
          })
        )
        .min(1),
    })
    .optional(),
  progression: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        addsConcept: z.string().min(1),
        tier: ReadingDepthTierSchema,
        explanation: z.array(z.string().min(1)).min(1),
        example: StoryCodeExampleSchema,
        whyOutput: z.string().optional(),
      })
    )
    .optional(),
  underTheHood: z
    .object({
      headline: z.string().min(1),
      tier: ReadingDepthTierSchema.optional(),
      paragraphs: z.array(z.string().min(1)).min(1),
      trace: z
        .object({
          codeSnippet: z.string().min(1),
          steps: z
            .array(
              z.object({
                label: z.string().min(1),
                detail: z.string().min(1),
              })
            )
            .min(1),
        })
        .optional(),
      specNote: z.string().optional(),
    })
    .optional(),
  variationsAndEdgeCases: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        tier: ReadingDepthTierSchema,
        explanation: z.string().min(1),
        example: StoryCodeExampleSchema,
      })
    )
    .optional(),
  commonMistakes: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        tier: ReadingDepthTierSchema,
        brokenCode: z.string().min(1),
        brokenOutput: z.string().optional(),
        whyItBreaks: z.string().min(1),
        fixedCode: z.string().min(1),
        fixedOutput: z.string().optional(),
        whyFixWorks: z.string().min(1),
      })
    )
    .optional(),
  realWorldUsage: z
    .array(
      z.object({
        id: z.string().min(1),
        domain: z.enum(['frontend', 'backend', 'shared']),
        title: z.string().min(1),
        scenario: z.string().min(1),
        example: StoryCodeExampleSchema,
      })
    )
    .optional(),
  comparisons: z
    .object({
      headline: z.string().min(1),
      intro: z.string().optional(),
      tier: ReadingDepthTierSchema.optional(),
      columns: z.array(z.string().min(1)).min(2),
      rows: z
        .array(
          z.object({
            criterion: z.string().min(1),
            values: z.array(z.string().min(1)).min(2),
          })
        )
        .min(1),
      guidance: z.string().optional(),
    })
    .optional(),
  interviewQuestions: z
    .array(
      z.object({
        id: z.string().min(1),
        question: z.string().min(1),
        answer: z.string().min(1),
        codeSnippet: z.string().optional(),
        followUp: z.string().optional(),
      })
    )
    .optional(),
  cheatSheet: z
    .object({
      rules: z.array(z.string().min(1)).min(1),
      quickPatterns: z
        .array(
          z.object({
            label: z.string().min(1),
            code: z.string().min(1),
          })
        )
        .optional(),
    })
    .optional(),
});
