"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { BUILTIN_COURSES } from "@/data/oauth-oidc-course";
import {
  BUILTIN_STUDY_GUIDES,
  EMPTY_GUIDE_STATE,
  type GuideUserState,
  type StudyGuide,
} from "@/data/guides";
import {
  calculateNextReview,
  computeCourseStats,
  isDueForReview,
  makeProgressKey,
} from "@/lib/srs";
import { drillRepository } from "@/lib/storage";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { supabaseRepository } from "@/lib/supabase-storage";
import type { Course, ProgressMap, Question, ReviewRating } from "@/types/course";
import { DashboardView, type QuizMode } from "./DashboardView";
import { QuizSessionView } from "./QuizSessionView";
import { ImportModal } from "./ImportModal";
import { AuthModal } from "./AuthModal";
import { GuideViewerModal } from "./GuideViewerModal";

export function ArchDrillApp() {
  const [user, setUser] = useState<User | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [customCourses, setCustomCourses] = useState<Course[]>([]);
  const [progressMap, setProgressMap] = useState<ProgressMap>({});
  const [userGuides, setUserGuides] = useState<StudyGuide[]>([]);
  const [guideState, setGuideState] =
    useState<GuideUserState>(EMPTY_GUIDE_STATE);
  const [viewingGuide, setViewingGuide] = useState<StudyGuide | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    BUILTIN_COURSES[0].id
  );
  const [activeQuestions, setActiveQuestions] = useState<Question[] | null>(
    null
  );
  const [sessionKey, setSessionKey] = useState(0);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [hydrated, setHydrated] = useState(false);

  const supabaseConfigured = isSupabaseConfigured();

  useEffect(() => {
    const saved = window.localStorage.getItem("tot_theme");
    const initial: "dark" | "light" = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  function handleToggleTheme() {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      window.localStorage.setItem("tot_theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }

  const loadCloudData = useCallback(async (userId: string) => {
    setSyncing(true);
    setSyncError(null);
    try {
      const [courses, progress, guidesState, savedGuides] = await Promise.all([
        supabaseRepository.getCustomCourses(userId),
        supabaseRepository.getProgressMap(userId),
        supabaseRepository.getGuideState(userId),
        supabaseRepository.getUserGuides(userId),
      ]);
      setCustomCourses(courses);
      setProgressMap(progress);
      setGuideState(guidesState);
      setUserGuides(savedGuides);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : "クラウド同期に失敗しました"
      );
    } finally {
      setSyncing(false);
    }
  }, []);

  const loadLocalData = useCallback(() => {
    setCustomCourses(drillRepository.getCustomCourses());
    setProgressMap(drillRepository.getProgressMap());
    setGuideState(drillRepository.getGuideState());
    setUserGuides([]);
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      loadLocalData();
      setHydrated(true);
      return;
    }

    let active = true;

    client.auth.getSession().then(({ data }) => {
      if (!active) return;
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        loadCloudData(currentUser.id).finally(() => {
          if (active) setHydrated(true);
        });
      } else {
        loadLocalData();
        setHydrated(true);
      }
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        loadCloudData(nextUser.id);
      } else {
        loadLocalData();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadCloudData, loadLocalData]);

  const allCourses = useMemo(
    () => [...BUILTIN_COURSES, ...customCourses],
    [customCourses]
  );

  const selectedCourse = useMemo(
    () =>
      allCourses.find((c) => c.id === selectedCourseId) ?? BUILTIN_COURSES[0],
    [allCourses, selectedCourseId]
  );

  const stats = useMemo(
    () => computeCourseStats(selectedCourse, progressMap),
    [selectedCourse, progressMap]
  );

  const visibleGuides = useMemo(() => {
    if (!user) return [];
    const ownerEmail = process.env.NEXT_PUBLIC_OWNER_EMAIL?.trim().toLowerCase();
    const includeBuiltin =
      !ownerEmail || user.email?.toLowerCase() === ownerEmail;
    return includeBuiltin
      ? [...userGuides, ...BUILTIN_STUDY_GUIDES]
      : userGuides;
  }, [user, userGuides]);

  const localDataCount = useMemo(() => {
    if (!hydrated) return { courses: 0, progress: 0 };
    return {
      courses: drillRepository.getCustomCourses().length,
      progress: Object.keys(drillRepository.getProgressMap()).length,
    };
  }, [hydrated, showAuthModal]);

  function handleStartQuiz(mode: QuizMode) {
    const now = new Date();
    const qs = selectedCourse.questions;
    let picked: Question[] = [];

    if (mode.type === "due") {
      picked = qs.filter((q) =>
        isDueForReview(progressMap[makeProgressKey(selectedCourse.id, q.id)], now)
      );
    } else if (mode.type === "unseen") {
      picked = qs
        .filter((q) => !progressMap[makeProgressKey(selectedCourse.id, q.id)])
        .slice(0, 5);
    } else if (mode.type === "quick5") {
      // Only pick due-for-review or unseen questions (skip recently mastered ones waiting for next SRS date)
      const eligible = qs.filter((q) => {
        const p = progressMap[makeProgressKey(selectedCourse.id, q.id)];
        return !p || isDueForReview(p, now);
      });
      const scored = eligible.map((q) => {
        const p = progressMap[makeProgressKey(selectedCourse.id, q.id)];
        const priority = p ? 300 - p.masteryScore : 200;
        return { q, priority: priority + Math.random() * 10 };
      });
      scored.sort((a, b) => b.priority - a.priority);
      picked = scored.slice(0, 5).map((s) => s.q);
    } else if (mode.type === "category") {
      const catQs = qs.filter((q) => q.categoryId === mode.categoryId);
      const dueOnly = catQs.filter((q) =>
        isDueForReview(progressMap[makeProgressKey(selectedCourse.id, q.id)], now)
      );
      const unseenOnly = catQs.filter(
        (q) => !progressMap[makeProgressKey(selectedCourse.id, q.id)]
      );
      const dueAndUnseen = [...dueOnly, ...unseenOnly];
      picked =
        dueAndUnseen.length > 0 ? dueAndUnseen.slice(0, 5) : catQs.slice(0, 5);
    } else {
      picked = [...qs];
    }

    if (picked.length > 0) {
      setSessionKey((k) => k + 1);
      setActiveQuestions(picked);
    }
  }

  function handleRetryQuestions(retryQuestions: Question[]) {
    if (retryQuestions.length === 0) return;
    setSessionKey((k) => k + 1);
    setActiveQuestions(retryQuestions);
  }

  function handleRecordAnswer(
    questionId: string,
    isCorrect: boolean,
    rating: ReviewRating
  ) {
    const key = makeProgressKey(selectedCourse.id, questionId);
    const nextProgress = calculateNextReview(
      progressMap[key],
      selectedCourse.id,
      questionId,
      isCorrect,
      rating
    );

    // Optimistic UI update
    setProgressMap((prev) => ({ ...prev, [key]: nextProgress }));

    if (user) {
      supabaseRepository
        .saveQuestionProgress(user.id, nextProgress)
        .catch((err) => {
          setSyncError(
            err instanceof Error ? err.message : "進捗のクラウド保存に失敗しました"
          );
        });
    } else {
      drillRepository.saveQuestionProgress(nextProgress);
    }
  }

  function handleImportCourse(course: Course) {
    const toSave: Course = {
      ...course,
      isBuiltin: false,
      createdAt: course.createdAt ?? new Date().toISOString(),
    };

    setCustomCourses((prev) => {
      const idx = prev.findIndex((c) => c.id === toSave.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = toSave;
        return copy;
      }
      return [...prev, toSave];
    });
    setSelectedCourseId(toSave.id);

    if (user) {
      supabaseRepository.saveCustomCourse(user.id, toSave).catch((err) => {
        setSyncError(
          err instanceof Error ? err.message : "教材のクラウド保存に失敗しました"
        );
      });
    } else {
      drillRepository.saveCustomCourse(toSave);
    }
  }

  function handleDeleteCourse(courseId: string) {
    if (!window.confirm("このカスタムコースと学習履歴を削除しますか？")) return;

    setCustomCourses((prev) => prev.filter((c) => c.id !== courseId));
    setProgressMap((prev) => {
      const copy = { ...prev };
      const prefix = `${courseId}::`;
      for (const k of Object.keys(copy)) {
        if (k.startsWith(prefix)) delete copy[k];
      }
      return copy;
    });
    setSelectedCourseId(BUILTIN_COURSES[0].id);

    if (user) {
      supabaseRepository.deleteCustomCourse(user.id, courseId).catch((err) => {
        setSyncError(
          err instanceof Error ? err.message : "コースの削除に失敗しました"
        );
      });
    } else {
      drillRepository.deleteCustomCourse(courseId);
    }
  }

  function persistGuideState(next: GuideUserState) {
    setGuideState(next);
    if (user) {
      supabaseRepository.saveGuideState(user.id, next).catch((err) => {
        setSyncError(
          err instanceof Error
            ? err.message
            : "ガイド状態のクラウド保存に失敗しました"
        );
      });
    } else {
      drillRepository.saveGuideState(next);
    }
  }

  function handleToggleGuideRead(guideId: string) {
    const exists = guideState.readIds.includes(guideId);
    const readIds = exists
      ? guideState.readIds.filter((id) => id !== guideId)
      : [...guideState.readIds, guideId];
    persistGuideState({ ...guideState, readIds });
  }

  function handleMarkGuideRead(guideId: string) {
    if (guideState.readIds.includes(guideId)) return;
    persistGuideState({
      ...guideState,
      readIds: [...guideState.readIds, guideId],
    });
  }

  function handleToggleGuideBookmark(guideId: string) {
    const exists = guideState.bookmarkedIds.includes(guideId);
    const bookmarkedIds = exists
      ? guideState.bookmarkedIds.filter((id) => id !== guideId)
      : [...guideState.bookmarkedIds, guideId];
    persistGuideState({ ...guideState, bookmarkedIds });
  }

  function handleOpenGuide(guide: StudyGuide) {
    setViewingGuide(guide);
    handleMarkGuideRead(guide.id);
  }

  function handleDeleteGuide(guideId: string) {
    if (!user) return;
    if (!window.confirm("このAI生成解説ガイドを削除しますか？")) return;
    setUserGuides((prev) => prev.filter((g) => g.id !== guideId));
    supabaseRepository.deleteUserGuide(user.id, guideId).catch((err) => {
      setSyncError(
        err instanceof Error ? err.message : "ガイドの削除に失敗しました"
      );
    });
  }

  async function handleGenerateGuide(question: Question, categoryName: string) {
    const client = getSupabaseClient();
    if (!client || !user) {
      throw new Error("解説ガイドの生成にはログインが必要です。");
    }
    const { data: sessionData } = await client.auth.getSession();
    const accessToken = sessionData.session?.access_token;
    if (!accessToken) {
      throw new Error("認証トークンを取得できませんでした。再ログインしてください。");
    }

    const res = await fetch("/api/generate-guide", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        courseTitle: selectedCourse.title,
        categoryName,
        question,
        theme,
      }),
    });

    const data = (await res.json()) as { htmlContent?: string; error?: string };
    if (!res.ok || !data.htmlContent) {
      throw new Error(data.error ?? "解説ガイドの生成に失敗しました。");
    }

    const newGuide: StudyGuide = {
      id: `ai-${question.id}-${Date.now()}`,
      courseId: selectedCourse.id,
      questionId: question.id,
      title: `${question.title} — 深掘り解説ガイド`,
      summary: question.whyItMatters ?? question.explanation.slice(0, 110),
      htmlContent: data.htmlContent,
      tags: [categoryName, "AI生成HTML"],
      isGenerated: true,
      createdAt: new Date().toISOString(),
    };

    await supabaseRepository.saveUserGuide(user.id, newGuide);
    setUserGuides((prev) => [newGuide, ...prev]);
    handleOpenGuide(newGuide);
  }

  function handleResetProgress(courseId: string) {
    if (!window.confirm("このコースの進捗・復習履歴をリセットしますか？"))
      return;

    setProgressMap((prev) => {
      const copy = { ...prev };
      const prefix = `${courseId}::`;
      for (const k of Object.keys(copy)) {
        if (k.startsWith(prefix)) delete copy[k];
      }
      return copy;
    });

    if (user) {
      supabaseRepository.resetCourseProgress(user.id, courseId).catch((err) => {
        setSyncError(
          err instanceof Error ? err.message : "進捗のリセットに失敗しました"
        );
      });
    } else {
      drillRepository.resetCourseProgress(courseId);
    }
  }

  async function handleMigrateLocal() {
    if (!user) return { coursesMigrated: 0, progressMigrated: 0 };
    const localCourses = drillRepository.getCustomCourses();
    const localProgress = drillRepository.getProgressMap();
    const res = await supabaseRepository.migrateLocalDataToCloud(
      user.id,
      localCourses,
      localProgress
    );
    await loadCloudData(user.id);
    return res;
  }

  function handleExportData() {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        mode: user ? "cloud" : "local",
        customCourses,
        progress: progressMap,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tech-output-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-400">
        読み込み中...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--bg-page)] pb-12 transition-colors duration-200">
      {syncError && (
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-200">
            <span>{syncError}</span>
            <button
              onClick={() => setSyncError(null)}
              className="ml-4 font-semibold underline"
            >
              閉じる
            </button>
          </div>
        </div>
      )}

      {activeQuestions ? (
        <QuizSessionView
          key={sessionKey}
          course={selectedCourse}
          questions={activeQuestions}
          progressMap={progressMap}
          availableGuides={visibleGuides}
          isLoggedIn={Boolean(user)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onRecordAnswer={handleRecordAnswer}
          onGenerateGuide={handleGenerateGuide}
          onOpenGuide={handleOpenGuide}
          onRetryQuestions={handleRetryQuestions}
          onExit={() => setActiveQuestions(null)}
        />
      ) : (
        <DashboardView
          courses={allCourses}
          selectedCourse={selectedCourse}
          stats={stats}
          guides={visibleGuides}
          guideState={guideState}
          theme={theme}
          userEmail={user?.email ?? null}
          syncing={syncing}
          supabaseConfigured={supabaseConfigured}
          onToggleTheme={handleToggleTheme}
          onSelectCourse={setSelectedCourseId}
          onStartQuiz={handleStartQuiz}
          onOpenGuide={handleOpenGuide}
          onDeleteGuide={handleDeleteGuide}
          onToggleGuideRead={handleToggleGuideRead}
          onToggleGuideBookmark={handleToggleGuideBookmark}
          onOpenImport={() => setShowImportModal(true)}
          onOpenAuth={() => setShowAuthModal(true)}
          onDeleteCourse={handleDeleteCourse}
          onResetProgress={handleResetProgress}
          onExportData={handleExportData}
        />
      )}

      {viewingGuide && (
        <GuideViewerModal
          guide={viewingGuide}
          theme={theme}
          onClose={() => setViewingGuide(null)}
        />
      )}

      {showImportModal && (
        <ImportModal
          onClose={() => setShowImportModal(false)}
          onImport={handleImportCourse}
        />
      )}

      {showAuthModal && (
        <AuthModal
          user={user}
          localDataCount={localDataCount}
          onClose={() => setShowAuthModal(false)}
          onMigrateLocal={handleMigrateLocal}
        />
      )}
    </main>
  );
}
