"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Link2,
  ListOrdered,
  Loader2,
  Moon,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Trophy,
  Wand2,
  XCircle,
} from "lucide-react";
import type {
  Course,
  ProgressMap,
  Question,
  ReviewRating,
} from "@/types/course";
import type { StudyGuide } from "@/data/guides";
import {
  calculateNextReview,
  formatIntervalLabel,
  makeProgressKey,
} from "@/lib/srs";
import { MermaidDiagram } from "./MermaidDiagram";
import { cn } from "@/lib/utils";

interface QuizSessionViewProps {
  course: Course;
  questions: Question[];
  progressMap: ProgressMap;
  availableGuides: StudyGuide[];
  isLoggedIn: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onRecordAnswer: (
    questionId: string,
    isCorrect: boolean,
    rating: ReviewRating
  ) => void;
  onGenerateGuide: (question: Question, categoryName: string) => Promise<void>;
  onOpenGuide: (guide: StudyGuide) => void;
  onRetryQuestions: (retryQuestions: Question[]) => void;
  onExit: () => void;
}

const DIFFICULTY_LABELS: Record<
  Question["difficulty"],
  { label: string; className: string }
> = {
  basic: {
    label: "初級",
    className:
      "bg-emerald-500/15 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300",
  },
  intermediate: {
    label: "中級",
    className:
      "bg-sky-500/15 text-sky-700 ring-sky-500/30 dark:text-sky-300",
  },
  advanced: {
    label: "上級",
    className:
      "bg-[#f7931e]/15 text-[var(--openid-text)] ring-[#f7931e]/40",
  },
};

const TYPE_LABELS: Record<Question["type"], string> = {
  single_choice: "単一選択",
  multiple_choice: "複数選択",
  fill_in_blank: "穴埋め",
  ordering: "フロー並べ替え",
  spot_flaw: "脆弱性・設計レビュー",
  matching: "対応づけ",
  self_check: "アーキテクト思考カード",
};

