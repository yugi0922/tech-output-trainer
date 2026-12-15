"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileJson,
  Sparkles,
  X,
} from "lucide-react";
import { CourseSchema, type Course } from "@/types/course";
import { AI_GENERATION_PROMPT, SAMPLE_IMPORT_JSON } from "@/lib/ai-prompt";

interface ImportModalProps {
  onClose: () => void;
  onImport: (course: Course) => void;
}

export function ImportModal({ onClose, onImport }: ImportModalProps) {
  const [jsonText, setJsonText] = useState("");
  const [copied, setCopied] = useState(false);

  const validation = useMemo(() => {
    const trimmed = jsonText.trim();
    if (!trimmed) {
      return { status: "empty" as const };
    }
    try {
      const cleaned = trimmed
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "");
      const parsed = JSON.parse(cleaned);
      const result = CourseSchema.safeParse(parsed);
      if (!result.success) {
        const errors = result.error.issues.map(
          (issue) => `${issue.path.join(".") || "root"}: ${issue.message}`
        );
        return { status: "invalid" as const, errors };
      }
      return { status: "valid" as const, course: result.data };
    } catch (e) {
      return {
        status: "invalid" as const,
        errors: [
          `JSONの構文エラー: ${e instanceof Error ? e.message : "パース失敗"}`,
        ],
      };
    }
  }, [jsonText]);

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(AI_GENERATION_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  }

  function handleConfirmImport() {
    if (validation.status !== "valid") return;
    onImport(validation.course);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-main)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--openid-soft)] text-[#f7931e]">
              <FileJson className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-main)]">
                AI生成教材をインポート
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                どんな技術テーマもJSONを貼るだけで新しいコースとして追加できます
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Step 1: Copy AI Prompt */}
          <div className="rounded-xl border border-[#f7931e]/35 bg-[var(--openid-soft)] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--openid-text)]">
                  <Sparkles className="h-4 w-4" />
                  Step 1: AI用プロンプトをコピー
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  ChatGPT / Gemini / Claude などにこのプロンプトと記事・メモを渡すと、このアプリ専用のJSONを出力してくれます。
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#f7931e] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--openid-hover)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    コピーしました！
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    プロンプトをコピー
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Step 2: Paste JSON */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-bold text-[var(--text-main)]">
                Step 2: 生成されたJSONを貼り付け（```json 付きでもOK）
              </label>
              <button
                type="button"
                onClick={() => setJsonText(SAMPLE_IMPORT_JSON)}
                className="text-xs font-medium text-[var(--openid-text)] hover:underline"
              >
                サンプル教材（HTTPキャッシュ）を読み込む
              </button>
            </div>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={9}
              placeholder='{ "id": "...", "title": "...", "categories": [...], "questions": [...] }'
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3.5 font-mono text-xs text-[var(--text-main)] outline-none focus:border-[#f7931e]"
            />
          </div>

          {/* Validation Feedback */}
          {validation.status === "invalid" && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                <AlertCircle className="h-4 w-4" />
                フォーマット検証エラー（{validation.errors.length}件）
              </div>
              <ul className="list-disc space-y-1 pl-4 text-xs text-rose-800 dark:text-rose-200/90">
                {validation.errors.slice(0, 6).map((err, i) => (
                  <li key={i} className="font-mono">
                    {err}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {validation.status === "valid" && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                バリデーションOK！インポート可能です
              </div>
              <div className="mt-2.5 space-y-1 text-xs text-[var(--text-main)]">
                <div className="text-sm font-bold">
                  {validation.course.title}
                </div>
                <p className="text-[var(--text-muted)]">
                  {validation.course.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-emerald-800 dark:text-emerald-200">
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5">
                    分野数: {validation.course.categories.length}
                  </span>
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5">
                    問題数: {validation.course.questions.length}問
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[var(--border-main)] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          >
            キャンセル
          </button>
          <button
            type="button"
            disabled={validation.status !== "valid"}
            onClick={handleConfirmImport}
            className="rounded-lg bg-[#f7931e] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--openid-hover)] disabled:cursor-not-allowed disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-subtle)]"
          >
            この教材を追加する
          </button>
        </div>
      </div>
    </div>
  );
}
