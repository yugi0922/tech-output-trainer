import type {
  Course,
  ProgressMap,
  QuestionProgress,
  ReviewRating,
} from "@/types/course";

export function makeProgressKey(courseId: string, questionId: string): string {
  return `${courseId}::${questionId}`;
}

export function isDueForReview(
  progress: QuestionProgress | undefined,
  now: Date = new Date()
): boolean {
  if (!progress) return false;
  return new Date(progress.nextReviewAt).getTime() <= now.getTime();
}

export function calculateNextReview(
  current: QuestionProgress | undefined,
  courseId: string,
  questionId: string,
  isCorrect: boolean,
  rating: ReviewRating,
  now: Date = new Date()
): QuestionProgress {
  const prevReps = current?.repetitions ?? 0;
  const prevInterval = current?.intervalDays ?? 0;
  const prevEase = current?.easeFactor ?? 2.5;
  const totalAttempts = (current?.totalAttempts ?? 0) + 1;
  const correctAttempts = (current?.correctAttempts ?? 0) + (isCorrect ? 1 : 0);

  let repetitions = prevReps;
  let intervalDays = prevInterval;
  let easeFactor = prevEase;

  if (!isCorrect || rating === "again") {
    repetitions = 0;
    intervalDays = 0; // 即座に「今日の復習」キューに入る
    easeFactor = Math.max(1.3, prevEase - 0.2);
  } else {
    repetitions = prevReps + 1;
    if (rating === "hard") {
      intervalDays = prevReps === 0 ? 1 : Math.max(1, Math.round(prevInterval * 1.2));
      easeFactor = Math.max(1.3, prevEase - 0.15);
    } else if (rating === "good") {
      if (repetitions === 1) intervalDays = 1;
      else if (repetitions === 2) intervalDays = 4;
      else intervalDays = Math.round(prevInterval * prevEase);
    } else {
      // easy
      if (repetitions === 1) intervalDays = 3;
      else if (repetitions === 2) intervalDays = 7;
      else intervalDays = Math.round(prevInterval * prevEase * 1.3);
      easeFactor = Math.min(3.0, prevEase + 0.15);
    }
  }

  // Mastery score (0-100): combines streak, accuracy, and rating
  const accuracy = correctAttempts / totalAttempts;
  const streakBonus = Math.min(1, repetitions / 3);
  const ratingFactor =
    !isCorrect || rating === "again"
      ? 0.25
      : rating === "hard"
      ? 0.7
      : rating === "good"
      ? 0.9
      : 1.0;

  const rawMastery = Math.round(
    (accuracy * 45 + streakBonus * 45 + ratingFactor * 10)
  );
  const masteryScore = Math.max(0, Math.min(100, rawMastery));

  const nextReviewMs = now.getTime() + intervalDays * 24 * 60 * 60 * 1000;

  return {
    questionId,
    courseId,
    repetitions,
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    nextReviewAt: new Date(nextReviewMs).toISOString(),
    lastReviewedAt: now.toISOString(),
    totalAttempts,
    correctAttempts,
    masteryScore,
  };
}

export interface CategoryStat {
  categoryId: string;
  categoryName: string;
  totalQuestions: number;
  answeredCount: number;
  masteredCount: number;
  dueCount: number;
  averageMastery: number; // 0 - 100
}

export interface CourseStats {
  totalQuestions: number;
  answeredCount: number;
  masteredCount: number; // masteryScore >= 75
  dueCount: number;
  unseenCount: number;
  overallProgress: number; // 0 - 100
  categoryStats: CategoryStat[];
}

export function computeCourseStats(
  course: Course,
  progressMap: ProgressMap,
  now: Date = new Date()
): CourseStats {
  const totalQuestions = course.questions.length;
  let answeredCount = 0;
  let masteredCount = 0;
  let dueCount = 0;
  let masterySum = 0;

  const catBuckets = new Map<
    string,
    {
      total: number;
      answered: number;
      mastered: number;
      due: number;
      masterySum: number;
    }
  >();

  for (const cat of course.categories) {
    catBuckets.set(cat.id, {
      total: 0,
      answered: 0,
      mastered: 0,
      due: 0,
      masterySum: 0,
    });
  }

  for (const q of course.questions) {
    const key = makeProgressKey(course.id, q.id);
    const p = progressMap[key];
    const bucket = catBuckets.get(q.categoryId);

    if (bucket) bucket.total += 1;

    if (p) {
      answeredCount += 1;
      masterySum += p.masteryScore;
      if (bucket) {
        bucket.answered += 1;
        bucket.masterySum += p.masteryScore;
      }
      if (p.masteryScore >= 75) {
        masteredCount += 1;
        if (bucket) bucket.mastered += 1;
      }
      if (isDueForReview(p, now)) {
        dueCount += 1;
        if (bucket) bucket.due += 1;
      }
    }
  }

  const categoryStats: CategoryStat[] = course.categories.map((cat) => {
    const b = catBuckets.get(cat.id)!;
    return {
      categoryId: cat.id,
      categoryName: cat.name,
      totalQuestions: b.total,
      answeredCount: b.answered,
      masteredCount: b.mastered,
      dueCount: b.due,
      averageMastery: b.total > 0 ? Math.round(b.masterySum / b.total) : 0,
    };
  });

  return {
    totalQuestions,
    answeredCount,
    masteredCount,
    dueCount,
    unseenCount: totalQuestions - answeredCount,
    overallProgress:
      totalQuestions > 0 ? Math.round(masterySum / totalQuestions) : 0,
    categoryStats,
  };
}

export function formatIntervalLabel(days: number): string {
  if (days <= 0) return "今すぐ復習";
  if (days < 0.05) return "15分後";
  if (days < 1) return `${Math.round(days * 24)}時間後`;
  if (days === 1) return "1日後";
  return `${days}日後`;
}
