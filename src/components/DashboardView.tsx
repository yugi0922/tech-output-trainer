"use client";

import {
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  CloudOff,
  Download,
  Flame,
  Play,
  PlusCircle,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from "lucide-react";
import type { Course } from "@/types/course";
import type { CourseStats } from "@/lib/srs";
import { CategoryRadarChart } from "./CategoryRadarChart";
import { cn } from "@/lib/utils";

export type QuizMode =
  | { type: "due" }
  | { type: "unseen" }
  | { type: "quick5" }
  | { type: "all" }
  | { type: "category"; categoryId: string };

interface DashboardViewProps {
  courses: Course[];
  selectedCourse: Course;
  stats: CourseStats;
  userEmail: string | null;
  syncing: boolean;
  supabaseConfigured: boolean;
  onSelectCourse: (courseId: string) => void;
  onStartQuiz: (mode: QuizMode) => void;
  onOpenImport: () => void;
  onOpenAuth: () => void;
  onDeleteCourse: (courseId: string) => void;
  onResetProgress: (courseId: string) => void;
  onExportData: () => void;
}

export function DashboardView({
  courses,
  selectedCourse,
  stats,
  userEmail,
  syncing,
  supabaseConfigured,
  onSelectCourse,
  onStartQuiz,
  onOpenImport,
  onOpenAuth,
  onDeleteCourse,
  onResetProgress,
  onExportData,
}: DashboardViewProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/30">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Tech Output Trainer
            </h1>
            <p className="text-xs text-slate-400">
              エンジニアリング知識のアウトプット定着アプリ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenAuth}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition",
              userEmail
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            )}
            title="クラウド同期・アカウント設定"
          >
            {userEmail ? (
              <>
                <Cloud className="h-3.5 w-3.5" />
                <span>
                  {syncing ? "同期中..." : userEmail.split("@")[0]}
                </span>
              </>
            ) : (
              <>
                <CloudOff className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  {supabaseConfigured ? "ログインして同期" : "ローカル保存"}
                </span>
              </>
            )}
          </button>
          <button
            onClick={onExportData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            title="学習データとカスタム教材をJSONエクスポート"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">バックアップ</span>
          </button>
          <button
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500"
          >
            <PlusCircle className="h-4 w-4" />
            AI教材をインポート
          </button>
        </div>
      </header>

      {/* Course Selector Pills */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
        {courses.map((course) => {
          const active = course.id === selectedCourse.id;
          return (
            <button
              key={course.id}
              onClick={() => onSelectCourse(course.id)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition",
                active
                  ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-200 shadow-sm shadow-indigo-500/10"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
              )}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>{course.title}</span>
              <span className="rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[11px] text-slate-400">
                {course.questions.length}問
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Course Hero Card */}
      <section className="mb-6 rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/30 p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {selectedCourse.isBuiltin ? (
                <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300 ring-1 ring-indigo-500/30">
                  標準コース
                </span>
              ) : (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 ring-1 ring-emerald-500/30">
                  インポート教材
                </span>
              )}
              {selectedCourse.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              {selectedCourse.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              {selectedCourse.description}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start">
            <button
              onClick={() => onResetProgress(selectedCourse.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/50 px-2.5 py-1.5 text-xs text-slate-400 transition hover:border-amber-500/40 hover:text-amber-300"
              title="このコースの進捗をリセット"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              進捗リセット
            </button>
            {!selectedCourse.isBuiltin && (
              <button
                onClick={() => onDeleteCourse(selectedCourse.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/50 px-2.5 py-1.5 text-xs text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
                title="このカスタムコースを削除"
              >
                <Trash2 className="h-3.5 w-3.5" />
                削除
              </button>
            )}
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6">
          <div className="mb-2 flex items-end justify-between">
            <div>
              <span className="text-xs font-medium text-slate-400">
                コース全体習熟度（ゴール: 100%）
              </span>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-white">
                  {stats.overallProgress}%
                </span>
                <span className="text-xs text-slate-400">
                  定着済み {stats.masteredCount} / {stats.totalQuestions} 問
                </span>
              </div>
            </div>
            <div className="text-right text-xs text-slate-400">
              回答済み: {stats.answeredCount} / {stats.totalQuestions}
            </div>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${stats.overallProgress}%` }}
            />
          </div>
        </div>

        {/* Action Cards for Quick Study */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            onClick={() => onStartQuiz({ type: "due" })}
            disabled={stats.dueCount === 0}
            className={cn(
              "group flex flex-col justify-between rounded-xl border p-4 text-left transition",
              stats.dueCount > 0
                ? "border-amber-500/40 bg-amber-500/10 hover:border-amber-400/70 hover:bg-amber-500/15"
                : "cursor-not-allowed border-slate-800/70 bg-slate-900/40 opacity-50"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <Clock className="h-4 w-4" />
                今日の復習 (SRS)
              </span>
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-200">
                {stats.dueCount}問
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              忘却曲線に沿って復習タイミングが来た問題を出題
            </p>
          </button>

          <button
            onClick={() => onStartQuiz({ type: "unseen" })}
            disabled={stats.unseenCount === 0}
            className={cn(
              "group flex flex-col justify-between rounded-xl border p-4 text-left transition",
              stats.unseenCount > 0
                ? "border-indigo-500/40 bg-indigo-500/10 hover:border-indigo-400/70 hover:bg-indigo-500/15"
                : "cursor-not-allowed border-slate-800/70 bg-slate-900/40 opacity-50"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                <Sparkles className="h-4 w-4" />
                未学習を進める
              </span>
              <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-xs font-bold text-indigo-200">
                残 {stats.unseenCount}問
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              まだ解いていない問題から最大5問ずつサクッと挑戦
            </p>
          </button>

          <button
            onClick={() => onStartQuiz({ type: "quick5" })}
            disabled={stats.dueCount + stats.unseenCount === 0}
            className={cn(
              "group flex flex-col justify-between rounded-xl border p-4 text-left transition",
              stats.dueCount + stats.unseenCount > 0
                ? "border-emerald-500/30 bg-emerald-500/10 hover:border-emerald-400/60 hover:bg-emerald-500/15"
                : "cursor-not-allowed border-slate-800/70 bg-slate-900/40 opacity-50"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <Flame className="h-4 w-4" />
                隙間時間5問ドリル
              </span>
              {stats.dueCount + stats.unseenCount > 0 ? (
                <Play className="h-4 w-4 text-emerald-300 transition group-hover:translate-x-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              )}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {stats.dueCount + stats.unseenCount > 0
                ? "復習期限が来た問題・未学習から最大5問（復習待ちは除外）"
                : "今の復習・未学習はすべて完了！次回期限まで待機中です"}
            </p>
          </button>

          <button
            onClick={() => onStartQuiz({ type: "all" })}
            className="group flex flex-col justify-between rounded-xl border border-slate-700/80 bg-slate-800/40 p-4 text-left transition hover:border-slate-600 hover:bg-slate-800/70"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Target className="h-4 w-4" />
                全問通しチャレンジ
              </span>
              <span className="text-xs text-slate-400">
                {stats.totalQuestions}問
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              コース内のすべての問題を順番に解いて総復習
            </p>
          </button>
        </div>
      </section>

      {/* Radar Chart & Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              分野別スキルバランス
            </h3>
            <span className="text-xs text-slate-400">習熟度 (0〜100%)</span>
          </div>
          <CategoryRadarChart stats={stats.categoryStats} />
          <p className="mt-2 text-center text-xs text-slate-500">
            へこんでいる分野を右の一覧から選ぶと集中演習できます
          </p>
        </section>

        <section className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              分野別ドリル（タップで集中演習）
            </h3>
            <span className="text-xs text-slate-400">
              全 {selectedCourse.categories.length} 分野
            </span>
          </div>

          <div className="space-y-3">
            {stats.categoryStats.map((cat) => {
              const catInfo = selectedCourse.categories.find(
                (c) => c.id === cat.categoryId
              );
              return (
                <button
                  key={cat.categoryId}
                  onClick={() =>
                    onStartQuiz({
                      type: "category",
                      categoryId: cat.categoryId,
                    })
                  }
                  className="group w-full rounded-xl border border-slate-800/80 bg-slate-950/50 p-3.5 text-left transition hover:border-indigo-500/50 hover:bg-slate-900"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-100 group-hover:text-indigo-300">
                          {cat.categoryName}
                        </span>
                        {cat.averageMastery >= 80 && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        )}
                        {cat.dueCount > 0 && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                            復習 {cat.dueCount}
                          </span>
                        )}
                      </div>
                      {catInfo?.description && (
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {catInfo.description}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-sm font-bold tabular-nums text-white">
                        {cat.averageMastery}%
                      </span>
                      <div className="text-[11px] text-slate-500">
                        全{cat.totalQuestions}問 / 未学習{" "}
                        {cat.totalQuestions - cat.answeredCount} / 定着{" "}
                        {cat.masteredCount}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-300",
                        cat.averageMastery >= 80
                          ? "bg-emerald-400"
                          : cat.averageMastery >= 40
                          ? "bg-indigo-400"
                          : "bg-slate-500"
                      )}
                      style={{ width: `${cat.averageMastery}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
