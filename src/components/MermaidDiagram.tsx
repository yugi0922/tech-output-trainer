"use client";

import { useEffect, useId, useState } from "react";

interface MermaidDiagramProps {
  chart: string;
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const uniqueId = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderChart() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          securityLevel: "strict",
          fontFamily: "Inter, Noto Sans JP, sans-serif",
          themeVariables: {
            primaryColor: "#312e81",
            primaryTextColor: "#f8fafc",
            primaryBorderColor: "#6366f1",
            lineColor: "#94a3b8",
            secondaryColor: "#1e293b",
            tertiaryColor: "#0f172a",
            actorBkg: "#1e293b",
            actorBorder: "#6366f1",
            actorTextColor: "#f8fafc",
            noteBkgColor: "#312e81",
            noteTextColor: "#e0e7ff",
            noteBorderColor: "#818cf8",
          },
        });

        const { svg: renderedSvg } = await mermaid.render(
          `mermaid-${uniqueId}-${Date.now()}`,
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
  }, [chart, uniqueId]);

  if (error) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs text-slate-400">
        <p className="mb-2 font-medium text-amber-400">図のレンダリングエラー</p>
        <pre className="overflow-x-auto font-mono text-slate-300">{chart}</pre>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-slate-900/70 p-4">
      {svg ? (
        <div
          className="flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex h-36 items-center justify-center text-xs text-slate-500">
          図を読み込み中...
        </div>
      )}
    </div>
  );
}