const PAIR_BADGE_COLORS = [
  "bg-[#f7931e] text-white",
  "bg-emerald-500 text-white",
  "bg-sky-500 text-white",
  "bg-rose-500 text-white",
  "bg-violet-500 text-white",
];

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length >= 2 && arr.every((v, idx) => v === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function QuizSessionView({
  course,
  questions,
  progressMap,
  availableGuides,
  isLoggedIn,
  theme,
  onToggleTheme,
  onRecordAnswer,
  onGenerateGuide,
  onOpenGuide,
  onRetryQuestions,
  onExit,
}: QuizSessionViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [blankAnswers, setBlankAnswers] = useState<Record<string, string>>({});
  const [activeBlankId, setActiveBlankId] = useState<string | null>(null);
  const [freeTextMode, setFreeTextMode] = useState(false);
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [matchedRightByLeft, setMatchedRightByLeft] = useState<
    Record<string, string>
  >({});
  const [revealedCheckPoints, setRevealedCheckPoints] = useState(false);
  const [checkedPointIndices, setCheckedPointIndices] = useState<number[]>([]);

  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [generatingGuide, setGeneratingGuide] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);
  const [sessionResults, setSessionResults] = useState<
    Array<{ question: Question; isCorrect: boolean }>
  >([]);

  const isFinished = currentIndex >= questions.length;
  const question = questions[currentIndex];

  const categoryName = useMemo(() => {
    if (!question) return "";
    return (
      course.categories.find((c) => c.id === question.categoryId)?.name ??
      question.categoryId
    );
  }, [course.categories, question]);

  const shuffledSequenceItems = useMemo(() => {
    if (!question || question.type !== "ordering" || !question.sequenceItems) {
      return [];
    }
    return deterministicShuffle(question.sequenceItems, question.id);
  }, [question]);

  const shuffledMatchingRights = useMemo(() => {
    if (!question || question.type !== "matching" || !question.matchingPairs) {
      return [];
    }
    return deterministicShuffle(
      question.matchingPairs.map((p) => ({ id: p.id, text: p.right })),
      question.id + "-right"
    );
  }, [question]);

  const effectiveActiveBlankId = useMemo(() => {
    if (!question || question.type !== "fill_in_blank" || !question.blanks) {
      return null;
    }
    if (
      activeBlankId &&
      question.blanks.some((b) => b.id === activeBlankId)
    ) {
      return activeBlankId;
    }
    const firstEmpty = question.blanks.find((b) => !blankAnswers[b.id]);
    return firstEmpty?.id ?? question.blanks[0]?.id ?? null;
  }, [question, activeBlankId, blankAnswers]);

  const currentProgress = question
    ? progressMap[makeProgressKey(course.id, question.id)]
    : undefined;

  const canSubmit = useMemo(() => {
    if (!question || submitted) return false;
    if (
      question.type === "single_choice" ||
      question.type === "multiple_choice" ||
      question.type === "spot_flaw"
    ) {
      return selectedOptionIds.length > 0;
    }
    if (question.type === "fill_in_blank" && question.blanks) {
      return question.blanks.every(
        (b) => (blankAnswers[b.id] ?? "").trim().length > 0
      );
    }
    if (question.type === "ordering" && question.sequenceItems) {
      return orderedIds.length === question.sequenceItems.length;
    }
    if (question.type === "matching" && question.matchingPairs) {
      return (
        Object.keys(matchedRightByLeft).length === question.matchingPairs.length
      );
    }
    if (question.type === "self_check") {
      return revealedCheckPoints;
    }
    return false;
  }, [
    question,
    submitted,
    selectedOptionIds,
    blankAnswers,
    orderedIds,
    matchedRightByLeft,
    revealedCheckPoints,
  ]);

  function handleOptionToggle(optionId: string) {
    if (submitted || !question) return;
    if (question.type === "single_choice") {
      setSelectedOptionIds([optionId]);
    } else if (
      question.type === "spot_flaw" &&
      (question.correctFlawIds?.length ?? 1) === 1
    ) {
      setSelectedOptionIds([optionId]);
    } else {
      setSelectedOptionIds((prev) =>
        prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId]
      );
    }
  }

  function handleBlankChoiceSelect(blankId: string, choice: string) {
    if (submitted || !question?.blanks) return;
    const updated = { ...blankAnswers, [blankId]: choice };
    setBlankAnswers(updated);
    const nextEmpty = question.blanks.find(
      (b) => b.id !== blankId && !updated[b.id]
    );
    if (nextEmpty) {
      setActiveBlankId(nextEmpty.id);
    }
  }

  function handleSequenceToggle(itemId: string) {
    if (submitted) return;
    setOrderedIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  }

  function handleMatchingLeftClick(leftId: string) {
    if (submitted) return;
    setActiveLeftId((prev) => (prev === leftId ? null : leftId));
  }

  function handleMatchingRightClick(rightId: string) {
    if (submitted || !activeLeftId) return;
    setMatchedRightByLeft((prev) => {
      const next = { ...prev };
      for (const [lId, rId] of Object.entries(next)) {
        if (rId === rightId) delete next[lId];
      }
      next[activeLeftId] = rightId;
      return next;
    });
    if (question?.matchingPairs) {
      const nextUnmatched = question.matchingPairs.find(
        (p) => p.id !== activeLeftId && !matchedRightByLeft[p.id]
      );
      setActiveLeftId(nextUnmatched?.id ?? null);
    }
  }

  function handleToggleCheckPoint(index: number) {
    if (submitted) return;
    setCheckedPointIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  }

  function evaluateAnswer(): boolean {
    if (!question) return false;
    if (
      question.type === "single_choice" ||
      question.type === "multiple_choice"
    ) {
      const expected = new Set(question.correctOptionIds ?? []);
      const actual = new Set(selectedOptionIds);
      if (expected.size !== actual.size) return false;
      for (const id of expected) {
        if (!actual.has(id)) return false;
      }
      return true;
    }
    if (question.type === "spot_flaw") {
      const expected = new Set(question.correctFlawIds ?? []);
      const actual = new Set(selectedOptionIds);
      if (expected.size !== actual.size) return false;
      for (const id of expected) {
        if (!actual.has(id)) return false;
      }
      return true;
    }
    if (question.type === "fill_in_blank" && question.blanks) {
      return question.blanks.every((blank) => {
        const userVal = normalizeText(blankAnswers[blank.id] ?? "");
        const accepted = [blank.answer, ...(blank.aliases ?? [])].map(
          normalizeText
        );
        return accepted.includes(userVal);
      });
    }
    if (question.type === "ordering" && question.sequenceItems) {
      const expected = question.sequenceItems.map((i) => i.id);
      return (
        orderedIds.length === expected.length &&
        orderedIds.every((id, idx) => id === expected[idx])
      );
    }
    if (question.type === "matching" && question.matchingPairs) {
      return question.matchingPairs.every(
        (p) => matchedRightByLeft[p.id] === p.id
      );
    }
    if (question.type === "self_check" && question.checkPoints) {
      const threshold = Math.ceil(question.checkPoints.length * 0.65);
      return checkedPointIndices.length >= threshold;
    }
    return false;
  }

  function handleSubmit() {
    if (!canSubmit) return;
    const correct = evaluateAnswer();
    setIsCorrect(correct);
    setSubmitted(true);
  }

  function handleRateAndNext(rating: ReviewRating) {
    if (!question) return;
    onRecordAnswer(question.id, isCorrect, rating);
    setSessionResults((prev) => [...prev, { question, isCorrect }]);
    setCurrentIndex((prev) => prev + 1);
    setSelectedOptionIds([]);
    setBlankAnswers({});
    setActiveBlankId(null);
    setOrderedIds([]);
    setActiveLeftId(null);
    setMatchedRightByLeft({});
    setRevealedCheckPoints(false);
    setCheckedPointIndices([]);
    setShowHint(false);
    setSubmitted(false);
    setIsCorrect(false);
    setGuideError(null);
  }

  const existingGuideForQuestion = useMemo(() => {
    if (!question) return undefined;
    return availableGuides.find((g) => g.questionId === question.id);
  }, [availableGuides, question]);

  async function handleGenerateClick() {
    if (!question || generatingGuide) return;
    setGeneratingGuide(true);
    setGuideError(null);
    try {
      await onGenerateGuide(question, categoryName);
    } catch (err) {
      setGuideError(
        err instanceof Error ? err.message : "解説ガイドの生成に失敗しました"
      );
    } finally {
      setGeneratingGuide(false);
    }
  }

  // Session Completed View
  if (isFinished) {
    const correctCount = sessionResults.filter((r) => r.isCorrect).length;
    const wrongQuestions = sessionResults
      .filter((r) => !r.isCorrect)
      .map((r) => r.question);
    const accuracy =
      sessionResults.length > 0
        ? Math.round((correctCount / sessionResults.length) * 100)
        : 0;

    return (
      <div className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center px-4 py-10">
        <div className="w-full rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--openid-soft)] text-[#f7931e] ring-1 ring-[#f7931e]/35">
            <Trophy className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-main)]">
            セッション完了！
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {course.title}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4">
              <div className="text-xs text-[var(--text-muted)]">正答数</div>
              <div className="mt-1 text-2xl font-bold text-[var(--text-main)]">
                {correctCount}{" "}
                <span className="text-sm font-normal text-[var(--text-subtle)]">
                  / {sessionResults.length}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4">
              <div className="text-xs text-[var(--text-muted)]">正答率</div>
              <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {accuracy}%
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-[var(--text-muted)]">
            各問題の習熟度と次回の復習スケジュールを更新しました。
          </p>

          <div className="mt-6 space-y-2.5">
            {wrongQuestions.length > 0 && (
              <button
                onClick={() => onRetryQuestions(wrongQuestions)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f7931e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--openid-hover)]"
              >
                <RotateCcw className="h-4 w-4" />
                間違えた問題だけ今すぐやり直す（{wrongQuestions.length}問）
              </button>
            )}
            <button
              onClick={onExit}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-5 py-3 text-sm font-semibold text-[var(--text-main)] transition hover:border-[#f7931e]"
            >
              ダッシュボードへ戻る
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderFillInBlankPrompt() {
    if (!question.blanks) return <p>{question.prompt}</p>;
    const parts = question.prompt.split(/(\{\{\d+\}\})/g);

    return (
      <div className="text-base leading-loose text-[var(--text-main)] sm:text-lg">
        {parts.map((part, idx) => {
          const match = part.match(/^\{\{(\d+)\}\}$/);
          if (!match) return <span key={idx}>{part}</span>;
          const blankId = match[1];
          const blank = question.blanks?.find((b) => b.id === blankId);
          const value = blankAnswers[blankId] ?? "";
          const isActive = effectiveActiveBlankId === blankId && !submitted;

          let statusStyle =
            "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--openid-text)] hover:border-[#f7931e]";
          if (isActive) {
            statusStyle =
              "border-[#f7931e] bg-[var(--openid-soft)] text-[var(--openid-text)] ring-2 ring-[#f7931e]/35";
          }
          if (submitted && blank) {
            const accepted = [blank.answer, ...(blank.aliases ?? [])].map(
              normalizeText
            );
            const ok = accepted.includes(normalizeText(value));
            statusStyle = ok
              ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200"
              : "border-rose-500 bg-rose-500/15 text-rose-700 line-through dark:text-rose-200";
          }

          return (
            <span
              key={idx}
              className="mx-1 inline-flex items-center gap-1 align-baseline"
            >
              <button
                type="button"
                onClick={() => !submitted && setActiveBlankId(blankId)}
                className={cn(
                  "inline-flex min-w-[5.5rem] items-center justify-center rounded-lg border px-2.5 py-0.5 font-mono text-sm font-semibold transition",
                  statusStyle
                )}
              >
                {value || `(${blankId})`}
              </button>
              {submitted &&
                blank &&
                ![blank.answer, ...(blank.aliases ?? [])]
                  .map(normalizeText)
                  .includes(normalizeText(value)) && (
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {blank.answer}
                  </span>
                )}
            </span>
          );
        })}
      </div>
    );
  }

  const diffBadge = DIFFICULTY_LABELS[question.difficulty];
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  const ratingButtons: Array<{
    rating: ReviewRating;
    label: string;
    color: string;
  }> = [
    {
      rating: "again",
      label: "もう一度",
      color:
        "border-rose-500/40 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 dark:text-rose-200",
    },
    {
      rating: "hard",
      label: "難しい",
      color:
        "border-[#f7931e]/50 bg-[var(--openid-soft)] text-[var(--openid-text)] hover:bg-[#f7931e]/20",
    },
    {
      rating: "good",
      label: "普通",
      color:
        "border-sky-500/40 bg-sky-500/10 text-sky-700 hover:bg-sky-500/20 dark:text-sky-200",
    },
    {
      rating: "easy",
      label: "簡単",
      color:
        "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-200",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
      {/* Top Session Bar */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          中断
        </button>

        <div className="flex-1">
          <div className="mb-1 flex justify-between text-[11px] text-[var(--text-muted)]">
            <span>
              問題 {currentIndex + 1} / {questions.length}
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[#f7931e] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <button
          onClick={onToggleTheme}
          className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-muted)] transition hover:text-[var(--text-main)]"
          title="テーマ切替"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4 text-[#f7931e]" />
          ) : (
            <Moon className="h-4 w-4 text-slate-700" />
          )}
        </button>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-7">
        {/* Badges */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-main)]">
            {categoryName}
          </span>
          <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs text-[var(--text-muted)]">
            {TYPE_LABELS[question.type]}
          </span>
          <span
            className={cn(
              "rounded-md px-2 py-0.5 text-xs font-medium ring-1",
              diffBadge.className
            )}
          >
            {diffBadge.label}
          </span>
        </div>

        <h2 className="mb-3 text-lg font-bold text-[var(--text-main)] sm:text-xl">
          {question.title}
        </h2>

        {question.mermaidDiagram && (
          <div className="mb-5">
            <MermaidDiagram chart={question.mermaidDiagram} theme={theme} />
          </div>
        )}

        {/* Prompt */}
        <div className="mb-5">
          {question.type === "fill_in_blank" ? (
            renderFillInBlankPrompt()
          ) : (
            <p className="text-base leading-relaxed text-[var(--text-main)]">
              {question.prompt}
            </p>
          )}
        </div>

        {/* Thinking Hint & Research Guide */}
        {!submitted &&
          (question.hint ||
            question.hintMermaidDiagram ||
            (question.searchKeywords && question.searchKeywords.length > 0)) && (
            <div className="mb-6">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#f7931e]/40 bg-[var(--openid-soft)] px-3 py-1.5 text-xs font-medium text-[var(--openid-text)] transition hover:bg-[#f7931e]/20"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#f7931e]" />
                {showHint
                  ? "ヒント・調べる道しるべを閉じる"
                  : "考えるヒント・調べる道しるべを見る"}
              </button>

              {showHint && (
                <div className="mt-2.5 space-y-3 rounded-xl border border-[#f7931e]/30 bg-[var(--bg-subtle)] p-4 text-xs leading-relaxed text-[var(--text-main)]">
                  {question.hint && (
                    <div>
                      <div className="mb-1 flex items-center gap-1.5 font-semibold text-[var(--openid-text)]">
                        <Lightbulb className="h-3.5 w-3.5" />
                        思考のヒント
                      </div>
                      <p className="text-[var(--text-muted)]">
                        {question.hint}
                      </p>
                    </div>
                  )}

                  {question.hintMermaidDiagram && (
                    <div className="pt-1">
                      <div className="mb-1.5 font-semibold text-[var(--openid-text)]">
                        フローの枠組みヒント
                      </div>
                      <MermaidDiagram
                        chart={question.hintMermaidDiagram}
                        theme={theme}
                      />
                    </div>
                  )}

                  {question.searchKeywords &&
                    question.searchKeywords.length > 0 && (
                      <div className="border-t border-[var(--border-main)] pt-2.5">
                        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-300">
                          <Compass className="h-3.5 w-3.5" />
                          分からないときに調べる道しるべ（タップで検索）
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {question.searchKeywords.map((kw, i) => (
                            <a
                              key={i}
                              href={`https://www.google.com/search?q=${encodeURIComponent(
                                kw
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-700 transition hover:bg-sky-500/20 dark:text-sky-200"
                            >
                              <Search className="h-3 w-3" />
                              {kw}
                              <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </div>
          )}

        {/* === TYPE 1 & 2: Single / Multiple Choice === */}
        {(question.type === "single_choice" ||
          question.type === "multiple_choice") &&
          question.options && (
            <div className="space-y-2.5">
              {question.type === "multiple_choice" && !submitted && (
                <p className="text-xs font-medium text-[var(--openid-text)]">
                  ※ 該当するものをすべて選択してください
                </p>
              )}
              {question.options.map((opt, idx) => {
                const selected = selectedOptionIds.includes(opt.id);
                const isRightOption = (
                  question.correctOptionIds ?? []
                ).includes(opt.id);

                let style =
                  "border-[var(--border-main)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-[#f7931e]/60";
                if (!submitted && selected) {
                  style =
                    "border-[#f7931e] bg-[var(--openid-soft)] text-[var(--text-main)] ring-1 ring-[#f7931e]/40";
                } else if (submitted) {
                  if (isRightOption) {
                    style =
                      "border-emerald-500/70 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100";
                  } else if (selected && !isRightOption) {
                    style =
                      "border-rose-500/70 bg-rose-500/15 text-rose-900 dark:text-rose-200";
                  } else {
                    style =
                      "border-[var(--border-main)] bg-[var(--bg-subtle)] text-[var(--text-subtle)] opacity-60";
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => handleOptionToggle(opt.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition sm:p-4",
                      style
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold",
                        selected
                          ? "border-[#f7931e] bg-[#f7931e] text-white"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-muted)]"
                      )}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1 leading-relaxed">{opt.text}</span>
                    {submitted && isRightOption && (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                    )}
                    {submitted && selected && !isRightOption && (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

        {/* === TYPE 3: Fill-in-Blank === */}
        {question.type === "fill_in_blank" &&
          question.blanks &&
          !submitted && (
            <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  空欄 ({effectiveActiveBlankId}) に入る語句を選択または入力
                </span>
                <button
                  type="button"
                  onClick={() => setFreeTextMode((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  <Keyboard className="h-3 w-3" />
                  {freeTextMode ? "チップ選択に戻す" : "直接入力モード"}
                </button>
              </div>

              {freeTextMode ? (
                <div className="space-y-2.5">
                  {question.blanks.map((blank) => (
                    <div key={blank.id} className="flex items-center gap-2">
                      <span className="w-8 font-mono text-xs text-[var(--text-muted)]">
                        ({blank.id})
                      </span>
                      <input
                        type="text"
                        value={blankAnswers[blank.id] ?? ""}
                        onChange={(e) =>
                          setBlankAnswers((prev) => ({
                            ...prev,
                            [blank.id]: e.target.value,
                          }))
                        }
                        placeholder="回答を入力..."
                        className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--text-main)] outline-none focus:border-[#f7931e]"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                (() => {
                  const activeBlank = question.blanks.find(
                    (b) => b.id === effectiveActiveBlankId
                  );
                  const choices = activeBlank?.choices ?? [];
                  return (
                    <div className="flex flex-wrap gap-2">
                      {choices.map((choice) => {
                        const isPicked =
                          effectiveActiveBlankId &&
                          blankAnswers[effectiveActiveBlankId] === choice;
                        return (
                          <button
                            key={choice}
                            type="button"
                            onClick={() =>
                              effectiveActiveBlankId &&
                              handleBlankChoiceSelect(
                                effectiveActiveBlankId,
                                choice
                              )
                            }
                            className={cn(
                              "rounded-lg border px-3.5 py-2 font-mono text-sm font-medium transition",
                              isPicked
                                ? "border-[#f7931e] bg-[#f7931e] text-white"
                                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[#f7931e]"
                            )}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()
              )}
            </div>
          )}

        {/* === TYPE 4: Ordering === */}
        {question.type === "ordering" && question.sequenceItems && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[var(--openid-text)]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ListOrdered className="h-4 w-4" />
                正しい時系列順に1つずつタップしてください（もう一度タップで解除）
              </span>
              {!submitted && orderedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setOrderedIds([])}
                  className="text-[var(--text-muted)] underline hover:text-[var(--text-main)]"
                >
                  リセット
                </button>
              )}
            </div>

            <div className="space-y-2">
              {shuffledSequenceItems.map((item) => {
                const pickedOrder = orderedIds.indexOf(item.id);
                const isPicked = pickedOrder >= 0;
                const correctOrder = question.sequenceItems!.findIndex(
                  (s) => s.id === item.id
                );
                const isPositionRight = submitted && pickedOrder === correctOrder;

                let style =
                  "border-[var(--border-main)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-[#f7931e]/60";
                if (!submitted && isPicked) {
                  style =
                    "border-[#f7931e] bg-[var(--openid-soft)] text-[var(--text-main)] ring-1 ring-[#f7931e]/35";
                } else if (submitted) {
                  style = isPositionRight
                    ? "border-emerald-500/70 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100"
                    : "border-rose-500/70 bg-rose-500/15 text-rose-900 dark:text-rose-100";
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => handleSequenceToggle(item.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition",
                      style
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold",
                        isPicked
                          ? "border-[#f7931e] bg-[#f7931e] text-white"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-subtle)]"
                      )}
                    >
                      {isPicked ? pickedOrder + 1 : "−"}
                    </span>
                    <span className="flex-1 leading-relaxed">{item.text}</span>
                    {submitted && !isPositionRight && (
                      <span className="shrink-0 rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        正解: {correctOrder + 1}番目
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* === TYPE 5: Spot Flaw === */}
        {question.type === "spot_flaw" && question.flawSnippets && (
          <div className="space-y-2.5">
            {!submitted && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                <ShieldAlert className="h-4 w-4" />
                セキュリティ上の欠陥・アンチパターンがあるブロックを
                {(question.correctFlawIds?.length ?? 1) > 1
                  ? `${question.correctFlawIds?.length}箇所すべて`
                  : "1箇所"}
                タップして指摘してください
              </p>
            )}
            <div className="space-y-2 rounded-xl border border-[var(--border-main)] bg-slate-950 p-3">
              {question.flawSnippets.map((snippet, idx) => {
                const selected = selectedOptionIds.includes(snippet.id);
                const isFlaw = (question.correctFlawIds ?? []).includes(
                  snippet.id
                );

                let style =
                  "border-slate-800 bg-slate-900/70 hover:border-slate-600";
                if (!submitted && selected) {
                  style =
                    "border-rose-500 bg-rose-500/15 ring-1 ring-rose-500/40";
                } else if (submitted) {
                  if (isFlaw) {
                    style = "border-emerald-500/80 bg-emerald-500/15";
                  } else if (selected && !isFlaw) {
                    style = "border-rose-500/70 bg-rose-500/15";
                  } else {
                    style = "border-slate-800/50 bg-slate-900/30 opacity-60";
                  }
                }

                return (
                  <button
                    key={snippet.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => handleOptionToggle(snippet.id)}
                    className={cn(
                      "w-full rounded-lg border p-3 text-left transition",
                      style
                    )}
                  >
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-400">
                        #{idx + 1} {snippet.label ?? ""}
                      </span>
                      {submitted && isFlaw && (
                        <span className="font-bold text-emerald-300">
                          ✓ ここが欠陥箇所
                        </span>
                      )}
                      {submitted && selected && !isFlaw && (
                        <span className="font-bold text-rose-300">
                          ✕ ここは問題なし
                        </span>
                      )}
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-100">
                      {snippet.code}
                    </pre>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* === TYPE 6: Matching === */}
        {question.type === "matching" && question.matchingPairs && (
          <div className="space-y-3">
            {!submitted && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--openid-text)]">
                <Link2 className="h-4 w-4" />
                左の項目をタップしてから、対応する右の項目をタップしてペアを結んでください
              </p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                  脅威・要件（左）
                </div>
                {question.matchingPairs.map((pair, idx) => {
                  const isActive = activeLeftId === pair.id && !submitted;
                  const pairedRightId = matchedRightByLeft[pair.id];
                  const isRightMatch = submitted && pairedRightId === pair.id;
                  const badgeColor =
                    PAIR_BADGE_COLORS[idx % PAIR_BADGE_COLORS.length];

                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleMatchingLeftClick(pair.id)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition",
                        isActive
                          ? "border-[#f7931e] bg-[var(--openid-soft)] text-[var(--text-main)] ring-2 ring-[#f7931e]/40"
                          : submitted
                          ? isRightMatch
                            ? "border-emerald-500/70 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100"
                            : "border-rose-500/70 bg-rose-500/15 text-rose-900 dark:text-rose-100"
                          : pairedRightId
                          ? "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-main)]"
                          : "border-[var(--border-main)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:border-[#f7931e]/60"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold",
                          badgeColor
                        )}
                      >
                        {idx + 1}
                      </span>
                      <span className="flex-1 leading-snug">{pair.left}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                  対策・仕様（右）
                </div>
                {shuffledMatchingRights.map((rightItem) => {
                  const matchedLeftEntry = Object.entries(
                    matchedRightByLeft
                  ).find(([, rId]) => rId === rightItem.id);
                  const matchedLeftIdx = matchedLeftEntry
                    ? question.matchingPairs!.findIndex(
                        (p) => p.id === matchedLeftEntry[0]
                      )
                    : -1;
                  const correctLeftIdx = question.matchingPairs!.findIndex(
                    (p) => p.id === rightItem.id
                  );
                  const isMatchCorrect =
                    submitted && matchedLeftIdx === correctLeftIdx;

                  return (
                    <button
                      key={rightItem.id}
                      type="button"
                      disabled={submitted || !activeLeftId}
                      onClick={() => handleMatchingRightClick(rightItem.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs font-medium transition",
                        submitted
                          ? isMatchCorrect
                            ? "border-emerald-500/70 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100"
                            : "border-rose-500/70 bg-rose-500/15 text-rose-900 dark:text-rose-100"
                          : activeLeftId
                          ? "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[#f7931e] hover:bg-[var(--openid-soft)]"
                          : "border-[var(--border-main)] bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                      )}
                    >
                      <span className="flex-1 leading-snug">
                        {rightItem.text}
                      </span>
                      {matchedLeftIdx >= 0 && (
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold",
                            PAIR_BADGE_COLORS[
                              matchedLeftIdx % PAIR_BADGE_COLORS.length
                            ]
                          )}
                        >
                          {matchedLeftIdx + 1}
                        </span>
                      )}
                      {submitted && !isMatchCorrect && (
                        <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          正:{correctLeftIdx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* === TYPE 7: Self-Check === */}
        {question.type === "self_check" && question.checkPoints && (
          <div className="space-y-3">
            {!revealedCheckPoints ? (
              <div className="rounded-xl border border-[#f7931e]/35 bg-[var(--openid-soft)] p-5 text-center">
                <p className="text-xs leading-relaxed text-[var(--text-main)]">
                  まずは頭の中で30秒ほど「設計上の理由・観点」を整理してみてください。
                  <br />
                  整理できたら下のボタンでチェックリストを開いて自己採点します。
                </p>
                <button
                  type="button"
                  onClick={() => setRevealedCheckPoints(true)}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#f7931e] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--openid-hover)]"
                >
                  <Eye className="h-4 w-4" />
                  押さえるべき観点チェックリストを開く
                </button>
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4">
                <div className="text-xs font-semibold text-[var(--openid-text)]">
                  頭の中で思い浮かべられた観点にチェックを入れてください（
                  {checkedPointIndices.length} / {question.checkPoints.length}）
                </div>
                {question.checkPoints.map((cp, idx) => {
                  const checked = checkedPointIndices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleToggleCheckPoint(idx)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-lg border p-3 text-left text-xs leading-relaxed transition",
                        checked
                          ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100"
                          : "border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[#f7931e]/60"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[11px] font-bold",
                          checked
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-transparent"
                        )}
                      >
                        ✓
                      </span>
                      <span>{cp}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        {!submitted && (
          <div className="mt-6">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className={cn(
                "w-full rounded-xl py-3.5 text-sm font-semibold transition",
                canSubmit
                  ? "bg-[#f7931e] text-white shadow-md shadow-[#f7931e]/25 hover:bg-[var(--openid-hover)]"
                  : "cursor-not-allowed bg-[var(--bg-subtle)] text-[var(--text-subtle)]"
              )}
            >
              {question.type === "self_check"
                ? "自己採点を確定して解説を見る"
                : "回答を確定する"}
            </button>
          </div>
        )}

        {/* Explanation & Rating Section */}
        {submitted && (
          <div className="mt-6 space-y-5 border-t border-[var(--border-main)] pt-6">
            <div
              className={cn(
                "flex items-center gap-3 rounded-xl border p-4",
                isCorrect
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200"
              )}
            >
              {isCorrect ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-500" />
              ) : (
                <XCircle className="h-6 w-6 shrink-0 text-rose-500" />
              )}
              <div>
                <div className="font-bold">
                  {isCorrect
                    ? question.type === "self_check"
                      ? "合格ライン達成！"
                      : "正解！"
                    : question.type === "self_check"
                    ? "要復習 — 抜けていた観点を確認しましょう"
                    : "不正解 — 解説を確認しましょう"}
                </div>
                <div className="text-xs opacity-80">
                  下の理解度ボタンを押すと次回の復習タイミングが自動設定されます
                </div>
              </div>
            </div>

            {/* Explanation Body */}
            <div className="space-y-4 rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4 text-sm leading-relaxed text-[var(--text-main)]">
              {question.whyItMatters && (
                <div className="rounded-lg border border-[#f7931e]/35 bg-[var(--openid-soft)] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[var(--openid-text)]">
                    <Compass className="h-4 w-4" />
                    なぜこの仕組みが必要なのか（背景・エッセンス）
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-main)] sm:text-sm">
                    {question.whyItMatters}
                  </p>
                </div>
              )}

              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--openid-text)]">
                  <BookMarked className="h-4 w-4" />
                  解説
                </div>
                <p className="text-[var(--text-muted)]">
                  {question.explanation}
                </p>
              </div>

              {question.explanationMermaidDiagram && (
                <div>
                  <div className="mb-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    解答シーケンス・構成図
                  </div>
                  <MermaidDiagram
                    chart={question.explanationMermaidDiagram}
                    theme={theme}
                  />
                </div>
              )}

              {question.keyTakeaway && (
                <div className="flex items-start gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-900 dark:text-sky-200">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  <div>
                    <span className="font-semibold">実務ポイント: </span>
                    {question.keyTakeaway}
                  </div>
                </div>
              )}

              {((question.searchKeywords && question.searchKeywords.length > 0) ||
                (question.references && question.references.length > 0)) && (
                <div className="border-t border-[var(--border-main)] pt-3">
                  <div className="mb-2 text-[11px] font-medium text-[var(--text-muted)]">
                    さらに深掘りする（検索・参照仕様）
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {question.searchKeywords?.map((kw, i) => (
                      <a
                        key={`kw-${i}`}
                        href={`https://www.google.com/search?q=${encodeURIComponent(
                          kw
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-700 transition hover:bg-sky-500/20 dark:text-sky-200"
                      >
                        <Search className="h-3 w-3" />
                        {kw}
                        <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                      </a>
                    ))}
                    {question.references?.map((ref, i) =>
                      ref.url ? (
                        <a
                          key={`ref-${i}`}
                          href={ref.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--openid-text)]"
                        >
                          {ref.title}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span
                          key={`ref-${i}`}
                          className="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                        >
                          {ref.title}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Deep-Dive AI Guide Creation / Open Button */}
            <div className="rounded-xl border border-[#f7931e]/35 bg-[var(--openid-soft)] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-xs font-bold text-[var(--openid-text)]">
                    もっと深く理解したいですか？
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {existingGuideForQuestion
                      ? "この問題の深掘り解説ガイド（図解HTML）がマイガイドに保存されています。"
                      : isLoggedIn
                      ? "AIがこの問題の前提用語・シーケンス図・比較表付きの解説HTMLを作成し、マイガイドへ保存します。"
                      : "ログインすると、AIで自分専用の深掘り解説ガイド（HTML）を作成・保存できます。"}
                  </p>
                </div>

                {existingGuideForQuestion ? (
                  <button
                    type="button"
                    onClick={() => onOpenGuide(existingGuideForQuestion)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#f7931e] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--openid-hover)]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    深掘り解説ガイドを開く
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!isLoggedIn || generatingGuide}
                    onClick={handleGenerateClick}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#f7931e] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--openid-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {generatingGuide ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        AIで解説HTMLを作成中...
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-3.5 w-3.5" />
                        深掘り解説ガイドを作成
                      </>
                    )}
                  </button>
                )}
              </div>
              {guideError && (
                <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-300">
                  {guideError}
                </p>
              )}
            </div>

            {/* Rating Buttons */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[#f7931e]" />
                手応えを選んで次へ進む（次回出題タイミング）
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ratingButtons.map(({ rating, label, color }) => {
                  const preview = calculateNextReview(
                    currentProgress,
                    course.id,
                    question.id,
                    isCorrect,
                    rating
                  );
                  return (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => handleRateAndNext(rating)}
                      className={cn(
                        "flex flex-col items-center rounded-xl border px-3 py-2.5 transition",
                        color
                      )}
                    >
                      <span className="text-sm font-semibold">{label}</span>
                      <span className="mt-0.5 text-[11px] opacity-80">
                        {formatIntervalLabel(preview.intervalDays)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
