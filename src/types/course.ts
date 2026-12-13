import { z } from "zod";

export const CategorySchema = z.object({
  id: z.string().min(1, "カテゴリIDは必須です"),
  name: z.string().min(1, "カテゴリ名は必須です"),
  description: z.string().optional().default(""),
});

export const OptionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
});

export const BlankSpecSchema = z.object({
  id: z.string().min(1),
  answer: z.string().min(1),
  aliases: z.array(z.string()).optional().default([]),
  choices: z.array(z.string()).optional().default([]),
});

export const SequenceItemSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
});

export const FlawSnippetSchema = z.object({
  id: z.string().min(1),
  label: z.string().optional(),
  code: z.string().min(1),
});

export const MatchingPairSchema = z.object({
  id: z.string().min(1),
  left: z.string().min(1),
  right: z.string().min(1),
});

export const ReferenceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url().optional(),
});

export const QuestionTypeSchema = z.enum([
  "single_choice",
  "multiple_choice",
  "fill_in_blank",
  "ordering",
  "spot_flaw",
  "matching",
  "self_check",
]);

export const DifficultySchema = z.enum(["basic", "intermediate", "advanced"]);

export const QuestionSchema = z
  .object({
    id: z.string().min(1, "問題IDは必須です"),
    categoryId: z.string().min(1, "カテゴリIDは必須です"),
    type: QuestionTypeSchema,
    difficulty: DifficultySchema.default("intermediate"),
    title: z.string().min(1, "問題タイトルは必須です"),
    prompt: z.string().min(1, "問題文は必須です"),
    mermaidDiagram: z.string().optional(),
    // single_choice / multiple_choice
    options: z.array(OptionSchema).optional(),
    correctOptionIds: z.array(z.string()).optional(),
    // fill_in_blank
    blanks: z.array(BlankSpecSchema).optional(),
    // ordering (フロー並べ替え: sequenceItems を正しい順番で定義し、出題時にシャッフル表示)
    sequenceItems: z.array(SequenceItemSchema).optional(),
    // spot_flaw (脆弱性・設計レビュー: flawSnippets から欠陥のある id を指摘)
    flawSnippets: z.array(FlawSnippetSchema).optional(),
    correctFlawIds: z.array(z.string()).optional(),
    // matching (対応づけ: left と right の正解ペア)
    matchingPairs: z.array(MatchingPairSchema).optional(),
    // self_check (アーキテクト思考カード: 観点を頭の中で考えてから自己採点)
    checkPoints: z.array(z.string().min(1)).optional(),
    // 共通ヒント・解説
    hint: z.string().optional(),
    hintMermaidDiagram: z.string().optional(),
    whyItMatters: z.string().optional(),
    searchKeywords: z.array(z.string()).optional(),
    explanation: z.string().min(1, "解説は必須です"),
    explanationMermaidDiagram: z.string().optional(),
    keyTakeaway: z.string().optional(),
    references: z.array(ReferenceSchema).optional(),
  })
  .superRefine((q, ctx) => {
    if (q.type === "single_choice" || q.type === "multiple_choice") {
      if (!q.options || q.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "選択問題には2つ以上の options が必要です",
          path: ["options"],
        });
      }
      if (!q.correctOptionIds || q.correctOptionIds.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "選択問題には correctOptionIds が必要です",
          path: ["correctOptionIds"],
        });
      }
      if (
        q.type === "single_choice" &&
        q.correctOptionIds &&
        q.correctOptionIds.length > 1
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "single_choice の correctOptionIds は1つだけ指定してください",
          path: ["correctOptionIds"],
        });
      }
    }
    if (q.type === "fill_in_blank") {
      if (!q.blanks || q.blanks.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "穴埋め問題には1つ以上の blanks が必要です",
          path: ["blanks"],
        });
      }
    }
    if (q.type === "ordering") {
      if (!q.sequenceItems || q.sequenceItems.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "並べ替え問題には3つ以上の sequenceItems が必要です",
          path: ["sequenceItems"],
        });
      }
    }
    if (q.type === "spot_flaw") {
      if (!q.flawSnippets || q.flawSnippets.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "脆弱性レビュー問題には2つ以上の flawSnippets が必要です",
          path: ["flawSnippets"],
        });
      }
      if (!q.correctFlawIds || q.correctFlawIds.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "脆弱性レビュー問題には correctFlawIds が必要です",
          path: ["correctFlawIds"],
        });
      }
    }
    if (q.type === "matching") {
      if (!q.matchingPairs || q.matchingPairs.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "マッチング問題には3つ以上の matchingPairs が必要です",
          path: ["matchingPairs"],
        });
      }
    }
    if (q.type === "self_check") {
      if (!q.checkPoints || q.checkPoints.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "思考カード問題には2つ以上の checkPoints が必要です",
          path: ["checkPoints"],
        });
      }
    }
  });

export const CourseSchema = z
  .object({
    id: z.string().min(1, "コースIDは必須です"),
    title: z.string().min(1, "コースタイトルは必須です"),
    description: z.string().min(1, "コース説明は必須です"),
    version: z.string().default("1.0.0"),
    tags: z.array(z.string()).default([]),
    categories: z.array(CategorySchema).min(1, "カテゴリは1つ以上必要です"),
    questions: z.array(QuestionSchema).min(1, "問題は1問以上必要です"),
    isBuiltin: z.boolean().optional().default(false),
    createdAt: z.string().optional(),
  })
  .superRefine((course, ctx) => {
    const categoryIds = new Set(course.categories.map((c) => c.id));
    course.questions.forEach((q, idx) => {
      if (!categoryIds.has(q.categoryId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `存在しない categoryId "${q.categoryId}" が参照されています`,
          path: ["questions", idx, "categoryId"],
        });
      }
    });
  });

export type Category = z.infer<typeof CategorySchema>;
export type QuestionOption = z.infer<typeof OptionSchema>;
export type BlankSpec = z.infer<typeof BlankSpecSchema>;
export type SequenceItem = z.infer<typeof SequenceItemSchema>;
export type FlawSnippet = z.infer<typeof FlawSnippetSchema>;
export type MatchingPair = z.infer<typeof MatchingPairSchema>;
export type QuestionType = z.infer<typeof QuestionTypeSchema>;
export type Difficulty = z.infer<typeof DifficultySchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type Course = z.infer<typeof CourseSchema>;

export type ReviewRating = "again" | "hard" | "good" | "easy";

export interface QuestionProgress {
  questionId: string;
  courseId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string;
  lastReviewedAt: string;
  totalAttempts: number;
  correctAttempts: number;
  masteryScore: number; // 0 - 100
}

export type ProgressMap = Record<string, QuestionProgress>; // key: `${courseId}::${questionId}`
