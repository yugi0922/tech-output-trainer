import type { Course, ProgressMap, QuestionProgress } from "@/types/course";
import { EMPTY_GUIDE_STATE, type GuideUserState } from "@/data/guides";
import { makeProgressKey } from "./srs";

/**
 * 永続化レイヤーの抽象インターフェース
 * 将来 Supabase 等へ移行する際は、このインターフェースを実装した
 * SupabaseRepository に差し替えるだけで UI 側の変更を最小限に抑えられます。
 */
export interface DrillRepository {
  getCustomCourses(): Course[];
  saveCustomCourse(course: Course): void;
  deleteCustomCourse(courseId: string): void;
  getProgressMap(): ProgressMap;
  saveQuestionProgress(progress: QuestionProgress): void;
  resetCourseProgress(courseId: string): void;
  getGuideState(): GuideUserState;
  saveGuideState(state: GuideUserState): void;
  exportAllData(): string;
}

const CUSTOM_COURSES_KEY = "arch_drill_custom_courses_v1";
const PROGRESS_KEY = "arch_drill_progress_v1";
const GUIDE_STATE_KEY = "arch_drill_guide_state_v1";

class LocalStorageRepository implements DrillRepository {
  private isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  getCustomCourses(): Course[] {
    if (!this.isBrowser()) return [];
    try {
      const raw = window.localStorage.getItem(CUSTOM_COURSES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveCustomCourse(course: Course): void {
    if (!this.isBrowser()) return;
    const current = this.getCustomCourses();
    const idx = current.findIndex((c) => c.id === course.id);
    const toSave: Course = {
      ...course,
      isBuiltin: false,
      createdAt: course.createdAt ?? new Date().toISOString(),
    };
    if (idx >= 0) {
      current[idx] = toSave;
    } else {
      current.push(toSave);
    }
    window.localStorage.setItem(CUSTOM_COURSES_KEY, JSON.stringify(current));
  }

  deleteCustomCourse(courseId: string): void {
    if (!this.isBrowser()) return;
    const current = this.getCustomCourses().filter((c) => c.id !== courseId);
    window.localStorage.setItem(CUSTOM_COURSES_KEY, JSON.stringify(current));
    this.resetCourseProgress(courseId);
  }

  getProgressMap(): ProgressMap {
    if (!this.isBrowser()) return {};
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      if (!raw) return {};
      return JSON.parse(raw) as ProgressMap;
    } catch {
      return {};
    }
  }

  saveQuestionProgress(progress: QuestionProgress): void {
    if (!this.isBrowser()) return;
    const map = this.getProgressMap();
    map[makeProgressKey(progress.courseId, progress.questionId)] = progress;
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  }

  resetCourseProgress(courseId: string): void {
    if (!this.isBrowser()) return;
    const map = this.getProgressMap();
    const prefix = `${courseId}::`;
    for (const key of Object.keys(map)) {
      if (key.startsWith(prefix)) {
        delete map[key];
      }
    }
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  }

  getGuideState(): GuideUserState {
    if (!this.isBrowser()) return EMPTY_GUIDE_STATE;
    try {
      const raw = window.localStorage.getItem(GUIDE_STATE_KEY);
      if (!raw) return EMPTY_GUIDE_STATE;
      const parsed = JSON.parse(raw) as Partial<GuideUserState>;
      return {
        readIds: Array.isArray(parsed.readIds) ? parsed.readIds : [],
        bookmarkedIds: Array.isArray(parsed.bookmarkedIds)
          ? parsed.bookmarkedIds
          : [],
      };
    } catch {
      return EMPTY_GUIDE_STATE;
    }
  }

  saveGuideState(state: GuideUserState): void {
    if (!this.isBrowser()) return;
    window.localStorage.setItem(GUIDE_STATE_KEY, JSON.stringify(state));
  }

  exportAllData(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        customCourses: this.getCustomCourses(),
        progress: this.getProgressMap(),
      },
      null,
      2
    );
  }
}

export const drillRepository: DrillRepository = new LocalStorageRepository();
