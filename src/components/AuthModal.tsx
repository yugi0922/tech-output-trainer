"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  UploadCloud,
  UserPlus,
  X,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

interface AuthModalProps {
  user: User | null;
  localDataCount: { courses: number; progress: number };
  onClose: () => void;
  onMigrateLocal: () => Promise<{
    coursesMigrated: number;
    progressMigrated: number;
  }>;
}

export function AuthModal({
  user,
  localDataCount,
  onClose,
  onMigrateLocal,
}: AuthModalProps) {
  const configured = isSupabaseConfigured();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const client = getSupabaseClient();
    if (!client) return;

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === "signin") {
        const { error: signInErr } = await client.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        onClose();
      } else {
        const { data, error: signUpErr } = await client.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpErr) throw signUpErr;
        if (data.session) {
          onClose();
        } else {
          setMessage(
            "確認メールを送信しました。メール内のリンクをクリックしてからログインしてください。"
          );
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "認証処理に失敗しました"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    const client = getSupabaseClient();
    if (!client) return;
    setLoading(true);
    await client.auth.signOut();
    setLoading(false);
    onClose();
  }

  async function handleMigrate() {
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await onMigrateLocal();
      setMessage(
        `クラウドへ移行しました（教材 ${res.coursesMigrated}件 / 進捗 ${res.progressMigrated}問）`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "移行に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
              {configured ? (
                <Cloud className="h-4 w-4" />
              ) : (
                <CloudOff className="h-4 w-4 text-slate-400" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                クラウド同期（PC・スマホ連携）
              </h2>
              <p className="text-xs text-slate-400">
                Supabase で進捗とAI教材を同期します
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {!configured ? (
            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-amber-200">
                現在は<strong>ローカルモード</strong>で動作しています（Supabaseの環境変数が未設定です）。
              </div>
              <p>
                PC・スマホ間で同期を有効にするには、プロジェクト内の{" "}
                <code className="rounded bg-slate-800 px-1.5 py-0.5 text-indigo-300">
                  DEPLOY_GUIDE.md
                </code>{" "}
                の手順に沿って以下を設定してください：
              </p>
              <ol className="list-decimal space-y-1.5 pl-4 text-slate-400">
                <li>Supabase で無料プロジェクトを作成</li>
                <li>
                  <code className="text-slate-200">supabase/schema.sql</code>{" "}
                  を SQL Editor で実行
                </li>
                <li>
                  <code className="text-slate-200">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>{" "}
                  と{" "}
                  <code className="text-slate-200">
                    NEXT_PUBLIC_SUPABASE_ANON_KEY
                  </code>{" "}
                  を <code className="text-slate-200">.env.local</code>（または Vercel）に設定
                </li>
              </ol>
            </div>
          ) : user ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  クラウド同期中
                </div>
                <div className="mt-1 font-mono text-sm text-white">
                  {user.email}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  回答履歴・SRSスケジュール・インポート教材は自動で同期されます。
                </p>
              </div>

              {(localDataCount.courses > 0 || localDataCount.progress > 0) && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs font-semibold text-slate-200">
                    この端末のローカルデータをクラウドへ移行
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    ログイン前に保存されたデータ（教材 {localDataCount.courses}
                    件 / 進捗 {localDataCount.progress}問）をクラウドへ取り込めます。
                  </p>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleMigrate}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25 disabled:opacity-50"
                  >
                    <UploadCloud className="h-4 w-4" />
                    ローカルデータをクラウドへ移行
                  </button>
                </div>
              )}

              {message && (
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  {message}
                </div>
              )}
              {error && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={handleSignOut}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                <LogOut className="h-4 w-4" />
                ログアウト（ローカルモードに戻る）
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Mode Toggle */}
              <div className="grid grid-cols-2 rounded-xl bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setError(null);
                    setMessage(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                    mode === "signin"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  ログイン
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                    setMessage(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                    mode === "signup"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  新規登録
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    メールアドレス
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    パスワード（6文字以上）
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {message && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading
                  ? "処理中..."
                  : mode === "signin"
                  ? "ログインして同期を開始"
                  : "アカウントを作成"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
