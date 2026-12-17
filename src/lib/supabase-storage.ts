import type { Course, ProgressMap, QuestionProgress } from "@/types/course";
import {
  EMPTY_GUIDE_STATE,
  type GuideUserState,
  type StudyGuide,
} from "@/data/guides";
import { getSupabaseClient } from "./supabase";
import { makeProgressKey } from "./srs";

const GUIDE_STATE_COURSE_ID = "__guide_state__";
const USER_GUIDE_PREFIX = "__user_guide__:";

interface ProgressRow {
  user_id: string;
  course_id: string;
  question_id: string;
  repetitions: number;
  interval_days: number;
  ease_factor: number;
  next_review_at: string;
  last_reviewed_at: string;
  total_attempts: number;
  correct_attempts: number;
  mastery_score: number;
}

function toProgressRow(userId: string, p: QuestionProgress): ProgressRow {
  return {
    user_id: userId,
    course_id: p.courseId,
    question_id: p.questionId,
    repetitions: p.repetitions,
    interval_days: p.intervalDays,
    ease_factor: p.easeFactor,
    next_review_at: p.nextReviewAt,
    last_reviewed_at: p.lastReviewedAt,
    total_attempts: p.totalAttempts,
    correct_attempts: p.correctAttempts,
    mastery_score: p.masteryScore,
  };
}

function fromProgressRow(row: ProgressRow): QuestionProgress {
  return {
    courseId: row.course_id,
    questionId: row.question_id,
    repetitions: row.repetitions,
    intervalDays: row.interval_days,
    easeFactor: row.ease_factor,
    nextReviewAt: row.next_review_at,
    lastReviewedAt: row.last_reviewed_at,
    totalAttempts: row.total_attempts,
    correctAttempts: row.correct_attempts,
    masteryScore: row.mastery_score,
  };
}

