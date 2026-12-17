"use client";

import { Download, ExternalLink, FileText, X } from "lucide-react";
import type { StudyGuide } from "@/data/guides";

interface GuideViewerModalProps {
  guide: StudyGuide;
  theme: "dark" | "light";
  onClose: () => void;
}

export function GuideViewerModal({
  guide,
  theme,
  onClose,
}: GuideViewerModalProps) {
  const themedHref = guide.href
    ? `${guide.href}${guide.href.includes("?") ? "&" : "?"}theme=${theme}`
    : undefined;

  function handleOpenNewTab() {
    if (themedHref) {
      window.open(themedHref, "_blank", "noopener,noreferrer");
      return;
    }
    if (guide.htmlContent) {
      const blob = new Blob([guide.htmlContent], {
        type: "text/html;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  function handleDownload() {
    if (!guide.htmlContent) return;
    const blob = new Blob([guide.htmlContent], {
      type: "text/html;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${guide.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/75 p-2 backdrop-blur-sm sm:p-5">
      <div className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-main)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <FileText className="h-4 w-4 shrink-0 text-[#f7931e]" />
            <h2 className="truncate text-sm font-bold text-[var(--text-main)]">
              {guide.title}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {guide.htmlContent && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-main)]"
                title="HTMLファイルをダウンロード"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">保存</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenNewTab}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-main)]"
              title="新しいタブで開く"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">別タブ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]"
              title="閉じる"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* HTML Content Frame */}
        <div className="flex-1 bg-[var(--bg-page)]">
          {guide.htmlContent ? (
            <iframe
              title={guide.title}
              srcDoc={guide.htmlContent}
              sandbox="allow-scripts"
              className="h-full w-full border-0"
            />
          ) : themedHref ? (
            <iframe
              title={guide.title}
              src={themedHref}
              className="h-full w-full border-0"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
