export const AI_GENERATION_PROMPT = `あなたはソフトウェアアーキテクチャおよびエンジニアリング教育の専門家です。
以下の「学習対象テーマ / 記事 / メモ」から、学習アプリ「Tech Output Trainer」でインポート可能な問題集JSONを作成してください。

# 教育方針（最重要）
- 単なる一問一答の暗記問題ではなく、**「なぜその仕組みが必要なのか」「どんな課題や事故を防ぐために生まれたのか（設計思想のエッセンス）」** を理解させる問題を中心にしてください。
- **消去法で簡単に解けない、質の高い選択肢（ディストラクタ）** を作ってください：
  - 明らかなネタ・極端な誤答（一目で間違いと分かるダミー）は **禁止** です。
  - 誤答は必ず **「実務でよくある誤解」「似た別仕様との混同」「一見もっともらしいアンチパターン」** にしてください。
  - **正解の選択肢だけ文章を長く丁寧にしない** でください。全選択肢の文章量・専門用語レベル・トーンを均等に揃え、正解位置（a/b/c/d）も偏らせないでください。
- 難易度（\`difficulty\`）は以下の基準でバランスよく配分してください：
  - \`basic\`（初級）：概念・役割・基本フローの正確な区別（紛らわしい別用語との取り違え）
  - \`intermediate\`（中級）：セキュリティ対策・検証ルール・ありがちな実装ミスを見抜く
  - \`advanced\`（上級）：複数案がどれも一理ある中で、要件に合う設計・トレードオフを判断する
- 各問題に必ず以下の3つを付けてください：
  1. \`hint\`: 答えを直接言わず、どう考えれば導けるかの「思考のヒント」
  2. \`whyItMatters\`: なぜその仕組みが必要なのか・背景にある本質的な課題（1〜2文）
  3. \`searchKeywords\`: 分からなかったときに自力で調べるための「検索キーワードの道しるべ」（2〜3個）

# 出力ルール
- 必ず **有効なJSONのみ** を出力してください（前後の挨拶やMarkdownの補足説明は不要です）。
- カテゴリ（categories）は3〜6個に整理し、各カテゴリ最低4〜6問（合計20〜30問程度）作成してください。
- 問題（questions）は以下の7種類をバランスよく混ぜてください：
  - \`single_choice\`（単一選択）、\`multiple_choice\`（複数選択）、\`fill_in_blank\`（穴埋め）
  - \`ordering\`（フロー並べ替え：\`sequenceItems\` に正しい順番で3〜5項目を定義）
  - \`spot_flaw\`（脆弱性・設計レビュー：\`flawSnippets\` にコード/設定ブロックを3〜5個定義し、欠陥のあるIDを \`correctFlawIds\` に指定）
  - \`matching\`（対応づけ：\`matchingPairs\` に \`{ id, left, right }\` を3〜4組定義）
  - \`self_check\`（アーキテクト思考カード：\`checkPoints\` に押さえるべき観点を3〜4個定義）
- アーキテクチャや通信フローが絡む問題では、積極的に \`mermaidDiagram\`（問題文の図）、\`hintMermaidDiagram\`（ヒント用の枠組み図）、\`explanationMermaidDiagram\`（解答・解説用の完全なシーケンス図）を含めてください。特に \`ordering\`（並べ替え）問題ではネタバレにならないよう \`hintMermaidDiagram\` と \`explanationMermaidDiagram\` を活用してください。
- 穴埋め問題（fill_in_blank）では、\`prompt\` 内に \`{{1}}\`, \`{{2}}\` のようにプレースホルダーを書き、\`blanks\` 配列の \`id\` ("1", "2"...) と対応させ、スマホで解きやすいよう \`choices\`（正解を含む3〜4個）を必ず入れてください。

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
      "hint": "答えを言わず、思考の切り口を提示するヒント",
      "searchKeywords": ["調べるべきキーワード1", "RFC XXXX キーワード2"],
      "options": [
        { "id": "a", "text": "選択肢A" },
        { "id": "b", "text": "選択肢B" }
      ],
      "correctOptionIds": ["a"],
      "whyItMatters": "なぜこの仕組みが必要なのか・背景にある設計課題",
      "explanation": "なぜ正解か／なぜ他が不正解かの詳しい解説",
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
      "hint": "秘密の値そのものは最初に送らず、ハッシュ値だけを先に預けるイメージで考えよう。",
      "searchKeywords": ["PKCE code_verifier code_challenge", "RFC 7636"],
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
      "whyItMatters": "認可コードが途中で横取りされても、正規クライアント以外がトークン交換できないようにするため。",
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
        hint: "「キャッシュを一切保存（store）しない」のか、「保存はするが使う前に確認する」のか、英単語のニュアンスに注目してみよう。",
        searchKeywords: [
          "Cache-Control no-cache no-store 違い",
          "RFC 9111 Cache-Control",
        ],
        options: [
          { id: "a", text: "Cache-Control: no-cache" },
          { id: "b", text: "Cache-Control: no-store" },
          { id: "c", text: "Cache-Control: max-age=0" },
          { id: "d", text: "Cache-Control: must-revalidate" },
        ],
        correctOptionIds: ["b"],
        whyItMatters:
          "名前に反して no-cache はディスクやメモリに保存されるため、共有PCやCDNで個人情報漏洩の原因になることがある。",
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
          'sequenceDiagram\n  participant C as Client\n  participant S as Origin Server\n  C->>S: GET /api/items (???: "v1-abc")\n  S-->>C: ??? Not Modified',
        hint: "「もし一致しなかったら（新しい中身を返して）」という条件を表すHTTPリクエストヘッダー名と、「変更なし」の3xx番台コードを思い出そう。",
        searchKeywords: [
          "HTTP ETag If-None-Match 304",
          "条件付きリクエスト RFC 9110",
        ],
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
        whyItMatters:
          "データが変わっていないのに毎回大きなJSONや画像を再転送すると帯域とレイテンシが無駄になるため、差分確認だけで済ませる仕組み。",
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
        hint: "「個人のブラウザ（private）だけに許可する」「そもそも保存させない」「CDNのキャッシュキー設計」の3つの防御層で考えよう。",
        searchKeywords: [
          "CDN 個人情報 キャッシュ漏洩 対策",
          "Cache-Control private 共有キャッシュ",
        ],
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
        whyItMatters:
          "CDNのキャッシュ設定ミスは「AさんのマイページがBさんに表示される」という重大な情報漏洩インシデントの典型原因になる。",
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
