export const AI_GENERATION_PROMPT = `あなたはソフトウェアアーキテクチャおよびエンジニアリング教育の専門家です。
以下の「学習対象テーマ / 記事 / メモ」から、学習アプリ「Tech Output Trainer」でインポート可能な問題集JSONを作成してください。

# 出力ルール
- 必ず **有効なJSONのみ** を出力してください（前後の挨拶やMarkdownの補足説明は不要です）。
- カテゴリ（categories）は3〜6個に整理し、レーダーチャートでスキルバランスが可視化できるようにしてください。
- 問題（questions）は「単一選択（single_choice）」「複数選択（multiple_choice）」「穴埋め（fill_in_blank）」をバランスよく混ぜてください。
- アーキテクチャや通信フローが絡む問題では、積極的に \`mermaidDiagram\`（Mermaidの sequenceDiagram や flowchart）を含め、空欄箇所を \`???\` とすると効果的です。
- 穴埋め問題（fill_in_blank）では、\`prompt\` 内に \`{{1}}\`, \`{{2}}\` のようにプレースホルダーを書き、\`blanks\` 配列の \`id\` ("1", "2"...) と対応させてください。スマホで解きやすいよう \`choices\`（正解を含む3〜4個の選択肢）を必ず入れてください。
- 解説（explanation）は「なぜ正解か／なぜ他が不正解か」を簡潔かつ実務視点で書いてください。

# JSONスキーマ
{
  "id": "kebab-case-unique-id",
  "title": "コース名（例: HTTP/TLS & Webセキュリティ基礎）",
  "description": "コースの概要（1〜2文）",
  "version": "1.0.0",
  "tags": ["タグ1", "タグ2"],
  "categories": [
    { "id": "cat_1", "name": "短いカテゴリ名", "description": "説明" }
  ],
  "questions": [
    {
      "id": "q1",
      "categoryId": "cat_1",
      "type": "single_choice",
      "difficulty": "basic | intermediate | advanced",
      "title": "問題の短い見出し",
      "prompt": "問題文",
      "mermaidDiagram": "sequenceDiagram\\n  Client->>Server: Request (???)",
      "options": [
        { "id": "a", "text": "選択肢A" },
        { "id": "b", "text": "選択肢B" }
      ],
      "correctOptionIds": ["a"],
      "explanation": "詳しい解説",
      "keyTakeaway": "実務で覚えておくべき要点1行",
      "references": [{ "title": "RFC XXXX" }]
    },
    {
      "id": "q2",
      "categoryId": "cat_1",
      "type": "fill_in_blank",
      "difficulty": "intermediate",
      "title": "穴埋め問題の見出し",
      "prompt": "クライアントは {{1}} を生成し、ハッシュ化した {{2}} を認可リクエストに含める。",
      "blanks": [
        {
          "id": "1",
          "answer": "code_verifier",
          "aliases": ["Code Verifier"],
          "choices": ["code_verifier", "code_challenge", "state", "nonce"]
        },
        {
          "id": "2",
          "answer": "code_challenge",
          "aliases": ["Code Challenge"],
          "choices": ["code_challenge", "code_verifier", "client_secret", "id_token"]
        }
      ],
      "explanation": "詳しい解説",
      "keyTakeaway": "要点1行"
    }
  ]
}

# 学習対象テーマ / 記事 / メモ
（ここに学びたいテーマや記事テキスト・メモを貼り付けてください）
`;

