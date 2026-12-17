"use client";

import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  CloudOff,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Moon,
  Play,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Trash2,
} from "lucide-react";
import type { Course } from "@/types/course";
import type { GuideUserState, StudyGuide } from "@/data/guides";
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
  guides: StudyGuide[];
  guideState: GuideUserState;
  theme: "dark" | "light";
  userEmail: string | null;
  syncing: boolean;
  supabaseConfigured: boolean;
  onToggleTheme: () => void;
  onSelectCourse: (courseId: string) => void;
  onStartQuiz: (mode: QuizMode) => void;
  onOpenGuide: (guide: StudyGuide) => void;
  onDeleteGuide: (guideId: string) => void;
  onToggleGuideRead: (guideId: string) => void;
  onToggleGuideBookmark: (guideId: string) => void;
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
  guides,
  guideState,
  theme,
  userEmail,
  syncing,
  supabaseConfigured,
  onToggleTheme,
  onSelectCourse,
  onStartQuiz,
  onOpenGuide,
  onDeleteGuide,
  onToggleGuideRead,
  onToggleGuideBookmark,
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7931e] text-white shadow-sm shadow-[#f7931e]/25">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-main)]">
              Tech Output Trainer
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              エンジニアリング知識のアウトプット定着アプリ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
            title={
              theme === "dark"
                ? "ライトモードに切り替え"
                : "ダークモードに切り替え"
            }
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#f7931e]" />
                <span className="hidden sm:inline">ライト</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-700" />
                <span className="hidden sm:inline">ダーク</span>
              </>
            )}
          </button>

          <button
            onClick={onOpenAuth}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition",
              userEmail
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                : "border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
            )}
            title="クラウド同期・アカウント設定"
          >
            {userEmail ? (
              <>
                <Cloud className="h-3.5 w-3.5" />
                <span>{syncing ? "同期中..." : userEmail.split("@")[0]}</span>
              </>
            ) : (
              <>
                <CloudOff className="h-3.5 w-3.5" />
                <span>
                  {supabaseConfigured ? "ログインして同期" : "ローカル保存"}
                </span>
              </>
            )}
          </button>

          <button
            onClick={onExportData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
            title="学習データとカスタム教材をJSONエクスポート"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">バックアップ</span>
          </button>

          <button
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#f7931e] px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-[#f7931e]/25 transition hover:bg-[var(--openid-hover)]"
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
                  ? "border-[#f7931e]/70 bg-[var(--openid-soft)] text-[var(--openid-text)] shadow-sm"
                  : "border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
              )}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>{course.title}</span>
              <span className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]">
                {course.questions.length}問
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Course Hero Card */}
      <section
        className="mb-6 rounded-2xl border border-[var(--border-main)] p-5 shadow-sm sm:p-6"
        style={{
          background:
            "linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-surface) 60%, var(--bg-hero-end) 100%)",
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {selectedCourse.isBuiltin ? (
                <span className="rounded-full border border-[#f7931e]/40 bg-[var(--openid-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--openid-text)]">
                  標準コース
                </span>
              ) : (
                <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  インポート教材
                </span>
              )}
              {selectedCourse.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-muted)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <h2 className="text-xl font-bold text-[var(--text-main)] sm:text-2xl">
              {selectedCourse.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
              {selectedCourse.description}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start">
            <button
              onClick={() => onResetProgress(selectedCourse.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] transition hover:border-[#f7931e]/50 hover:text-[var(--openid-text)]"
              title="このコースの進捗をリセット"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              進捗リセット
            </button>
            {!selectedCourse.isBuiltin && (
              <button
                onClick={() => onDeleteCourse(selectedCourse.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] transition hover:border-rose-500/50 hover:text-rose-500"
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
              <span className="text-xs font-medium text-[var(--text-muted)]">
                コース全体習熟度（ゴール: 100%）
              </span>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-[var(--text-main)]">
                  {stats.overallProgress}%
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  定着済み {stats.masteredCount} / {stats.totalQuestions} 問
                </span>
              </div>
            </div>
            <div className="text-right text-xs text-[var(--text-muted)]">
              回答済み: {stats.answeredCount} / {stats.totalQuestions}
            </div>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#f7931e] via-amber-500 to-emerald-500 transition-all duration-500"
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
                ? "border-[#f7931e]/50 bg-[var(--openid-soft)] hover:border-[#f7931e]"
                : "cursor-not-allowed border-[var(--border-main)] bg-[var(--bg-subtle)] opacity-55"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--openid-text)]">
                <Clock className="h-4 w-4" />
                今日の復習
              </span>
              <span className="rounded-full bg-[#f7931e]/20 px-2 py-0.5 text-xs font-bold text-[var(--openid-text)]">
                {stats.dueCount}問
              </span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              復習タイミングが来た問題・間違えた問題を出題
            </p>
          </button>

          <button
            onClick={() => onStartQuiz({ type: "unseen" })}
            disabled={stats.unseenCount === 0}
            className={cn(
              "group flex flex-col justify-between rounded-xl border p-4 text-left transition",
              stats.unseenCount > 0
                ? "border-sky-500/40 bg-sky-500/10 hover:border-sky-500/70"
                : "cursor-not-allowed border-[var(--border-main)] bg-[var(--bg-subtle)] opacity-55"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
                <Sparkles className="h-4 w-4" />
                未学習を進める
              </span>
              <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-xs font-bold text-sky-700 dark:text-sky-200">
                残 {stats.unseenCount}問
              </span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              まだ解いていない問題から最大5問ずつサクッと挑戦
            </p>
          </button>

          <button
            onClick={() => onStartQuiz({ type: "quick5" })}
            disabled={stats.dueCount + stats.unseenCount === 0}
            className={cn(
              "group flex flex-col justify-between rounded-xl border p-4 text-left transition",
              stats.dueCount + stats.unseenCount > 0
                ? "border-emerald-500/40 bg-emerald-500/10 hover:border-emerald-500/70"
                : "cursor-not-allowed border-[var(--border-main)] bg-[var(--bg-subtle)] opacity-55"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Flame className="h-4 w-4" />
                隙間時間5問ドリル
              </span>
              {stats.dueCount + stats.unseenCount > 0 ? (
                <Play className="h-4 w-4 text-emerald-600 transition group-hover:translate-x-0.5 dark:text-emerald-300" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              )}
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              {stats.dueCount + stats.unseenCount > 0
                ? "復習期限が来た問題・未学習から最大5問（復習待ちは除外）"
                : "今の復習・未学習はすべて完了！次回期限まで待機中です"}
            </p>
          </button>

          <button
            onClick={() => onStartQuiz({ type: "all" })}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4 text-left transition hover:border-[var(--border-strong)]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-main)]">
                <Target className="h-4 w-4 text-[#f7931e]" />
                全問通しチャレンジ
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                {stats.totalQuestions}問
              </span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              コース内のすべての問題を順番に解いて総復習
            </p>
          </button>
        </div>
      </section>

      {/* Radar Chart & Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 shadow-sm lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              分野別スキルバランス
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              習熟度 (0〜100%)
            </span>
          </div>
          <CategoryRadarChart stats={stats.categoryStats} theme={theme} />
          <p className="mt-2 text-center text-xs text-[var(--text-subtle)]">
            へこんでいる分野を右の一覧から選ぶと集中演習できます
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              分野別ドリル（タップで集中演習）
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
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
                  className="group w-full rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-3.5 text-left transition hover:border-[#f7931e]/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--text-main)] group-hover:text-[var(--openid-text)]">
                          {cat.categoryName}
                        </span>
                        {cat.averageMastery >= 80 && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        )}
                        {cat.dueCount > 0 && (
                          <span className="rounded bg-[var(--openid-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--openid-text)]">
                            復習 {cat.dueCount}
                          </span>
                        )}
                      </div>
                      {catInfo?.description && (
                        <p className="mt-0.5 truncate text-xs text-[var(--text-subtle)]">
                          {catInfo.description}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-sm font-bold tabular-nums text-[var(--text-main)]">
                        {cat.averageMastery}%
                      </span>
                      <div className="text-[11px] text-[var(--text-subtle)]">
                        全{cat.totalQuestions}問 / 未学習{" "}
                        {cat.totalQuestions - cat.answeredCount} / 定着{" "}
                        {cat.masteredCount}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-main)]">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-300",
                        cat.averageMastery >= 80
                          ? "bg-emerald-500"
                          : cat.averageMastery >= 40
                          ? "bg-[#f7931e]"
                          : "bg-slate-400 dark:bg-slate-500"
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

      {/* Catch-up Study Guides (ログインユーザー専用マイガイド) */}
      <section className="mt-6 rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#f7931e]" />
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              マイ解説ガイド（図解・シーケンス付きHTML）
            </h3>
          </div>
          {userEmail && (
            <span className="text-xs text-[var(--text-muted)]">
              全 {guides.length} 本 / 読了{" "}
              {
                guides.filter((g) => guideState.readIds.includes(g.id)).length
              }{" "}
              本（アカウントに同期中）
            </span>
          )}
        </div>

        {!userEmail ? (
          <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4 sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              ログインすると、回答後に「深掘り解説ガイドを作成」ボタンから生成したあなた専用の図解HTMLガイドがここに保存・同期されます。
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="shrink-0 rounded-lg bg-[#f7931e] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--openid-hover)]"
            >
              ログインして使う
            </button>
          </div>
        ) : guides.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4 text-xs text-[var(--text-muted)]">
            まだ解説ガイドがありません。問題を解いたあとの「深掘り解説ガイドを作成」ボタンから自分専用の図解HTMLを作成できます。
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {guides.map((guide) => {
              const isRead = guideState.readIds.includes(guide.id);
              const isBookmarked = guideState.bookmarkedIds.includes(guide.id);
              return (
                <div
                  key={guide.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4 transition hover:border-[#f7931e]/60"
                >
                  <div>
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {guide.isGenerated && (
                          <span className="rounded-md bg-[var(--openid-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--openid-text)]">
                            AI生成
                          </span>
                        )}
                        {guide.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleGuideRead(guide.id)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition",
                            isRead
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                          )}
                          title="読了ステータスを切り替え"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {isRead ? "読了" : "未読"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleGuideBookmark(guide.id)}
                          className={cn(
                            "rounded-md border p-1 transition",
                            isBookmarked
                              ? "border-[#f7931e]/50 bg-[var(--openid-soft)] text-[#f7931e]"
                              : "border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[#f7931e]"
                          )}
                          title="ブックマーク"
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isBookmarked ? "currentColor" : "none"}
                          />
                        </button>
                        {guide.isGenerated && (
                          <button
                            type="button"
                            onClick={() => onDeleteGuide(guide.id)}
                            className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-1 text-[var(--text-muted)] transition hover:border-rose-500/50 hover:text-rose-500"
                            title="この解説ガイドを削除"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h4 className="text-sm font-bold text-[var(--text-main)]">
                      {guide.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                      {guide.summary}
                    </p>
                  </div>

                  <div className="mt-3 border-t border-[var(--border-main)] pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenGuide(guide)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--openid-text)] hover:underline"
                    >
                      図解HTMLガイドを開く
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
