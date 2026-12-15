"use client";

import { useEffect, useId, useState } from "react";

interface MermaidDiagramProps {
  chart: string;
  theme?: "dark" | "light";
}

export function MermaidDiagram({
  chart,
  theme = "dark",
}: MermaidDiagramProps) {
  const uniqueId = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const isDark = theme === "dark";

    async function renderChart() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? "dark" : "default",
          securityLevel: "strict",
          fontFamily: "Inter, Noto Sans JP, sans-serif",
          themeVariables: isDark
            ? {
                primaryColor: "#261c10",
                primaryTextColor: "#f3f4f6",
                primaryBorderColor: "#f7931e",
                lineColor: "#9ca3af",
                secondaryColor: "#181f2d",
                tertiaryColor: "#121721",
                actorBkg: "#181f2d",
                actorBorder: "#f7931e",
                actorTextColor: "#f3f4f6",
                noteBkgColor: "#2a1d0e",
                noteTextColor: "#fde68a",
                noteBorderColor: "#f7931e",
              }
            : {
                primaryColor: "#fff7ed",
                primaryTextColor: "#0f172a",
                primaryBorderColor: "#f7931e",
                lineColor: "#475569",
                secondaryColor: "#f8fafc",
                tertiaryColor: "#ffffff",
                actorBkg: "#ffffff",
                actorBorder: "#f7931e",
                actorTextColor: "#0f172a",
                noteBkgColor: "#fff7ed",
                noteTextColor: "#9a3412",
                noteBorderColor: "#f7931e",
              },
        });

        const { svg: renderedSvg } = await mermaid.render(
          `mermaid-${uniqueId}-${theme}-${Date.now()}`,
          chart
        );
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "図の描画に失敗しました");
        }
      }
    }

    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, uniqueId, theme]);

  if (error) {
    return (
      <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4 text-xs text-[var(--text-muted)]">
        <p className="mb-2 font-medium text-[var(--openid-text)]">
          図のレンダリングエラー
        </p>
        <pre className="overflow-x-auto font-mono text-[var(--text-main)]">
          {chart}
        </pre>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4">
      {svg ? (
        <div
          className="flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex h-36 items-center justify-center text-xs text-[var(--text-subtle)]">
          図を読み込み中...
        </div>
      )}
    </div>
  );
}
