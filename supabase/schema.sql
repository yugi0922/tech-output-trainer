-- ArchDrill Supabase Schema (PostgreSQL + Row Level Security)
-- Supabase管理画面の「SQL Editor」にそのまま貼り付けて「Run」を押してください。

-- 1. カスタム教材（AIインポートしたコース）テーブル
create table if not exists public.custom_courses (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null,
  course_data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

-- 2. 学習進捗・SRS復習スケジュールテーブル
create table if not exists public.question_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null,
  question_id text not null,
  repetitions integer not null default 0,
  interval_days double precision not null default 0,
  ease_factor double precision not null default 2.5,
  next_review_at timestamptz not null,
  last_reviewed_at timestamptz not null,
  total_attempts integer not null default 0,
  correct_attempts integer not null default 0,
  mastery_score integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, course_id, question_id)
);

-- 検索パフォーマンス用インデックス
create index if not exists idx_question_progress_user_course
  on public.question_progress (user_id, course_id);

-- 3. Row Level Security (RLS) 有効化：本人のデータのみアクセス許可
alter table public.custom_courses enable row level security;
alter table public.question_progress enable row level security;

-- custom_courses ポリシー
drop policy if exists "Users can view own custom courses" on public.custom_courses;
create policy "Users can view own custom courses"
  on public.custom_courses for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own custom courses" on public.custom_courses;
create policy "Users can insert own custom courses"
  on public.custom_courses for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own custom courses" on public.custom_courses;
create policy "Users can update own custom courses"
  on public.custom_courses for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own custom courses" on public.custom_courses;
create policy "Users can delete own custom courses"
  on public.custom_courses for delete
  using (auth.uid() = user_id);

-- question_progress ポリシー
drop policy if exists "Users can view own progress" on public.question_progress;
create policy "Users can view own progress"
  on public.question_progress for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own progress" on public.question_progress;
create policy "Users can insert own progress"
  on public.question_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own progress" on public.question_progress;
create policy "Users can update own progress"
  on public.question_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own progress" on public.question_progress;
create policy "Users can delete own progress"
  on public.question_progress for delete
  using (auth.uid() = user_id);