export const supabaseRepository = {
  async getCustomCourses(userId: string): Promise<Course[]> {
    const client = getSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from("custom_courses")
      .select("course_id, course_data, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(`カスタム教材の取得に失敗しました: ${error.message}`);
    }

    return (data ?? [])
      .filter((row) => !String(row.course_id).startsWith("__"))
      .map((row) => ({
        ...(row.course_data as Course),
        isBuiltin: false,
      }));
  },

  async saveCustomCourse(userId: string, course: Course): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    const toSave: Course = {
      ...course,
      isBuiltin: false,
      createdAt: course.createdAt ?? new Date().toISOString(),
    };

    const { error } = await client.from("custom_courses").upsert(
      {
        user_id: userId,
        course_id: toSave.id,
        course_data: toSave,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,course_id" }
    );

    if (error) {
      throw new Error(`教材の保存に失敗しました: ${error.message}`);
    }
  },

  async deleteCustomCourse(userId: string, courseId: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    const { error: courseErr } = await client
      .from("custom_courses")
      .delete()
      .eq("user_id", userId)
      .eq("course_id", courseId);

    if (courseErr) {
      throw new Error(`教材の削除に失敗しました: ${courseErr.message}`);
    }

    await this.resetCourseProgress(userId, courseId);
  },

  async getProgressMap(userId: string): Promise<ProgressMap> {
    const client = getSupabaseClient();
    if (!client) return {};

    const { data, error } = await client
      .from("question_progress")
      .select("*")
      .eq("user_id", userId);

    if (error) {
      throw new Error(`学習進捗の取得に失敗しました: ${error.message}`);
    }

    const map: ProgressMap = {};
    for (const row of (data ?? []) as ProgressRow[]) {
      const p = fromProgressRow(row);
      map[makeProgressKey(p.courseId, p.questionId)] = p;
    }
    return map;
  },

  async saveQuestionProgress(
    userId: string,
    progress: QuestionProgress
  ): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    const { error } = await client.from("question_progress").upsert(
      {
        ...toProgressRow(userId, progress),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,course_id,question_id" }
    );

    if (error) {
      throw new Error(`進捗の保存に失敗しました: ${error.message}`);
    }
  },

  async resetCourseProgress(userId: string, courseId: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    const { error } = await client
      .from("question_progress")
      .delete()
      .eq("user_id", userId)
      .eq("course_id", courseId);

    if (error) {
      throw new Error(`進捗のリセットに失敗しました: ${error.message}`);
    }
  },

  async getGuideState(userId: string): Promise<GuideUserState> {
    const client = getSupabaseClient();
    if (!client) return EMPTY_GUIDE_STATE;

    const { data, error } = await client
      .from("custom_courses")
      .select("course_data")
      .eq("user_id", userId)
      .eq("course_id", GUIDE_STATE_COURSE_ID)
      .maybeSingle();

    if (error || !data?.course_data) return EMPTY_GUIDE_STATE;
    const raw = data.course_data as Partial<GuideUserState>;
    return {
      readIds: Array.isArray(raw.readIds) ? raw.readIds : [],
      bookmarkedIds: Array.isArray(raw.bookmarkedIds) ? raw.bookmarkedIds : [],
    };
  },

  async saveGuideState(userId: string, state: GuideUserState): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    const { error } = await client.from("custom_courses").upsert(
      {
        user_id: userId,
        course_id: GUIDE_STATE_COURSE_ID,
        course_data: state,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,course_id" }
    );

    if (error) {
      throw new Error(`ガイド状態の保存に失敗しました: ${error.message}`);
    }
  },

  async getUserGuides(userId: string): Promise<StudyGuide[]> {
    const client = getSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from("custom_courses")
      .select("course_id, course_data, created_at")
      .eq("user_id", userId)
      .like("course_id", `${USER_GUIDE_PREFIX}%`)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`マイガイドの取得に失敗しました: ${error.message}`);
    }

    return (data ?? []).map((row) => ({
      ...(row.course_data as StudyGuide),
      isGenerated: true,
    }));
  },

  async saveUserGuide(userId: string, guide: StudyGuide): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    const { error } = await client.from("custom_courses").upsert(
      {
        user_id: userId,
        course_id: `${USER_GUIDE_PREFIX}${guide.id}`,
        course_data: { ...guide, isGenerated: true },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,course_id" }
    );

    if (error) {
      throw new Error(`解説ガイドの保存に失敗しました: ${error.message}`);
    }
  },

  async deleteUserGuide(userId: string, guideId: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    const { error } = await client
      .from("custom_courses")
      .delete()
      .eq("user_id", userId)
      .eq("course_id", `${USER_GUIDE_PREFIX}${guideId}`);

    if (error) {
      throw new Error(`解説ガイドの削除に失敗しました: ${error.message}`);
    }
  },

  async migrateLocalDataToCloud(
    userId: string,
    localCourses: Course[],
    localProgress: ProgressMap
  ): Promise<{ coursesMigrated: number; progressMigrated: number }> {
    const client = getSupabaseClient();
    if (!client) return { coursesMigrated: 0, progressMigrated: 0 };

    if (localCourses.length > 0) {
      const rows = localCourses.map((c) => ({
        user_id: userId,
        course_id: c.id,
        course_data: { ...c, isBuiltin: false },
        updated_at: new Date().toISOString(),
      }));
      const { error } = await client
        .from("custom_courses")
        .upsert(rows, { onConflict: "user_id,course_id" });
      if (error) {
        throw new Error(`教材の移行に失敗しました: ${error.message}`);
      }
    }

    const progressValues = Object.values(localProgress);
    if (progressValues.length > 0) {
      const rows = progressValues.map((p) => ({
        ...toProgressRow(userId, p),
        updated_at: new Date().toISOString(),
      }));
      const { error } = await client
        .from("question_progress")
        .upsert(rows, { onConflict: "user_id,course_id,question_id" });
      if (error) {
        throw new Error(`進捗の移行に失敗しました: ${error.message}`);
      }
    }

    return {
      coursesMigrated: localCourses.length,
      progressMigrated: progressValues.length,
    };
  },
};
