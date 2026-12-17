import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Question } from "@/types/course";

export const maxDuration = 60;

interface GenerateGuideRequest {
  courseTitle: string;
  categoryName: string;
  question: Question;
  theme?: "light" | "dark";
}

function buildGuidePrompt(body: GenerateGuideRequest): string {
  const { courseTitle, categoryName, question, theme = "light" } = body;
  const isLight = theme === "light";

  const themeInstruction = isLight
    ? `モダンな**ライトテーマ**（OpenID Foundation公式風：ページ背景 \`#f8fafc\`、カード背景 \`#ffffff\`、枠線 \`#e2e8f0\`、見出し・本文 \`#0f172a\`、補足文字 \`#475569\`、アクセント \`#f7931e\`）で清潔感・高コントラストにスタイリングしてください。インラインSVGの背景も白〜薄いグレー（\`#ffffff\` / \`#f8fafc\`）、文字色は濃いスレート（\`#0f172a\`）にして読みやすくしてください。`
    : `モダンな**ダークテーマ**（ページ背景 \`#0b0e14\`、カード背景 \`#121721\`、枠線 \`#232c3d\`、本文 \`#f3f4f6\`、補足文字 \`#9ca3af\`、アクセント \`#f7931e\`）でレスポンシブにスタイリングしてください。インラインSVGの文字も明るい色で高コントラストにしてください。`;

  return `あなたはソフトウェアアーキテクチャおよびセキュリティの専門講師です。
以下の学習問題について、エンジニアが「なぜこの仕組みが必要なのか・どういう流れで動くのか」を完全に理解できる **1枚完結のインタラクティブ解説HTML** を作成してください。

# 対象の問題情報
- コース: ${courseTitle}
- 分野: ${categoryName}
- タイトル: ${question.title}
- 難易度: ${question.difficulty}
- 問題文: ${question.prompt}
- 背景（Why）: ${question.whyItMatters ?? "なし"}
- 解説: ${question.explanation}
- 実務ポイント: ${question.keyTakeaway ?? "なし"}
- 検索キーワード: ${(question.searchKeywords ?? []).join(", ")}

# HTML作成ルール（厳守）
1. **完全なHTML文書のみ** を出力してください（\`\`\`html などのMarkdownコードフェンスや前後の挨拶文は一切書かないでください）。
2. \`<head>\` に \`<script src="https://cdn.tailwindcss.com"></script>\` を読み込み、${themeInstruction} 外部CDNは Tailwind のみ使用してください。
3. 以下の5セクションを分かりやすく構成してください：
   - **1. 課題概要**（なぜこれが問題になるのか・本質を30秒で掴む）
   - **2. 前提の用語**（登場する専門用語を初心者にも分かる言葉でカード整理）
   - **3. 仕組みと流れ（インラインSVGシーケンス図または構成図）**（外部ライブラリを使わず、見やすいインラインSVGで「正常フロー」や「攻撃／失敗フロー」を図解。文字サイズは12px以上、背景とのコントラストを高くする）
   - **4. 比較・トレードオフ（比較表）**（関連方式やアンチパターンとの比較表）
   - **5. モダンのベストプラクティス**（実務での設計チェックリスト）
4. スマホ（360px幅）でも崩れないよう、表やSVGは \`overflow-x-auto\` で包んでください。
`;
}

export async function POST(request: Request) {
  try {
    // 1. Verify Supabase Auth JWT so only logged-in users can call this API
    const authHeader = request.headers.get("authorization") ?? "";
    const accessToken = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!accessToken) {
      return NextResponse.json(
        { error: "解説ガイドの生成にはログインが必要です。" },
        { status: 401 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: "Supabase の環境変数が設定されていません。" },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: userData, error: userErr } = await supabase.auth.getUser(
      accessToken
    );
    if (userErr || !userData.user) {
      return NextResponse.json(
        { error: "認証セッションが無効です。再ログインしてください。" },
        { status: 401 }
      );
    }

    // 2. Check Gemini API Key
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
      return NextResponse.json(
        {
          error:
            "Vercel（または .env.local）に環境変数 GEMINI_API_KEY が設定されていません。",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as GenerateGuideRequest;
    if (!body?.question?.title || !body?.question?.explanation) {
      return NextResponse.json(
        { error: "問題データが不足しています。" },
        { status: 400 }
      );
    }

    // 3. Call Gemini API (gemini-3.5-flash-lite)
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      geminiApiKey
    )}`;

    const prompt = buildGuidePrompt(body);
    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 8192,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return NextResponse.json(
        {
          error: `Gemini API エラー (${geminiRes.status}): ${errText.slice(
            0,
            240
          )}`,
        },
        { status: 502 }
      );
    }

    const geminiJson = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText =
      geminiJson.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("") ?? "";

    const htmlContent = rawText
      .trim()
      .replace(/^```(?:html)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    if (!htmlContent.toLowerCase().includes("<html")) {
      return NextResponse.json(
        { error: "有効なHTMLを生成できませんでした。もう一度お試しください。" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      htmlContent,
      model,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "解説ガイドの生成中にエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}