export const SAMPLE_IMPORT_JSON = JSON.stringify(
  {
    id: "http-caching-essentials",
    title: "HTTPキャッシュ & CDN設計ドリル",
    description:
      "Cache-Controlディレクティブ、ETagによる条件付きリクエスト、CDNのキャッシュ戦略をアウトプットで定着させます。",
    version: "1.0.0",
    tags: ["HTTP", "CDN", "パフォーマンス"],
    categories: [
      {
        id: "directives",
        name: "Cache-Control",
        description: "キャッシュ制御ディレクティブの正確な理解",
      },
      {
        id: "validation",
        name: "再検証フロー",
        description: "ETag / Last-Modifiedによる条件付きリクエスト",
      },
      {
        id: "cdn_arch",
        name: "CDN設計",
        description: "共有キャッシュとプライバシー保護の設計判断",
      },
    ],
    questions: [
      {
        id: "http-1",
        categoryId: "directives",
        type: "single_choice",
        difficulty: "basic",
        title: "no-cache と no-store の違い",
        prompt:
          "個人情報を含むAPIレスポンスを、ブラウザにもCDNにも一切保存させたくない場合、最も適切な Cache-Control ディレクティブはどれか？",
        options: [
          { id: "a", text: "Cache-Control: no-cache" },
          { id: "b", text: "Cache-Control: no-store" },
          { id: "c", text: "Cache-Control: max-age=0" },
          { id: "d", text: "Cache-Control: must-revalidate" },
        ],
        correctOptionIds: ["b"],
        explanation:
          "no-cache は「キャッシュ自体は保存するが、利用前に必ずオリジンへ再検証する」という意味です。一切保存させないためには no-store を指定する必要があります。",
        keyTakeaway:
          "保存禁止は no-store、毎回再検証は no-cache（名前と挙動のギャップに注意）。",
        references: [{ title: "RFC 9111 - HTTP Caching" }],
      },
      {
        id: "http-2",
        categoryId: "validation",
        type: "fill_in_blank",
        difficulty: "intermediate",
        title: "ETagを用いた条件付きリクエスト",
        prompt:
          "キャッシュの有効期限が切れた際、クライアントは以前受け取った ETag の値を {{1}} ヘッダーに載せて送信する。サーバー側でリソースが未変更であれば、ボディを省いたステータスコード {{2}} を返す。",
        mermaidDiagram:
          "sequenceDiagram\n  participant C as Client\n  participant S as Origin Server\n  C->>S: GET /api/items (???: \"v1-abc\")\n  S-->>C: ??? Not Modified",
        blanks: [
          {
            id: "1",
            answer: "If-None-Match",
            aliases: ["if-none-match"],
            choices: [
              "If-None-Match",
              "If-Modified-Since",
              "ETag",
              "Cache-Control",
            ],
          },
          {
            id: "2",
            answer: "304",
            aliases: ["304 Not Modified"],
            choices: ["304", "204", "200", "412"],
          },
        ],
        explanation:
          "ETagに対する条件付きリクエストでは If-None-Match ヘッダーを使用します。一致すればオリジンは 304 Not Modified を返し、ペイロード転送を省略できます。",
        keyTakeaway:
          "ETag ↔ If-None-Match ↔ 304 Not Modified の3点セットで覚える。",
        references: [{ title: "RFC 9110 - Conditional Requests" }],
      },
      {
        id: "http-3",
        categoryId: "cdn_arch",
        type: "multiple_choice",
        difficulty: "advanced",
        title: "共有キャッシュ（CDN）での安全なキャッシュ制御",
        prompt:
          "ログインユーザー固有のダッシュボードデータを返すレスポンスについて、CDN（共有キャッシュ）に誤ってキャッシュされ他ユーザーへ漏洩するのを防ぐために有効な設計をすべて選べ。",
        options: [
          { id: "a", text: "Cache-Control: private を指定する" },
          { id: "b", text: "Cache-Control: no-store を指定する" },
          { id: "c", text: "Cache-Control: public, max-age=60 を指定する" },
          {
            id: "d",
            text: "CDN側で Authorization / Cookie 付きリクエストのキャッシュを無効化する",
          },
        ],
        correctOptionIds: ["a", "b", "d"],
        explanation:
          "private はブラウザなどのプライベートキャッシュのみ許可し共有キャッシュへの保存を禁止します。機密性が高い場合は no-store が最も安全です。またCDNのキャッシュキー設定でも認証付きリクエストを除外する多層防御が重要です。",
        keyTakeaway:
          "ユーザー固有データは private / no-store を明示し、CDNのデフォルト挙動に依存しない。",
      },
    ],
  },
  null,
  2
);
