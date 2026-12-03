"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  Compass,
  ExternalLink,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Search,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import type {
  Course,
  ProgressMap,
  Question,
  ReviewRating,
} from "@/types/course";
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
  onRecordAnswer: (
    questionId: string,
    isCorrect: boolean,
    rating: ReviewRating
  ) => void;
  onExit: () => void;
}

const DIFFICULTY_LABELS: Record<
  Question["difficulty"],
  { label: string; className: string }
> = {
  basic: {
    label: "基礎",
    className: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  },
  intermediate: {
    label: "標準",
    className: "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30",
  },
  advanced: {
    label: "実践・設計",
    className: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  },
};

const TYPE_LABELS: Record<Question["type"], string> = {
  single_choice: "単一選択",
  multiple_choice: "複数選択",
  fill_in_blank: "穴埋め",
};

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

export function QuizSessionView({
  course,
  questions,
  progressMap,
  onRecordAnswer,
  onExit,
}: QuizSessionViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [blankAnswers, setBlankAnswers] = useState<Record<string, string>>({});
  const [activeBlankId, setActiveBlankId] = useState<string | null>(null);
  const [freeTextMode, setFreeTextMode] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [sessionResults, setSessionResults] = useState<
    Array<{ questionId: string; isCorrect: boolean }>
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

  // Initialize active blank when question changes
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
    if (question.type === "single_choice" || question.type === "multiple_choice") {
      return selectedOptionIds.length > 0;
    }
    if (question.type === "fill_in_blank" && question.blanks) {
      return question.blanks.every(
        (b) => (blankAnswers[b.id] ?? "").trim().length > 0
      );
    }
    return false;
  }, [question, submitted, selectedOptionIds, blankAnswers]);

  function handleOptionToggle(optionId: string) {
    if (submitted || !question) return;
    if (question.type === "single_choice") {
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

    // Move focus to next empty blank automatically
    const nextEmpty = question.blanks.find(
      (b) => b.id !== blankId && !updated[b.id]
    );
    if (nextEmpty) {
      setActiveBlankId(nextEmpty.id);
    }
  }

  function evaluateAnswer(): boolean {
    if (!question) return false;
    if (question.type === "single_choice" || question.type === "multiple_choice") {
      const expected = new Set(question.correctOptionIds ?? []);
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
    setSessionResults((prev) => [...prev, { questionId: question.id, isCorrect }]);
    setCurrentIndex((prev) => prev + 1);
    setSelectedOptionIds([]);
    setBlankAnswers({});
    setActiveBlankId(null);
    setShowHint(false);
    setSubmitted(false);
    setIsCorrect(false);
  }

  // Session Completed View
  if (isFinished) {
    const correctCount = sessionResults.filter((r) => r.isCorrect).length;
    const accuracy =
      sessionResults.length > 0
        ? Math.round((correctCount / sessionResults.length) * 100)
        : 0;

    return (
      <div className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center px-4 py-10">
        <div className="w-full rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/30">
            <Trophy className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">セッション完了！</h2>
          <p className="mt-1 text-sm text-slate-400">{course.title}</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="text-xs text-slate-400">正答数</div>
              <div className="mt-1 text-2xl font-bold text-white">
                {correctCount}{" "}
                <span className="text-sm font-normal text-slate-500">
                  / {sessionResults.length}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="text-xs text-slate-400">正答率</div>
              <div className="mt-1 text-2xl font-bold text-emerald-400">
                {accuracy}%
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-400">
            各問題の習熟度と次回の復習スケジュール（SRS）を更新しました。
          </p>

          <button
            onClick={onExit}
            className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            ダッシュボードへ戻る
          </button>
        </div>
      </div>
    );
  }

  // Render fill-in-blank prompt with inline slots
  function renderFillInBlankPrompt() {
    if (!question.blanks) return <p>{question.prompt}</p>;
    const parts = question.prompt.split(/(\{\{\d+\}\})/g);

    return (
      <div className="text-base leading-loose text-slate-100 sm:text-lg">
        {parts.map((part, idx) => {
          const match = part.match(/^\{\{(\d+)\}\}$/);
          if (!match) return <span key={idx}>{part}</span>;
          const blankId = match[1];
          const blank = question.blanks?.find((b) => b.id === blankId);
          const value = blankAnswers[blankId] ?? "";
          const isActive = effectiveActiveBlankId === blankId && !submitted;

          let statusStyle =
            "border-slate-600 bg-slate-800/80 text-indigo-300 hover:border-indigo-400";
          if (isActive) {
            statusStyle =
              "border-indigo-400 bg-indigo-500/20 text-indigo-200 ring-2 ring-indigo-500/40";
          }
          if (submitted && blank) {
            const accepted = [blank.answer, ...(blank.aliases ?? [])].map(
              normalizeText
            );
            const ok = accepted.includes(normalizeText(value));
            statusStyle = ok
              ? "border-emerald-500 bg-emerald-500/20 text-emerald-200"
              : "border-rose-500 bg-rose-500/20 text-rose-200 line-through";
          }

          return (
            <span key={idx} className="mx-1 inline-flex items-center gap-1 align-baseline">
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
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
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

  // Preview next intervals for SRS rating buttons
  const ratingButtons: Array<{
    rating: ReviewRating;
    label: string;
    color: string;
  }> = [
    {
      rating: "again",
      label: "もう一度",
      color:
        "border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20",
    },
    {
      rating: "hard",
      label: "難しい",
      color:
        "border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20",
    },
    {
      rating: "good",
      label: "普通",
      color:
        "border-indigo-500/40 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20",
    },
    {
      rating: "easy",
      label: "簡単",
      color:
        "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
      {/* Top Session Bar */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          中断
        </button>

        <div className="flex-1">
          <div className="mb-1 flex justify-between text-[11px] text-slate-400">
            <span>
              問題 {currentIndex + 1} / {questions.length}
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 sm:p-7">
        {/* Badges */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
            {categoryName}
          </span>
          <span className="rounded-md bg-slate-800/80 px-2.5 py-0.5 text-xs text-slate-400">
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

        <h2 className="mb-3 text-lg font-bold text-white sm:text-xl">
          {question.title}
        </h2>

        {/* Mermaid Diagram if provided */}
        {question.mermaidDiagram && (
          <div className="mb-5">
            <MermaidDiagram chart={question.mermaidDiagram} />
          </div>
        )}

        {/* Prompt */}
        <div className="mb-5">
          {question.type === "fill_in_blank" ? (
            renderFillInBlankPrompt()
          ) : (
            <p className="text-base leading-relaxed text-slate-200">
              {question.prompt}
            </p>
          )}
        </div>

        {/* Thinking Hint & Research Guide (Before Submitting) */}
        {!submitted &&
          (question.hint ||
            (question.searchKeywords && question.searchKeywords.length > 0)) && (
            <div className="mb-6">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/20"
              >
                <HelpCircle className="h-3.5 w-3.5 text-amber-400" />
                {showHint
                  ? "ヒント・調べる道しるべを閉じる"
                  : "考えるヒント・調べる道しるべを見る"}
              </button>

              {showHint && (
                <div className="mt-2.5 space-y-3 rounded-xl border border-amber-500/25 bg-amber-950/20 p-4 text-xs leading-relaxed text-slate-200">
                  {question.hint && (
                    <div>
                      <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-300">
                        <Lightbulb className="h-3.5 w-3.5" />
                        思考のヒント
                      </div>
                      <p className="text-slate-300">{question.hint}</p>
                    </div>
                  )}

                  {question.searchKeywords &&
                    question.searchKeywords.length > 0 && (
                      <div className="border-t border-amber-500/15 pt-2.5">
                        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-sky-300">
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
                              className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/20"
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

        {/* Interactive Input Area */}
        {(question.type === "single_choice" ||
          question.type === "multiple_choice") &&
          question.options && (
            <div className="space-y-2.5">
              {question.type === "multiple_choice" && !submitted && (
                <p className="text-xs text-indigo-300">
                  ※ 該当するものをすべて選択してください
                </p>
              )}
              {question.options.map((opt, idx) => {
                const selected = selectedOptionIds.includes(opt.id);
                const isRightOption = (
                  question.correctOptionIds ?? []
                ).includes(opt.id);

                let style =
                  "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-600 hover:bg-slate-800/60";
                if (!submitted && selected) {
                  style =
                    "border-indigo-500 bg-indigo-500/15 text-white ring-1 ring-indigo-500/40";
                } else if (submitted) {
                  if (isRightOption) {
                    style =
                      "border-emerald-500/70 bg-emerald-500/15 text-emerald-100";
                  } else if (selected && !isRightOption) {
                    style =
                      "border-rose-500/70 bg-rose-500/15 text-rose-200";
                  } else {
                    style =
                      "border-slate-800/60 bg-slate-950/30 text-slate-500";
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
                          ? "border-indigo-400 bg-indigo-500 text-white"
                          : "border-slate-700 bg-slate-900 text-slate-400"
                      )}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1 leading-relaxed">{opt.text}</span>
                    {submitted && isRightOption && (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    )}
                    {submitted && selected && !isRightOption && (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

        {/* Fill-in-Blank Input Controls */}
        {question.type === "fill_in_blank" &&
          question.blanks &&
          !submitted && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  空欄 ({effectiveActiveBlankId}) に入る語句を選択または入力
                </span>
                <button
                  type="button"
                  onClick={() => setFreeTextMode((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                >
                  <Keyboard className="h-3 w-3" />
                  {freeTextMode ? "チップ選択に戻す" : "直接入力モード"}
                </button>
              </div>

              {freeTextMode ? (
                <div className="space-y-2.5">
                  {question.blanks.map((blank) => (
                    <div key={blank.id} className="flex items-center gap-2">
                      <span className="w-8 text-xs font-mono text-slate-400">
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
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white outline-none focus:border-indigo-500"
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
                  if (choices.length === 0) {
                    return (
                      <input
                        type="text"
                        value={
                          effectiveActiveBlankId
                            ? blankAnswers[effectiveActiveBlankId] ?? ""
                            : ""
                        }
                        onChange={(e) =>
                          effectiveActiveBlankId &&
                          setBlankAnswers((prev) => ({
                            ...prev,
                            [effectiveActiveBlankId]: e.target.value,
                          }))
                        }
                        placeholder="回答を入力..."
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white outline-none focus:border-indigo-500"
                      />
                    );
                  }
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
                                ? "border-indigo-400 bg-indigo-500/25 text-indigo-100"
                                : "border-slate-700 bg-slate-900 text-slate-200 hover:border-indigo-500/60 hover:bg-slate-800"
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
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500"
                  : "cursor-not-allowed bg-slate-800 text-slate-500"
              )}
            >
              回答を確定する
            </button>
          </div>
        )}

        {/* Explanation & SRS Rating Section */}
        {submitted && (
          <div className="mt-6 space-y-5 border-t border-slate-800 pt-6">
            <div
              className={cn(
                "flex items-center gap-3 rounded-xl border p-4",
                isCorrect
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-200"
              )}
            >
              {isCorrect ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="h-6 w-6 shrink-0 text-rose-400" />
              )}
              <div>
                <div className="font-bold">
                  {isCorrect ? "正解！" : "不正解 — 解説を確認しましょう"}
                </div>
                <div className="text-xs opacity-80">
                  下の理解度ボタンを押すと次回の復習間隔（SRS）が自動設定されます
                </div>
              </div>
            </div>

            {/* Explanation Body */}
            <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-300">
              {question.whyItMatters && (
                <div className="rounded-lg border border-violet-500/30 bg-violet-500/10 p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-violet-300">
                    <Compass className="h-4 w-4" />
                    なぜこの仕組みが必要なのか（背景・エッセンス）
                  </div>
                  <p className="text-xs leading-relaxed text-violet-100/90 sm:text-sm">
                    {question.whyItMatters}
                  </p>
                </div>
              )}

              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                  <BookMarked className="h-4 w-4" />
                  解説
                </div>
                <p>{question.explanation}</p>
              </div>

              {question.keyTakeaway && (
                <div className="flex items-start gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-200">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                  <div>
                    <span className="font-semibold">実務ポイント: </span>
                    {question.keyTakeaway}
                  </div>
                </div>
              )}

              {((question.searchKeywords && question.searchKeywords.length > 0) ||
                (question.references && question.references.length > 0)) && (
                <div className="border-t border-slate-800/80 pt-3">
                  <div className="mb-2 text-[11px] font-medium text-slate-400">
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
                        className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-200 transition hover:bg-sky-500/20"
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
                          className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400 hover:text-indigo-300"
                        >
                          {ref.title}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span
                          key={`ref-${i}`}
                          className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400"
                        >
                          {ref.title}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* SRS Rating Buttons */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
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
