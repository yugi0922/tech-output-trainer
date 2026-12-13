import type { Question } from "@/types/course";

export const OAUTH_OIDC_ADVANCED_QUESTIONS: Question[] = [
  // ===== 1. 認可フロー基礎（+6問） =====
  {
    id: "oa-flow-7",
    categoryId: "core_flows",
    type: "ordering",
    difficulty: "intermediate",
    title: "Authorization Code + PKCE の正しい実行順序",
    prompt:
      "PKCEを併用した Authorization Code Flow において、クライアント・ブラウザ・認可サーバー間で行われる処理を正しい時系列順に並べてください。",
    hint: "「秘密値の生成とハッシュ化」が最初、認可コードを受け取った後で「元の秘密値（code_verifier）」をバックチャネルで送る流れを意識しよう。",
    hintMermaidDiagram: `sequenceDiagram
  participant C as Client
  participant B as Browser
  participant AS as Auth Server
  Note over C: 1. ??? を生成・ハッシュ化
  C->>B: 2. /authorize へリダイレクト (???)
  B->>AS: ユーザー認証・同意
  AS-->>B: 3. コールバック (???)
  C->>AS: 4. POST /token (code + ???)
  Note over AS: 5. ハッシュ一致を検証 → トークン発行`,
    searchKeywords: ["Authorization Code PKCE シーケンス", "RFC 7636 Flow"],
    sequenceItems: [
      {
        id: "s1",
        text: "クライアントがランダムな code_verifier を生成し、SHA-256で code_challenge を算出する",
      },
      {
        id: "s2",
        text: "ブラウザを認可サーバーの /authorize へリダイレクトする（code_challenge を添付）",
      },
      {
        id: "s3",
        text: "ユーザーがログイン・同意し、認可サーバーが認可コード付きでコールバックURLへリダイレクトする",
      },
      {
        id: "s4",
        text: "クライアントが /token へ POST し、認可コードと元の code_verifier を送信する",
      },
      {
        id: "s5",
        text: "認可サーバーが SHA256(code_verifier) == code_challenge を検証し、アクセストークンを発行する",
      },
    ],
    whyItMatters:
      "PKCEの安全性は「先にハッシュ値だけを預け、後出しで元の秘密値を証明する」というコミットメントの時系列順序によって成立している。",
    explanation:
      "最初に code_verifier と code_challenge を作り、認可リクエストで challenge のみを送ります。認可コード受領後に verifier を送って照合することで、途中でコードを盗んだ攻撃者を排除できます。",
    explanationMermaidDiagram: `sequenceDiagram
  participant C as Client
  participant B as Browser
  participant AS as Auth Server
  Note over C: 1. code_verifier生成 → SHA256でcode_challenge算出
  C->>B: 2. 302 → /authorize (code_challenge, S256)
  B->>AS: ユーザーログイン・同意
  AS-->>B: 3. 302 → /callback?code=ABC
  B->>C: code=ABC を渡す
  C->>AS: 4. POST /token (code=ABC, code_verifier)
  Note over AS: 5. SHA256(code_verifier) == code_challenge 検証
  AS-->>C: Access Token 発行`,
    keyTakeaway: "先に challenge（ハッシュ）を預け、後で verifier（原本）で本人証明する順序。",
    references: [{ title: "RFC 7636 - PKCE" }],
  },
  {
    id: "oa-flow-8",
    categoryId: "core_flows",
    type: "single_choice",
    difficulty: "advanced",
    title: "PAR（Pushed Authorization Requests）が生まれた背景",
    prompt:
      "通常の認可リクエスト（GET /authorize?...）の代わりに、事前にバックチャネルでパラメータをPOST送信する PAR（RFC 9126）が金融グレードAPI（FAPI 2.0）等で必須化されている最大の理由はどれか？",
    hint: "通常の認可リクエストはブラウザのURL（フロントチャネル）に scope や redirect_uri が丸見えで載る。攻撃者やユーザー自身がURLを書き換えたらどうなるだろう？",
    searchKeywords: [
      "OAuth PAR Pushed Authorization Requests RFC 9126",
      "なぜ PAR が必要か FAPI 2.0",
    ],
    options: [
      {
        id: "a",
        text: "認可リクエストのパラメータをクライアント認証付きのバックチャネルPOSTで事前に確定させることで、ブラウザ経由でのパラメータ改ざん・露出やURL長制限を防ぐため",
      },
      {
        id: "b",
        text: "ブラウザの画面遷移（リダイレクト）を完全に廃止し、ユーザー認証もバックチャネルのPOSTだけで完結させるため",
      },
      {
        id: "c",
        text: "アクセストークンを認可リクエストと同時に発行し、Tokenエンドポイントへの通信回数を1回に削減するため",
      },
      {
        id: "d",
        text: "PKCEのcode_challengeを省略しても認可コード横取り攻撃を防げるようにするため",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "通常のGETリダイレクトでは、ブラウザ上の攻撃者や拡張機能がURLの `scope` や `redirect_uri` を書き換えてリクエストを改ざんできる。PARはパラメータをサーバー間通信で先に預け、フロントには使い捨ての `request_uri` だけを通す。",
    explanation:
      "PARではクライアントが認可パラメータをバックチャネルで `/par` へPOSTし、返却された `request_uri` のみをフロントの `/authorize` に渡します（a）。ブラウザの認証画面自体は引き続き使われ（bは誤り）、PKCEも併用します（dは誤り）。",
    explanationMermaidDiagram: `sequenceDiagram
  participant B as Browser
  participant C as Client
  participant AS as Auth Server
  C->>AS: 1. バックチャネル POST /par (scope, redirect_uri, PKCE等 + クライアント認証)
  AS-->>C: 2. 使い捨て request_uri を返却
  C-->>B: 3. 302 → /authorize?client_id=xxx&request_uri=urn:...
  B->>AS: 4. ブラウザには最小限の request_uri しか露出しない`,
    keyTakeaway: "PAR＝認可リクエストのパラメータをフロント（URL）に出さず、サーバー間で安全に先送りする仕組み。",
    references: [{ title: "RFC 9126 - OAuth 2.0 Pushed Authorization Requests" }],
  },
  {
    id: "oa-flow-9",
    categoryId: "core_flows",
    type: "matching",
    difficulty: "intermediate",
    title: "ユースケースと最適な OAuth フロー・構成の対応づけ",
    prompt:
      "左の4つのシステム要件に対して、最も適切な OAuth 2.0 のフロー・アーキテクチャを右から選んでペアを結んでください。",
    hint: "「人間の操作があるか」「ブラウザがあるか」「トークンをJSから隔離したいか」の3軸で切り分けよう。",
    searchKeywords: ["OAuth 2.0 グラントタイプ 選び方", "OAuth 2.1 フロー選定"],
    matchingPairs: [
      {
        id: "m1",
        left: "夜間バッチから社内APIへの定期データ同期（ユーザー不在）",
        right: "Client Credentials Grant",
      },
      {
        id: "m2",
        left: "スマートTVやブラウザのないCLIツールでのログイン",
        right: "Device Authorization Grant",
      },
      {
        id: "m3",
        left: "iOS / Android のネイティブモバイルアプリ",
        right: "Authorization Code + PKCE（システムブラウザ利用）",
      },
      {
        id: "m4",
        left: "金融・個人情報など高いセキュリティが求められるSPA",
        right: "BFF + HttpOnly Cookie（Authorization Code + PKCE）",
      },
    ],
    whyItMatters:
      "OAuth 2.0には複数のフローがあるが、要件に合わないフロー（例：M2Mにユーザーログインを使う、ネイティブアプリでWebViewを使う等）を選ぶとセキュリティと運用性が大きく損なわれる。",
    explanation:
      "ユーザー不在のM2MはClient Credentials、入力制約機器はDevice Grant、ネイティブアプリはRFC 8252に従いシステムブラウザ＋PKCE、高機密SPAはトークンをブラウザに出さないBFFパターンが現在の定石です。",
    keyTakeaway: "クライアントの実行環境（M2M / 機器 / モバイル / ブラウザ）に応じて最適なフローを選ぶ。",
  },
  {
    id: "oa-flow-10",
    categoryId: "core_flows",
    type: "single_choice",
    difficulty: "intermediate",
    title: "ROPC（パスワードグラント）が OAuth 2.1 で廃止された根本理由",
    prompt:
      "クライアントがユーザーから直接ID/パスワードを受け取って認可サーバーへ送る ROPC（Resource Owner Password Credentials）が、OAuth 2.1 で廃止された最も本質的な理由はどれか？",
    hint: "そもそも「なぜパスワードをアプリに渡さずOAuthを使うのか」という大前提と、現代のMFA（二要素認証）・パスキー・SSOとの相性を考えよう。",
    searchKeywords: [
      "OAuth 2.1 ROPC 廃止 理由",
      "Resource Owner Password Credentials アンチパターン",
    ],
    options: [
      {
        id: "a",
        text: "クライアントにパスワードを直接入力させる構造がフィッシング耐性を下げ、MFA・パスキー・外部SSOなどのモダンな認証方式とも両立できないため",
      },
      {
        id: "b",
        text: "ROPCではHTTPS通信を使ってもパスワードをHTTPボディに含めることが仕様上禁止されているため",
      },
      {
        id: "c",
        text: "ROPCで発行されたアクセストークンには有効期限（exp）を設定できず永久に有効になってしまうため",
      },
      {
        id: "d",
        text: "認可サーバー側でユーザーIDとパスワードのハッシュ照合を行うとCPU負荷が高すぎるため",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "「自社アプリだからログイン画面を自前で作りたい」という動機でROPCが使われがちだが、パスワードをアプリが触れる構造自体がOAuthの原則に反し、パスキーやMFA導入の足かせになる。",
    explanation:
      "ROPCはクライアントがユーザーの生パスワードを扱うため漏洩・フィッシングリスクが高く、さらに認可サーバー側のMFA・パスキー・フェデレーションログインに対応できません（a）。",
    keyTakeaway: "自社アプリであっても生パスワードを直接扱うROPCは使わず、認可サーバーへリダイレクトする。",
    references: [{ title: "RFC 9700 Section 2.4 - Resource Owner Password Credentials Grant" }],
  },
  {
    id: "oa-flow-11",
    categoryId: "core_flows",
    type: "spot_flaw",
    difficulty: "intermediate",
    title: "【設計レビュー】SPAの認可リクエスト実装の欠陥を見抜け",
    prompt:
      "SPAから認可サーバーへリダイレクトする設定コードです。OAuth 2.0 Security Best Current Practice（RFC 9700）に照らして、明確なセキュリティ上の欠陥がある箇所を2つ指摘してください。",
    hint: "「どのグラントを使おうとしているか」「PKCEのハッシュ方式は安全か」の2点に注目して各行をチェックしよう。",
    searchKeywords: [
      "PKCE plain S256 違い",
      "response_type token code 違い",
    ],
    flawSnippets: [
      {
        id: "f1",
        label: "エンドポイント指定",
        code: `const authUrl = new URL("https://idp.example.com/authorize");`,
      },
      {
        id: "f2",
        label: "レスポンスタイプ指定",
        code: `authUrl.searchParams.set("response_type", "token");`,
      },
      {
        id: "f3",
        label: "PKCEパラメータ指定",
        code: `authUrl.searchParams.set("code_challenge", codeVerifier);\nauthUrl.searchParams.set("code_challenge_method", "plain");`,
      },
      {
        id: "f4",
        label: "CSRF対策 & スコープ",
        code: `authUrl.searchParams.set("state", crypto.randomUUID());\nauthUrl.searchParams.set("scope", "openid profile");`,
      },
    ],
    correctFlawIds: ["f2", "f3"],
    whyItMatters:
      "コードレビューで `response_type=token`（廃止されたImplicit）や `code_challenge_method=plain`（ハッシュ化なし）を見逃すと、認可フローの防御が丸ごと無力化される。",
    explanation:
      "#2 の `response_type=token` は廃止されたImplicit Grantなので `code` にすべきです。また #3 の `plain` は `code_verifier` を平文のままURLに載せてしまうためPKCEの意味がなく、必ず SHA-256（`S256`）を使います。",
    keyTakeaway: "認可リクエストのレビュー鉄則：`response_type=code` かつ `code_challenge_method=S256`。",
  },
  {
    id: "oa-flow-12",
    categoryId: "core_flows",
    type: "self_check",
    difficulty: "advanced",
    title: "Confidential Client と Public Client を区別する設計上の意味",
    prompt:
      "OAuth 2.0 ではクライアントを「Confidential Client（機密クライアント）」と「Public Client（公開クライアント）」に分類します。なぜこの分類がセキュリティ設計上これほど重要なのか、押さえるべき観点を頭の中で整理してみてください。",
    hint: "「スマホアプリやSPAのコードはユーザーが解析（リバースエンジニアリング・DevTools閲覧）できる」という前提から考えてみよう。",
    searchKeywords: [
      "OAuth Confidential Client Public Client 違い",
      "RFC 6749 Client Types",
    ],
    checkPoints: [
      "Confidential Client（サーバー側アプリ等）は client_secret や秘密鍵を外部から見えない安全な環境に保管できる",
      "Public Client（SPA・ネイティブモバイルアプリ等）はバイナリやJSがユーザー端末に配布されるため、埋め込んだ秘密情報は必ず解析・抽出される前提で設計する",
      "そのため Public Client はクライアント認証に頼れず、PKCE や Refresh Token Rotation、または BFF 化などの追加対策が必須になる",
    ],
    whyItMatters:
      "「Reactの環境変数（NEXT_PUBLIC_...）やiOSアプリに client_secret を入れれば安全」という勘違いは、実務で最もよく起きる致命的な設計ミスの1つ。",
    explanation:
      "ユーザー端末上で動くコード（SPA・モバイル・デスクトップアプリ）に埋め込んだ秘密鍵は誰にでも取り出せます。秘密を守れるか（Confidential）守れないか（Public）の境界線を正しく引くことが、OAuthアーキテクチャ設計の根幹です。",
    keyTakeaway: "ブラウザやモバイルアプリに秘密鍵は置けない。Public Clientは常に秘密が漏れる前提で守る。",
  },

  // ===== 2. トークン・JWT（+6問） =====
  {
    id: "oa-tok-7",
    categoryId: "tokens",
    type: "spot_flaw",
    difficulty: "advanced",
    title: "【コードレビュー】JWT検証処理の致命的な脆弱性を見抜け",
    prompt:
      "バックエンドAPIの認証ミドルウェアの擬似コードです。攻撃者が署名を偽造できてしまう致命的な脆弱性がある箇所を1つ指摘してください。",
    hint: "「検証に使うアルゴリズム（alg）を誰が決めているか？」に注目して各ブロックを読んでみよう。",
    searchKeywords: [
      "JWT alg none 脆弱性",
      "JWT Algorithm Confusion 対策",
    ],
    flawSnippets: [
      {
        id: "s1",
        label: "Authorizationヘッダー抽出",
        code: `const token = req.headers.authorization?.replace(/^Bearer\\s+/i, "");\nif (!token) return res.status(401).end();`,
      },
      {
        id: "s2",
        label: "署名アルゴリズム決定と検証",
        code: `const header = JSON.parse(base64urlDecode(token.split(".")[0]));\nconst payload = jwt.verify(token, publicKeyPem, { algorithms: [header.alg] });`,
      },
      {
        id: "s3",
        label: "発行者・対象者の検証",
        code: `if (payload.iss !== "https://idp.example.com") throw new Error("Invalid iss");\nif (payload.aud !== "my-api") throw new Error("Invalid aud");`,
      },
      {
        id: "s4",
        label: "有効期限チェック",
        code: `if (payload.exp * 1000 <= Date.now()) throw new Error("Expired");`,
      },
    ],
    correctFlawIds: ["s2"],
    whyItMatters:
      "検証前のJWTヘッダーは「攻撃者が自由に書き換えられる未信頼の入力」である。そこから `alg` を取り出して検証ライブラリに渡すと、`alg: none` や `RS256→HS256` 攻撃が成立してしまう。",
    explanation:
      "#2 では攻撃者が改ざん可能なJWTヘッダーの `header.alg` をそのまま `algorithms` に渡しています。検証側は必ずサーバー設定で期待するアルゴリズムを固定（例：`algorithms: ['RS256']`）しなければなりません。",
    keyTakeaway: "JWTヘッダーの `alg` は絶対に信用しない。検証側で許可アルゴリズムをホワイトリスト固定する。",
  },
  {
    id: "oa-tok-8",
    categoryId: "tokens",
    type: "single_choice",
    difficulty: "advanced",
    title: "RS256 → HS256 アルゴリズム混乱攻撃のメカニズム",
    prompt:
      "本来 RS256（非対称署名：秘密鍵で署名、公開鍵で検証）を想定しているAPIサーバーに対し、攻撃者がヘッダーを `alg: HS256` に書き換えた偽造JWTを通過させる「Algorithm Confusion Attack」が成立する仕組みはどれか？",
    hint: "HS256は「署名にも検証にも同じ1つの鍵（共通鍵）」を使う。サーバーが「RS256用の公開鍵」をそのまま検証関数の鍵引数に渡してしまったら、攻撃者は何を使って署名を作れるだろう？",
    searchKeywords: [
      "JWT RS256 HS256 アルゴリズム混乱攻撃",
      "JWT Algorithm Confusion Attack 仕組み",
    ],
    options: [
      {
        id: "a",
        text: "攻撃者がJWKSから誰でも入手できる「公開鍵」をHS256の共通鍵として使って偽造JWTに署名し、algを盲信するサーバーが同じ公開鍵でHS256検証を通してしまう",
      },
      {
        id: "b",
        text: "HS256は署名が空文字列でも必ず検証成功する仕様になっており、鍵がなくてもすべてのペイロードが通る",
      },
      {
        id: "c",
        text: "RS256の公開鍵をBase64デコードすると認可サーバーの秘密鍵が復元できるため、攻撃者が正規のRS256署名を作れる",
      },
      {
        id: "d",
        text: "HS256を指定するとAPIサーバーが自動的にJWKSエンドポイントへの検証をスキップしてキャッシュを返す",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "「公開鍵は秘密ではない（誰でも知っている）」という前提と、「HS256は同じ鍵で署名と検証をする」という性質が噛み合うと、公開鍵そのものが偽造用の署名鍵に化けてしまう有名な脆弱性。",
    explanation:
      "サーバーがヘッダーの `alg: HS256` を鵜呑みにして、手元のRS256公開鍵データをそのままHMAC（HS256）の共通鍵として検証してしまうと、公開鍵を知る誰でも有効な署名を偽造できてしまいます（a）。対策は許可アルゴリズムの固定（`RS256` のみ）です。",
    keyTakeaway: "RS256とHS256の混在・alg盲信は致命的。公開鍵をHMAC鍵として誤用させない。",
  },
  {
    id: "oa-tok-9",
    categoryId: "tokens",
    type: "ordering",
    difficulty: "intermediate",
    title: "JWKS を使った無停止の署名鍵ローテーション手順",
    prompt:
      "認可サーバーのJWT署名用鍵ペア（旧鍵A → 新鍵B）を、稼働中の全リソースサーバーを一切止めずに安全に入れ替える正しい手順を並べてください。",
    hint: "「新鍵Bで署名したトークンを発行する前に、検証側が新鍵Bの公開鍵を取れる状態にしておく」ことと、「旧鍵Aで発行済みのトークンが期限切れになるまで旧公開鍵を消さない」ことがポイント！",
    hintMermaidDiagram: `sequenceDiagram
  participant AS as Auth Server (JWKS)
  participant RS as Resource Server
  Note over AS: 1. JWKSに [旧鍵A, ???] を同時公開
  RS->>AS: 2. キャッシュ更新を待つ
  Note over AS: 3. 署名鍵を ??? へ切替
  Note over AS: 4. 旧トークン期限切れ後に ??? を削除`,
    searchKeywords: ["JWKS 鍵ローテーション 無停止 手順", "JWT Key Rotation Best Practice"],
    sequenceItems: [
      {
        id: "k1",
        text: "新鍵Bのペアを生成し、JWKSエンドポイントに「旧鍵Aの公開鍵」と「新鍵Bの公開鍵」の両方を公開する",
      },
      {
        id: "k2",
        text: "リソースサーバー側のJWKSキャッシュが更新されるまで一定時間待機する",
      },
      {
        id: "k3",
        text: "認可サーバーの署名に使う秘密鍵を旧鍵Aから新鍵B（kid: B）へ切り替える",
      },
      {
        id: "k4",
        text: "旧鍵Aで発行済みトークンの最大有効期限が過ぎた後、JWKSから旧鍵Aの公開鍵を削除する",
      },
    ],
    whyItMatters:
      "順番を間違えて「先に署名鍵を切り替える」とキャッシュ切れまで全APIが401エラーになり、「先に旧公開鍵を消す」とログイン中の全ユーザーが即座に弾かれる大規模障害になる。",
    explanation:
      "無停止ローテーションの鉄則は「①新公開鍵を先に追加 → ②キャッシュ浸透待ち → ③署名鍵切替 → ④旧トークン期限切れ後に旧公開鍵を削除」の4段階です。",
    explanationMermaidDiagram: `sequenceDiagram
  participant AS as Auth Server (JWKS)
  participant RS as Resource Server
  Note over AS: 1. JWKSに [公開鍵A, 公開鍵B] の両方を公開
  RS->>AS: 2. GET /.well-known/jwks.json (キャッシュ浸透待ち)
  Note over AS: 3. 署名用の秘密鍵を 鍵A → 鍵B (kid: B) へ切替
  Note over RS: 鍵Aの既存トークンも鍵Bの新規トークンも両方検証OK
  Note over AS: 4. 鍵Aトークンの最大期限経過後、JWKSから公開鍵Aを削除`,
    keyTakeaway: "鍵ローテーションは「新公開鍵を先に公開、旧公開鍵を最後に削除」で無停止移行する。",
  },
  {
    id: "oa-tok-10",
    categoryId: "tokens",
    type: "matching",
    difficulty: "basic",
    title: "JWT 標準クレームの正確な役割",
    prompt:
      "JWT（RFC 7519）の代表的な4つの標準クレーム（左）と、その役割（右）を正しく対応づけてください。",
    hint: "それぞれの英単語の略称（Issuer / Subject / Audience / JWT ID）から意味を辿ろう。",
    searchKeywords: ["JWT クレーム iss sub aud jti", "RFC 7519 Registered Claim Names"],
    matchingPairs: [
      {
        id: "c1",
        left: "iss",
        right: "トークンを発行した認可サーバー（Issuer）の識別子",
      },
      {
        id: "c2",
        left: "sub",
        right: "トークンの主体であるユーザー等（Subject）の一意な識別子",
      },
      {
        id: "c3",
        left: "aud",
        right: "このトークンを受け取ってよい対象サービス・クライアント（Audience）",
      },
      {
        id: "c4",
        left: "jti",
        right: "トークン1通ごとの一意なID（リプレイ防止や個別失効リストのキーに利用）",
      },
    ],
    whyItMatters:
      "JWTクレームの意味を正確に区別できて初めて、検証コードの漏れ（特に `aud` や `iss` の見落とし）や、`jti` を使ったブラックリスト設計ができるようになる。",
    explanation:
      "iss＝発行元、sub＝対象ユーザー、aud＝想定受信者、jti＝トークン固有IDです。特に `jti` はステートレスJWTで特定の1通だけを失効させたいときのキーとして実務でよく使われます。",
    keyTakeaway: "iss（誰が発行）・sub（誰の）・aud（どこ宛て）・jti（この1通のID）。",
    references: [{ title: "RFC 7519 Section 4.1 - Registered Claim Names" }],
  },
  {
    id: "oa-tok-11",
    categoryId: "tokens",
    type: "single_choice",
    difficulty: "advanced",
    title: "なぜ `client_secret` より `private_key_jwt` が好まれるのか？",
    prompt:
      "コンフィデンシャルクライアントが Token エンドポイントで自身を認証する方式として、従来の `client_secret_basic` / `client_secret_post` よりも `private_key_jwt`（RFC 7523）が金融・エンタープライズで推奨される主な理由はどれか？",
    hint: "共有シークレット（パスワードと同じ）をネットワーク上に毎回送る方式と、公開鍵暗号で「秘密鍵を一切送らずに署名だけ送る」方式の違いを考えよう。",
    searchKeywords: [
      "private_key_jwt client_secret 違い",
      "RFC 7523 private_key_jwt メリット",
    ],
    options: [
      {
        id: "a",
        text: "秘密鍵そのものをネットワークに流さず（使い捨ての署名付きJWTだけ送信）、認可サーバー側も公開鍵しか持たないため漏洩リスクと鍵管理の危険を大幅に下げられる",
      },
      {
        id: "b",
        text: "SPAやモバイルアプリなどのPublic Clientでも安全に秘密鍵を埋め込んでクライアント認証できるようになる",
      },
      {
        id: "c",
        text: "private_key_jwtを使えば、Authorization Code FlowのPKCEやstate検証を完全に省略できる",
      },
      {
        id: "d",
        text: "クライアント側でJWKSを公開する必要がなくなり、認可サーバーが自動で鍵を生成・配布してくれる",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "`client_secret` は「同じ秘密文字列をクライアントとIdPの双方が持ち、毎回送信する」ため、プロキシログやIdP側のDB漏洩で即アウトになる。`private_key_jwt` は非対称暗号により秘密をクライアント内だけに閉じ込められる。",
    explanation:
      "`private_key_jwt` ではクライアントが秘密鍵で短命なアサーションJWTに署名して送り、IdPは事前登録された公開鍵（またはクライアントのJWKS）で検証します（a）。秘密鍵が通信路にもIdPにも渡らない点が最大の強みです。",
    keyTakeaway: "共有シークレットを送るより、秘密鍵は手元に置いたまま署名で証明する `private_key_jwt` が堅牢。",
    references: [{ title: "RFC 7523 - JWT Profile for OAuth 2.0 Client Authentication" }],
  },
  {
    id: "oa-tok-12",
    categoryId: "tokens",
    type: "self_check",
    difficulty: "advanced",
    title: "パブリッククライアントで Refresh Token を扱うときの設計観点",
    prompt:
      "モバイルアプリやSPAなどの Public Client で Refresh Token を利用してログイン状態を長期間維持したい場合、トークン盗難リスクを抑えるためにどのような設計・防御策を組み合わせるべきか、頭の中で3つ以上挙げてみてください。",
    hint: "「使い捨てローテーション」「盗まれた後の検知」「保存場所」「有効期限の設計」の4視点で考えてみよう。",
    searchKeywords: [
      "Public Client Refresh Token セキュリティ 対策",
      "RFC 9700 Refresh Token Rotation",
    ],
    checkPoints: [
      "Refresh Token Rotation を有効にし、リフレッシュのたびに古いトークンを無効化する",
      "再利用検知（Reuse Detection）を入れ、使用済みトークンが再送されたらトークンファミリー全体を即時失効させる",
      "絶対有効期限（Absolute Lifetime）と無操作タイムアウト（Inactivity Timeout）を設定し、無期限トークンにしない",
      "モバイルなら Keychain / Keystore 等のOS安全な領域に保存し、SPAなら可能ならBFF（HttpOnly Cookie）へ逃がす（またはDPoPで送信元を束縛する）",
    ],
    whyItMatters:
      "Refresh Tokenは実質的に「長期間有効な合鍵」であり、盗まれると被害が長期化する。1つの対策に頼らず、ローテーション・再利用検知・寿命制限・安全保管の多層防御が必須。",
    explanation:
      "RFC 9700（OAuth 2.0 Security BCP）では、パブリッククライアントのRefresh Tokenは「Sender-Constrained（DPoP/mTLS）」または「Refresh Token Rotation＋再利用検知」のいずれかを必須としています。",
    keyTakeaway: "Public ClientのRefresh Tokenは「使い捨てローテーション＋再利用検知＋絶対期限」が最低ライン。",
  },

  // ===== 3. OIDC拡張（+6問） =====
  {
    id: "oa-oidc-7",
    categoryId: "oidc",
    type: "single_choice",
    difficulty: "advanced",
    title: "外部IdPログインで `email` をユーザー主キーにしてはいけない理由",
    prompt:
      "Googleや企業IdPのOIDCログインを実装する際、自アプリのDBでユーザーを一意に識別するキーとして `email` ではなく `iss` と `sub` の組み合わせを使うべき最も重要な理由はどれか？",
    hint: "メールアドレスは「変更される」「退職後に別の人に再利用される」「未検証のまま登録されている場合がある」という現実の性質を思い出してみよう。",
    searchKeywords: [
      "OIDC sub email 主キー 使ってはいけない 理由",
      "Pre-Account Takeover OIDC email",
    ],
    options: [
      {
        id: "a",
        text: "メールアドレスは変更や別ユーザーへの再利用（退職者のアドレス再利用等）が起こり得て、さらにemail_verified未確認のIdPでは他人のメールを騙るアカウント乗っ取りにつながるため",
      },
      {
        id: "b",
        text: "OIDC仕様上、ID Tokenのペイロードにはメールアドレスを含めることが禁止されているため",
      },
      {
        id: "c",
        text: "email文字列はsubよりも長いため、データベースのB-Treeインデックスが破損するリスクがあるため",
      },
      {
        id: "d",
        text: "複数のIdP（GoogleとGitHubなど）を使うと、subの値は全IdP横断で世界一意になるがemailは重複するため",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "実務で非常に多い設計ミスが「`email` でユーザーを検索してそのまま自動ログイン・アカウント統合してしまう」実装。退職者のメール再利用や未検証メール登録で、意図せず他人のアカウントへ入れる重大事故（Pre-Account Takeover）が起きる。",
    explanation:
      "`sub` は同一 `iss` 内で不変かつ再利用されない識別子として保証されています。なお `sub` は「IdPごと」に一意なため（dは誤り）、複数IdP対応では必ず **`(iss, sub)` の複合キー** でユーザーを紐づけます。",
    keyTakeaway: "ユーザー識別は `email` ではなく必ず `(iss, sub)` のペア。`email` は単なる変更可能な属性。",
    references: [{ title: "OpenID Connect Core 1.0 Section 5.7 - Claim Stability" }],
  },
  {
    id: "oa-oidc-8",
    categoryId: "oidc",
    type: "spot_flaw",
    difficulty: "intermediate",
    title: "【コードレビュー】OIDC ID Token 検証の抜け漏れを見抜け",
    prompt:
      "OIDCログインのコールバック処理で、受け取った ID Token を検証する擬似コードです。別アプリ向けトークンの流用やリプレイ攻撃を許してしまう欠陥箇所を2つ指摘してください。",
    hint: "ID Token検証の4大必須クレーム（`iss`, `aud`, `exp`, `nonce`）と照らし合わせて、チェックが抜けている／甘くなっている箇所を探そう。",
    searchKeywords: [
      "OIDC ID Token 検証 漏れ aud nonce",
      "OpenID Connect Core 3.1.3.7",
    ],
    flawSnippets: [
      {
        id: "o1",
        label: "JWKSによる署名・有効期限検証",
        code: `const payload = await verifyJwtWithJwks(idToken, jwksUri, { algorithms: ["RS256"] });`,
      },
      {
        id: "o2",
        label: "Issuer（発行者）チェック",
        code: `if (payload.iss !== EXPECTED_ISSUER) throw new Error("Invalid issuer");`,
      },
      {
        id: "o3",
        label: "Audience（対象者）チェック",
        code: `// 同じIdPを使っているので aud チェックは省略\nconst userId = payload.sub;`,
      },
      {
        id: "o4",
        label: "Nonce（リプレイ対策）チェック",
        code: `// 認可リクエストで nonce を送ったが、署名検証済みなので照合は不要\ncreateUserSession(userId);`,
      },
    ],
    correctFlawIds: ["o3", "o4"],
    whyItMatters:
      "同じGoogleやAuth0テナントを使う別アプリB向けに発行された正規のID Tokenは、署名も `iss` も本物である。`aud` を確認しないと別アプリのトークンで自アプリへ侵入される。",
    explanation:
      "#3 の `aud` チェック省略は別アプリ向けトークンの流用（Confused Deputy）を許します。また #4 の `nonce` 照合を省くと、別セッションで入手したID Tokenのリプレイ攻撃を防げません。",
    keyTakeaway: "署名が本物でも油断しない。`iss`・`aud`・`exp`・`nonce` のすべてを必ず照合する。",
  },
  {
    id: "oa-oidc-9",
    categoryId: "oidc",
    type: "ordering",
    difficulty: "advanced",
    title: "Back-Channel Logout（一斉ログアウト）の正しい流れ",
    prompt:
      "複数アプリ（アプリA・アプリB）が同じIdPでSSOしている環境で、ユーザーがアプリAからログアウトし、Back-Channel Logout でアプリBのセッションも安全に落とす手順を正しい順に並べてください。",
    hint: "まずアプリAとIdPのセッションを落とし、IdPが裏側（サーバー間）でアプリBへ Logout Token を送り、アプリBが署名を検証してからセッションを削除する流れだ。",
    hintMermaidDiagram: `sequenceDiagram
  participant B as Browser
  participant A as App A
  participant IdP as IdP
  participant AppB as App B
  B->>A: 1. ログアウト → Aのセッション破棄 & IdPへ
  B->>IdP: 2. IdPのSSOセッション破棄
  IdP->>AppB: 3. サーバー間POST (???)
  Note over AppB: 4. 検証してセッション削除
  IdP-->>B: 5. 完了画面へリダイレクト`,
    searchKeywords: [
      "OIDC Back-Channel Logout シーケンス",
      "Logout Token JWT 検証",
    ],
    sequenceItems: [
      {
        id: "b1",
        text: "アプリAが自アプリのローカルセッションを破棄し、ブラウザをIdPの end_session_endpoint へリダイレクトする",
      },
      {
        id: "b2",
        text: "IdPが自身のSSOセッションを破棄し、同じSSOセッションに紐づく連携アプリ（アプリB等）を特定する",
      },
      {
        id: "b3",
        text: "IdPがアプリBのバックチャネルログアウトURLへ、sid等を含む Logout Token（JWT）をサーバー間POSTする",
      },
      {
        id: "b4",
        text: "アプリBが Logout Token の署名・iss・aud・eventsクレームを検証し、対象sidのセッションをDB/Redisから削除する",
      },
      {
        id: "b5",
        text: "IdPがブラウザをアプリAの post_logout_redirect_uri へリダイレクトし、全アプリのログアウトが完了する",
      },
    ],
    whyItMatters:
      "サードパーティCookie規制によりブラウザのiframe経由（Front-Channel）が壊れやすい現在、サーバー間で完結する Back-Channel Logout の流れを理解することがSSO設計の必須スキルになっている。",
    explanation:
      "RP-Initiated Logout を起点に IdP がサーバー間で Logout Token を送信し、受け取った各RPは必ず署名と `events` クレーム等を検証したうえでサーバー側セッションを破棄します（偽のログアウト通知によるDoSを防ぐため）。",
    explanationMermaidDiagram: `sequenceDiagram
  participant B as Browser
  participant A as App A (RP)
  participant IdP as IdP (OP)
  participant AppB as App B (RP)
  B->>A: 1. ログアウト (Aのセッション破棄)
  A-->>B: 302 → IdP /logout
  B->>IdP: 2. GET /logout (IdPのSSOセッション破棄)
  IdP->>AppB: 3. POST /backchannel-logout (Logout Token JWT)
  Note over AppB: 4. 署名/iss/aud/events検証 → sidのセッション即削除
  AppB-->>IdP: 200 OK
  IdP-->>B: 5. 302 → post_logout_redirect_uri`,
    keyTakeaway: "Back-Channel Logoutはブラウザ規制に左右されないが、各RPにサーバー側セッション管理が必要。",
    references: [{ title: "OpenID Connect Back-Channel Logout 1.0" }],
  },
  {
    id: "oa-oidc-10",
    categoryId: "oidc",
    type: "matching",
    difficulty: "intermediate",
    title: "OIDC `prompt` パラメータの使い分け",
    prompt:
      "OIDCの認可リクエストで指定する `prompt` パラメータ（左）と、IdP側の振る舞い・用途（右）を正しく対応づけてください。",
    hint: "「何もUIを出さない」「必ず再ログインさせる」「同意画面を出す」「アカウントを選ばせる」の4つを英単語そのまま対応づけよう。",
    searchKeywords: ["OIDC prompt パラメータ none login select_account"],
    matchingPairs: [
      {
        id: "p1",
        left: "prompt=none",
        right: "ログイン画面や同意画面を一切出さず、既に認証済みなら裏で即トークン発行（未認証ならエラー）",
      },
      {
        id: "p2",
        left: "prompt=login",
        right: "IdPにSSOセッションが残っていても必ずユーザーへ再認証（パスワード/MFA等）を強制する",
      },
      {
        id: "p3",
        left: "prompt=select_account",
        right: "複数アカウントでログイン中のユーザーに、どのアカウントを使うか選択画面を表示する",
      },
      {
        id: "p4",
        left: "prompt=consent",
        right: "すでに同意済みであっても、権限（スコープ）の同意画面を再度ユーザーに表示する",
      },
    ],
    whyItMatters:
      "高リスク操作前の強制再認証（`prompt=login`）や、一般向けアプリでGoogleログインをログアウトした後に別アカウントを選びやすくするUX改善（`prompt=select_account`）など、実務で頻出する制御。",
    explanation:
      "それぞれの `prompt` 値を使い分けることで、IdPのSSOセッション任せにせずアプリ要件に合った認証UX・セキュリティレベルを細かく制御できます。",
    keyTakeaway: "再認証強制は `prompt=login`、別アカウント切替は `prompt=select_account`。",
    references: [{ title: "OpenID Connect Core 1.0 Section 3.1.2.1" }],
  },
  {
    id: "oa-oidc-11",
    categoryId: "oidc",
    type: "single_choice",
    difficulty: "advanced",
    title: "ステップアップ認証における `max_age` と `auth_time` の関係",
    prompt:
      "ECサイトや金融アプリで、普段はログイン状態を維持しつつ「高額送金やパスワード変更の直前だけ、5分以内に本人認証したユーザーに限定したい（ステップアップ認証）」場合、OIDCの正しい実装はどれか？",
    hint: "認可リクエストで「最大何秒前の認証まで許容するか」を伝え、戻ってきた ID Token の中で「実際にいつ認証が行われたか」を検証する必要がある。",
    searchKeywords: [
      "OIDC max_age auth_time ステップアップ認証",
      "OpenID Connect acr_values max_age",
    ],
    options: [
      {
        id: "a",
        text: "認可リクエストに max_age=300 を指定し、返却された ID Token の auth_time クレームが現在時刻から300秒以内であることをアプリ側でも必ず検証する",
      },
      {
        id: "b",
        text: "Access Token の exp（有効期限）が300秒以内であれば直近5分以内に認証されたとみなして操作を許可する",
      },
      {
        id: "c",
        text: "max_age=300 を送るだけでIdPが保証してくれるため、アプリ側で ID Token の auth_time を検証する必要はない",
      },
      {
        id: "d",
        text: "ID Token の iat（発行時刻）が5分以内であればユーザーが直近でパスワード入力したと判断できる",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "SSO環境では「1週間前にログインしたセッション」から今発行されたばかりのID Token（`iat` は数秒前！）が返ってくることがある。`iat`（発行時刻）と `auth_time`（本人が認証操作した時刻）はまったく別物。",
    explanation:
      "`iat` はトークン発行時刻であり、SSOセッションによるサイレント発行でも最新時刻になります（dは誤り）。本人認証の新鮮さを保証するには `max_age` を送り、必ず `auth_time` クレームをアプリ側でも検証します（a）。",
    keyTakeaway: "`iat`＝トークン発行時刻、`auth_time`＝本人が実際に認証した時刻。ステップアップ認証は `max_age` + `auth_time`。",
  },
  {
    id: "oa-oidc-12",
    categoryId: "oidc",
    type: "self_check",
    difficulty: "advanced",
    title: "OIDC の Pairwise（ペアワイズ）Subject 識別子の設計思想",
    prompt:
      "OIDCでは、ユーザー識別子（`sub`）の払い出し方式として「Public（全アプリで同じ `sub`）」のほかに「Pairwise（アプリごとに異なる `sub` を払い出す）」方式があります。なぜ Pairwise 方式が仕様に用意されたのか、その背景と注意点を整理してみてください。",
    hint: "複数の別会社のサービスが「同じIdPの同じユーザーID（`sub`）」を受け取ったとき、裏で名寄せ（トラッキング）されたら何が起きるだろう？",
    searchKeywords: [
      "OIDC Pairwise Subject Identifier とは",
      "OpenID Connect Core Section 8.1",
    ],
    checkPoints: [
      "異なる運営者（RP）同士が同じ `sub` を突き合わせてユーザー行動を名寄せ・追跡（トラッキング）するプライバシー侵害を防ぐため",
      "Pairwise では同じユーザーでも RP（セクター識別子）ごとに異なる `sub` が発行される",
      "逆に自社グループの複数アプリ間で同一ユーザーとして連携したい場合は、同じ `sector_identifier_uri` を共有するなどの設計が必要になる",
    ],
    whyItMatters:
      "Apple Sign In やマイナンバー関連・金融系IdPなどプライバシー要件の厳しい領域で採用されており、知らずに設計すると「別サービス間で `sub` が一致しない！」とハマるポイント。",
    explanation:
      "Pairwise 識別子は、ユーザーが複数サービスにログインしてもサービス間で勝手にIDを突き合わせられないようにするプライバシー保護の仕組みです。",
    keyTakeaway: "Pairwise `sub` はサービス間の勝手な名寄せを防ぐ仕組み。グループ連携時は `sector_identifier_uri` を意識する。",
  },

  // ===== 4. 脅威と対策（+6問） =====
  {
    id: "oa-sec-7",
    categoryId: "security",
    type: "single_choice",
    difficulty: "advanced",
    title: "OAuth Mix-Up 攻撃と `iss` パラメータ（RFC 9207）の役割",
    prompt:
      "1つのアプリが複数の認可サーバー（例：安全なIdP-Aと、攻撃者が細工した悪意あるIdP-B）に対応しているときに発生する「OAuth Mix-Up 攻撃」と、その標準対策（RFC 9207）の説明として正しいものはどれか？",
    hint: "クライアントが「今やり取りしているのはIdP-Bだ」と勘違いしているのに、ブラウザが返してきた認可コードは実は「IdP-A」が発行したものだった…その結果、クライアントはそのコードをどこへ送ってしまうだろう？",
    searchKeywords: [
      "OAuth Mix-Up Attack わかりやすく",
      "RFC 9207 OAuth 2.0 Authorization Server Issuer Identification",
    ],
    options: [
      {
        id: "a",
        text: "クライアントがどのIdPから返ってきた認可コードか誤認し、正規IdPの認可コードを攻撃者のTokenエンドポイントへ送ってしまう攻撃。対策として認可レスポンスに `iss` パラメータを含めて照合する",
      },
      {
        id: "b",
        text: "Access TokenとID Tokenの文字列を混ぜて送信することで署名検証をバイパスする攻撃。対策としてJWE暗号化を必須にする",
      },
      {
        id: "c",
        text: "異なるユーザーのRefresh TokenがCDNキャッシュで入れ替わる攻撃。対策としてCache-Control: no-storeを付与する",
      },
      {
        id: "d",
        text: "複数のブラウザタブで同時にログインするとstateが上書きされるバグ。対策としてlocalStorageにstateを保存する",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "マルチIdP対応（複数企業のSSO連携など）を行うB2B SaaSでは、全IdPで同じ `/callback` URLを使い回すと、クライアントが「どのIdPからの戻りか」を取り違えて正規の認可コードを攻撃者サーバーへ自ら差し出してしまう。",
    explanation:
      "Mix-Up攻撃では、攻撃者が認可リクエストの行き先をすり替えることで、クライアントに「IdP-Aが発行した認可コード」を「攻撃者(IdP-B)のTokenエンドポイント」へ送信させます。対策は IdPごとに別々の `redirect_uri` を使うか、認可レスポンスの `iss` パラメータ（RFC 9207）を期待するIdPと照合することです（a）。",
    explanationMermaidDiagram: `sequenceDiagram
  participant C as Client
  participant Att as 攻撃者IdP (IdP-B)
  participant Good as 正規IdP (IdP-A)
  Note over C: セッションに「IdP-Bで開始」と記録
  Note over Att: 認可リクエストを正規IdP-Aへすり替え誘導
  Good-->>C: /callback?code=GOOD_CODE&iss=https://idp-a.example
  Note over C: RFC 9207: iss(IdP-A) != 期待値(IdP-B) を検知してブロック!
  Note over C: (未対策だと GOOD_CODE を攻撃者IdP-BへPOSTしてしまう)`,
    keyTakeaway: "複数IdP対応では「この認可コードは本当に期待したIdPから来たか？」を `iss`（RFC 9207）やIdP別コールバックURLで検証する。",
    references: [{ title: "RFC 9207 - OAuth 2.0 Authorization Server Issuer Identification" }],
  },
  {
    id: "oa-sec-8",
    categoryId: "security",
    type: "ordering",
    difficulty: "advanced",
    title: "PKCEがない場合に「認可コード横取り攻撃」が成立する手順",
    prompt:
      "モバイルアプリでカスタムURLスキーム（例：`myapp://callback`）を使い、PKCEを実装していない場合に、端末内の悪意ある別アプリがユーザーのアクセストークンを奪う攻撃手順を正しい順に並べてください。",
    hint: "攻撃者アプリが先に同じカスタムURLスキームをOSに登録しておき、システムブラウザからの戻り（認可コード）を横取りして Token エンドポイントを叩く流れだ。",
    hintMermaidDiagram: `sequenceDiagram
  participant Evil as 悪意あるアプリ
  participant Good as 正規アプリ
  participant AS as Auth Server
  Note over Evil: 1. 先に同じURLスキームをOS登録
  Good->>AS: 2. ブラウザ経由でログイン・同意
  AS-->>Evil: 3. リダイレクト(???)を横取り!
  Evil->>AS: 4. 横取りした値で POST /token
  AS-->>Evil: 5. PKCEなしのためトークン発行`,
    searchKeywords: [
      "認可コード横取り攻撃 カスタムURLスキーム PKCE",
      "RFC 7636 Authorization Code Interception",
    ],
    sequenceItems: [
      {
        id: "a1",
        text: "端末に潜む悪意あるアプリが、正規アプリと同じカスタムURLスキーム（myapp://）をOSに登録しておく",
      },
      {
        id: "a2",
        text: "ユーザーが正規アプリからシステムブラウザ経由で認可サーバーにログインし、同意する",
      },
      {
        id: "a3",
        text: "認可サーバーが myapp://callback?code=SECRET_CODE へリダイレクトするが、悪意あるアプリがそれを横取りする",
      },
      {
        id: "a4",
        text: "悪意あるアプリが横取りした認可コードと（公開情報である）client_id を使って /token へ POST する",
      },
      {
        id: "a5",
        text: "PKCE検証がないため認可サーバーが正規クライアントと区別できず、悪意あるアプリへアクセストークンを発行してしまう",
      },
    ],
    whyItMatters:
      "「なぜPKCEが必要なのか？」を攻撃者目線でトレースできると、単なるパラメータ暗記ではなく、モバイルやSPAでPKCEが絶対必須である理由が完全に腹落ちする。",
    explanation:
      "カスタムURLスキームはOS上で複数アプリが同じスキームを登録できるため、認可コードが横取りされる危険があります。PKCEがあれば #4 で `code_verifier` を出せず攻撃が完全に失敗します（さらにUniversal Links / App Linksの利用も推奨されます）。",
    explanationMermaidDiagram: `sequenceDiagram
  participant Evil as 悪意あるアプリ
  participant Good as 正規アプリ
  participant AS as Auth Server
  Note over Evil: 1. myapp:// をOSに事前登録
  Good->>AS: 2. システムブラウザでログイン・同意
  AS-->>Evil: 3. myapp://callback?code=SECRET を横取り!
  Evil->>AS: 4. POST /token (code=SECRET, client_id)
  AS-->>Evil: 5. PKCEなしのため区別できず Access Token 発行`,
    keyTakeaway: "攻撃手順を知ればPKCEの意味がわかる：コードが盗まれても `code_verifier` がなければ交換できない。",
  },
  {
    id: "oa-sec-9",
    categoryId: "security",
    type: "spot_flaw",
    difficulty: "intermediate",
    title: "【設定レビュー】BFFのCookie設定と認可サーバー設定の欠陥",
    prompt:
      "BFFパターンのセッションCookie発行設定と、認可サーバー側のクライアント登録設定です。重大なセキュリティ上の欠陥がある箇所を2つ指摘してください。",
    hint: "「XSSからCookieを守れているか」「redirect_uriが厳密一致になっているか」の2点を確認しよう。",
    searchKeywords: [
      "Set-Cookie HttpOnly Secure SameSite",
      "redirect_uri ワイルドカード 危険",
    ],
    flawSnippets: [
      {
        id: "c1",
        label: "BFFのSet-Cookieヘッダー",
        code: `Set-Cookie: sid=9f8a7b; Secure; SameSite=Lax; Path=/`,
      },
      {
        id: "c2",
        label: "CSRF対策（状態変更API）",
        code: `if (req.headers.origin !== "https://app.example.com") return res.status(403).end();`,
      },
      {
        id: "c3",
        label: "認可サーバー側の許可redirect_uri",
        code: `allowed_redirect_uris: ["https://app.example.com/*"]`,
      },
      {
        id: "c4",
        label: "トークン交換設定",
        code: `pkce_required: true,\nclient_auth_method: "private_key_jwt"`,
      },
    ],
    correctFlawIds: ["c1", "c3"],
    whyItMatters:
      "せっかくBFFを導入しても `HttpOnly` を付け忘れると `document.cookie` からセッションIDをXSSで抜かれ、BFFの意味が半減する。また `redirect_uri` のワイルドカードはOpen Redirector経由のコード漏洩を招く。",
    explanation:
      "#1 は `HttpOnly` 属性が抜けているためJSからセッションIDが読めてしまいます。#3 はワイルドカード（`/*`）を許可しており、完全一致（Exact Match）の原則に違反しています。",
    keyTakeaway: "BFFのCookieは `HttpOnly; Secure; SameSite=Lax` の3点セット、redirect_uriは完全一致。",
  },
  {
    id: "oa-sec-10",
    categoryId: "security",
    type: "matching",
    difficulty: "intermediate",
    title: "4大攻撃と主担当の防御策の対応づけ",
    prompt:
      "OAuth / OIDC でよく混同される4つの脅威（左）と、それを防ぐ主担当の仕組み（右）を正しくペア結びしてください。",
    hint: "「ログイン時のすり替え」「認可コードの横取り」「ID Tokenの使い回し」「盗まれたAccess Tokenの別端末利用」の4つを切り分けよう。",
    searchKeywords: ["OAuth state PKCE nonce DPoP 違い"],
    matchingPairs: [
      {
        id: "t1",
        left: "Login CSRF（攻撃者のアカウントに被害者をログインさせる）",
        right: "state パラメータ（セッション照合）",
      },
      {
        id: "t2",
        left: "認可コード横取り攻撃（途中奪取したコードでトークン交換）",
        right: "PKCE（code_verifier / code_challenge）",
      },
      {
        id: "t3",
        left: "ID Token リプレイ攻撃（別セッションのID Tokenを再利用）",
        right: "nonce パラメータ（ID Token内照合）",
      },
      {
        id: "t4",
        left: "漏洩したBearerアクセストークンの別端末からの悪用",
        right: "DPoP / mTLS（Sender-Constrained Token）",
      },
    ],
    whyItMatters:
      "「PKCEを入れたからもう全部安全」ではなく、どの防御策がどの攻撃レイヤーを担当しているかを明確に把握することで、設計レビューの抜け漏れをなくせる。",
    explanation:
      "stateはCSRF、PKCEは認可コード交換の本人性、nonceはID Tokenのセッション紐づけ、DPoP/mTLSは発行済みアクセストークンの送信元束縛をそれぞれ担当します。",
    keyTakeaway: "state / PKCE / nonce / DPoP はそれぞれ守備範囲が違う。役割を1対1で語れるようにする。",
  },
  {
    id: "oa-sec-11",
    categoryId: "security",
    type: "single_choice",
    difficulty: "advanced",
    title: "FAPI（Financial-grade API）が高度な拡張仕様を必須にする背景",
    prompt:
      "銀行のオープンバンキング等で採用されるセキュリティプロファイル「FAPI 2.0」が、通常の OAuth 2.0 に加えて PAR・PKCE・Sender-Constrained Token（mTLS/DPoP）・`private_key_jwt` などを組み合わせる設計思想として最も適切なものはどれか？",
    hint: "通常の OAuth 2.0 は柔軟なフレームワークゆえに「安全でない選択肢（弱い設定）」も選べてしまう。金融インフラで求められる「多層防御と安全なデフォルト」の観点で考えよう。",
    searchKeywords: ["FAPI 2.0 Security Profile とは", "OAuth 2.0 FAPI なぜ必要"],
    options: [
      {
        id: "a",
        text: "フロントチャネルでの改ざん防止（PAR）、コード横取り防止（PKCE）、トークン盗難悪用防止（mTLS/DPoP）を多層で強制し、1箇所破られても送金等の致命的被害を防ぐため",
      },
      {
        id: "b",
        text: "TLS（HTTPS）の暗号化オーバーヘッドを削減し、銀行APIのスループットを最大化するため",
      },
      {
        id: "c",
        text: "各銀行が独自の独自暗号アルゴリズムを自由に設計・運用できるようにするため",
      },
      {
        id: "d",
        text: "ユーザーの同意画面を省略してフィンテックアプリが全口座情報へ自動アクセスできるようにするため",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "OAuth 2.0 は「フレームワーク」なので、実装者が弱い設定を選ぶと簡単に穴が空く。FAPI 2.0 は「高リスク領域で絶対に妥協してはいけない最強の組み合わせ」をプロファイルとして固定した仕様。",
    explanation:
      "FAPI 2.0 は認可リクエスト保護（PAR）、認可コード保護（PKCE）、クライアント認証強化（private_key_jwt/mTLS）、トークン盗難耐性（mTLS/DPoP）をすべて必須化し、高度な攻撃者に対しても多層防御を実現します（a）。",
    keyTakeaway: "FAPI 2.0＝「最も安全なOAuth 2.0拡張の組み合わせ」を固定した金融グレードの多層防御プロファイル。",
    references: [{ title: "OpenID FAPI 2.0 Security Profile" }],
  },
  {
    id: "oa-sec-12",
    categoryId: "security",
    type: "self_check",
    difficulty: "intermediate",
    title: "XSS と CSRF の攻撃原理と `localStorage` vs `HttpOnly Cookie` の本質",
    prompt:
      "同僚エンジニアから「`localStorage` なら CSRF が起きないから Cookie より安全なのでは？」と相談されました。アーキテクトとして、`localStorage` と `HttpOnly Cookie` のセキュリティ上のトレードオフと推奨構成をどう説明するか整理してみてください。",
    hint: "「自動送信されるか」「JSから読めるか」「XSSが1箇所起きたときの被害の深刻さ」「CookieのCSRF対策のしやすさ」の4点で比較しよう。",
    searchKeywords: ["XSS CSRF 違い localStorage HttpOnly Cookie"],
    checkPoints: [
      "localStorage は自動送信されないため CSRF には強いが、同一オリジンの全JS（XSSや侵害されたnpm）から読めるためトークン自体を永続窃取されるリスクがある",
      "HttpOnly Cookie は JS から読めないため XSS でトークン自体を盗まれない（トークン隔離）",
      "HttpOnly Cookie は自動送信されるため CSRF の標的になり得るが、SameSite=Lax/Strict と CSRFトークン / Origin検証で確実に防げる",
      "結論として「XSSでトークンを盗まれる致命傷」を避けるため、高機密SPAでは BFF + HttpOnly Cookie + CSRF対策 が推奨される",
    ],
    whyItMatters:
      "「CSRFに強いからlocalStorage」という議論は実務の設計レビューで何度も登場する。両者の非対称なトレードオフを言語化できると、説得力のあるアーキテクチャ判断ができる。",
    explanation:
      "CookieのCSRFは `SameSite=Lax` や Origin 検証で構造的に防ぎやすい一方、フロントエンドのXSS（外部npm含む）を100%ゼロと保証するのは極めて困難です。そのためトークンをJSから隔離する設計が優先されます。",
    keyTakeaway: "CSRFは防ぎやすいがXSSゼロ保証は困難。ゆえに `HttpOnly Cookie` + CSRF対策が王道。",
  },

  // ===== 5. 設計トレードオフ（+6問） =====
  {
    id: "oa-arch-7",
    categoryId: "architecture",
    type: "single_choice",
    difficulty: "advanced",
    title: "Phantom Token パターン（API Gatewayでのトークン変換）の狙い",
    prompt:
      "外部クライアントにはランダムな「Opaque Token（不透明トークン）」を渡し、エッジの API Gateway が認可サーバーへ問い合わせて「内部用 JWT」に変換してから後段のマイクロサービスへ流す **Phantom Token パターン** の最大のメリットはどれか？",
    hint: "外部にJWTを出すと「中身（内部ロール・権限）が見える」「即時失効しにくい」。一方、全マイクロサービスが毎回Introspectionすると「遅い」。API Gatewayを境界にするとどう両取りできる？",
    searchKeywords: [
      "Phantom Token Pattern OAuth API Gateway",
      "Opaque Token JWT 変換 マイクロサービス",
    ],
    options: [
      {
        id: "a",
        text: "外部へは内部構造を隠しつつ即時失効しやすいOpaque Tokenを配り、内部マイクロサービス間では高速なステートレスJWT検証（＋Gatewayキャッシュ）を両立できる",
      },
      {
        id: "b",
        text: "API Gatewayがユーザーのパスワードを直接受け取ってJWTへ変換するため、認可サーバーを完全に廃止できる",
      },
      {
        id: "c",
        text: "内部マイクロサービス間の通信を暗号化せずに平文HTTPで安全に流せるようになる",
      },
      {
        id: "d",
        text: "外部クライアントがAPI Gatewayを経由せずに直接各マイクロサービスへアクセスできるようになる",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "「外部向け（秘匿性・即時失効を重視）」と「内部向け（低レイテンシ・豊富なクレームを重視）」という相反する要件を、API Gatewayという境界で変換することで綺麗に両立する高度な実務パターン。",
    explanation:
      "Phantom Tokenパターンでは、外部には中身が読めないOpaque Tokenのみを露出し、API GatewayがIntrospection（＋短時間キャッシュ）で内部用JWTへ差し替えて後段サービスへ渡します（a）。",
    explanationMermaidDiagram: `sequenceDiagram
  participant C as 外部クライアント
  participant GW as API Gateway
  participant AS as Auth Server
  participant MS as 内部マイクロサービス
  C->>GW: 1. API Request (Bearer Opaque Token)
  GW->>AS: 2. Introspection (キャッシュ利用可)
  AS-->>GW: 3. 内部用JWTを返却
  GW->>MS: 4. API Request (Bearer 内部JWT)
  Note over MS: 公開鍵で超高速ローカル検証`,
    keyTakeaway: "外はOpaque（秘匿・失効重視）、内はJWT（高速検証）。境界のAPI Gatewayで変換する。",
  },
  {
    id: "oa-arch-8",
    categoryId: "architecture",
    type: "single_choice",
    difficulty: "advanced",
    title: "Token Exchange（RFC 8693）における「委任」と「代理」の違い",
    prompt:
      "マイクロサービスAがユーザーのリクエストを受けて下流のサービスBを呼び出す際、Token Exchange（RFC 8693）で「委任（Delegation：`act` クレーム付き）」を使うことが「代理（Impersonation：ユーザーになりきる）」より監査・セキュリティ上優れている点はどれか？",
    hint: "もし下流のサービスBで不正なデータ変更が起きたとき、「ユーザー本人が直接やった」のか「サービスAがユーザーの代理で実行した」のか監査ログで見分けられるかを考えよう。",
    searchKeywords: [
      "RFC 8693 Delegation Impersonation 違い",
      "OAuth Token Exchange act クレーム",
    ],
    options: [
      {
        id: "a",
        text: "元のユーザー（sub）に加えて「どのサービスを経由・代行したか（actクレーム）」がトークンに記録されるため、最小権限へのダウンスコープと正確な監査証跡を両立できる",
      },
      {
        id: "b",
        text: "委任トークンは有効期限が無制限になるため、長時間バッチ処理でもリフレッシュが不要になる",
      },
      {
        id: "c",
        text: "委任を使うとサービスB側でのトークン署名検証を省略でき、通信レイテンシがゼロになる",
      },
      {
        id: "d",
        text: "代理（Impersonation）ではサービスBがユーザーID（sub）を一切知ることができないため業務処理ができない",
      },
    ],
    correctOptionIds: ["a"],
    whyItMatters:
      "マイクロサービスが複雑化すると、「誰がどのサービス経由で重要データを触ったか」を追跡できる監査性（Accountability）と、下流へ必要最小限の権限だけ渡す設計が不可欠になる。",
    explanation:
      "ImpersonationではサービスAがユーザーに完全になりきるため、サービスBからは経由元が見えません。Delegationでは `act`（Actor）クレームにサービスAの識別子が刻まれるため、呼び出しチェーンの監査と権限制御が厳密に行えます（a）。",
    keyTakeaway: "マイクロサービス間の権限伝播は、誰を経由したか残る Delegation（`act` クレーム）が監査上強い。",
    references: [{ title: "RFC 8693 - OAuth 2.0 Token Exchange" }],
  },
  {
    id: "oa-arch-9",
    categoryId: "architecture",
    type: "spot_flaw",
    difficulty: "advanced",
    title: "【設計レビュー】マルチテナントSaaSのAPI認可コードの致命的な穴",
    prompt:
      "B2B SaaSの請求書取得APIの実装です。他社の請求書データを盗み見られる（クロステナント情報漏洩：IDOR）原因となっている欠陥箇所を1つ指摘してください。",
    hint: "「署名検証済みのJWTから取り出した値」ではなく、「ユーザーが自由に書き換えられるリクエスト側の値」をそのままDB検索に使っている箇所はどこだ？",
    searchKeywords: [
      "マルチテナント IDOR 認可漏れ 対策",
      "JWT tenant_id DBクエリ 強制",
    ],
    flawSnippets: [
      {
        id: "m1",
        label: "JWT検証とクレーム抽出",
        code: `const claims = await verifyJwt(req.headers.authorization, JWKS_URI);\nconst authedTenantId = claims.tenant_id;`,
      },
      {
        id: "m2",
        label: "ロール権限チェック",
        code: `if (!claims.roles.includes("billing:read")) {\n  return res.status(403).json({ error: "Forbidden" });\n}`,
      },
      {
        id: "m3",
        label: "DBからの請求書取得クエリ",
        code: `const targetTenantId = req.params.tenantId;\nconst invoices = await db.invoices.findMany({ where: { tenantId: targetTenantId } });`,
      },
      {
        id: "m4",
        label: "レスポンス返却",
        code: `return res.status(200).json({ invoices });`,
      },
    ],
    correctFlawIds: ["m3"],
    whyItMatters:
      "認証（JWT検証）もロールチェック（`billing:read`）も通っているのに、URLパラメータの `req.params.tenantId` をそのままクエリに渡したせいでA社の担当者がB社の請求書を丸見えにできる、実務で最も多いインシデントの典型。",
    explanation:
      "#3 では検証済みの `authedTenantId` を使わず、クライアントが書き換え可能な `req.params.tenantId` でDB検索しています。必ず `authedTenantId` との一致チェック＋DBクエリ条件（さらにPostgreSQL RLS等）で強制すべきです。",
    keyTakeaway: "ロール（機能権限）だけでなく、データ所有権（`claims.tenant_id`）を必ずDB条件まで強制する。",
  },
  {
    id: "oa-arch-10",
    categoryId: "architecture",
    type: "matching",
    difficulty: "advanced",
    title: "アーキテクチャ要件と最適パターンの対応づけ",
    prompt:
      "左の4つのプロダクト要件に対して、アーキテクトとして最も筋の良い認証・認可構成を右から選んでペアを結んでください。",
    hint: "過剰設計を避けつつ、リスクの高い要件には適切な防御層（BFF / Gateway変換 / OIDC+セッション）を当てよう。",
    searchKeywords: ["OAuth アーキテクチャ パターン 選定"],
    matchingPairs: [
      {
        id: "ar1",
        left: "外部API公開もモバイルも当面ない自社完結Webアプリ",
        right: "外部IdP(OIDC)でログイン ＋ アプリ内はHttpOnly Cookieセッション",
      },
      {
        id: "ar2",
        left: "XSSリスクを極小化したい高機密SPA（金融・医療等）",
        right: "BFFパターン（トークンをサーバーに閉じ込めHttpOnly Cookieで通信）",
      },
      {
        id: "ar3",
        left: "外部には内部権限を隠しつつ、内部マイクロサービスは高速検証したい",
        right: "Phantom Tokenパターン（GatewayでOpaque → 内部JWT変換）",
      },
      {
        id: "ar4",
        left: "複数企業のSSOを一元管理し、ログアウト時に全社内アプリを即落としたい",
        right: "RP-Initiated Logout ＋ Back-Channel Logout（サーバー側sid管理）",
      },
    ],
    whyItMatters:
      "「すべてのシステムに同じ認証構成を当てはめる」のではなく、システム規模・セキュリティ要件・運用コストのバランスから最適なパターンを選べるのがアーキテクトの腕の見せ所。",
    explanation:
      "自社完結WebならシンプルなセッションCookie、高機密SPAはBFF、大規模マイクロサービスはPhantom Token、社内SSO一斉終了はBack-Channel Logoutがそれぞれの最適解です。",
    keyTakeaway: "銀の弾丸はない。要件（機密性・規模・SSO有無）に応じて最適なパターンを使い分ける。",
  },
  {
    id: "oa-arch-11",
    categoryId: "architecture",
    type: "ordering",
    difficulty: "advanced",
    title: "BFFパターンにおける透過的トークンリフレッシュの流れ",
    prompt:
      "BFFサーバーで管理している Access Token が期限切れ（401）になった際、ブラウザ（SPA）に再ログインさせず裏側でトークンを更新してデータを返す正しい処理順を並べてください。",
    hint: "ブラウザは常にHttpOnly CookieだけでBFFと通信し、401検知→リフレッシュ→リトライはすべてBFFとAPI/IdPのサーバー間だけで完結する！",
    hintMermaidDiagram: `sequenceDiagram
  participant SPA as Browser (SPA)
  participant BFF as BFF Server
  participant API as Resource API
  participant AS as Auth Server
  SPA->>BFF: 1. リクエスト (HttpOnly Cookie)
  BFF->>API: 2. 期限切れトークンで呼出 → 401
  BFF->>AS: 3. ??? で更新要求
  Note over BFF: 4. 新トークンをストア保存
  BFF->>API: 5. 再実行 → 200 OK をSPAへ返却`,
    searchKeywords: ["BFF トークンリフレッシュ シーケンス", "BFF 401 リトライ 設計"],
    sequenceItems: [
      {
        id: "r1",
        text: "ブラウザ（SPA）が HttpOnly セッションCookie付きで BFF へ APIリクエストを送る",
      },
      {
        id: "r2",
        text: "BFFがセッションストアから Access Token を取り出してリソースAPIを叩くが、期限切れで 401 が返る",
      },
      {
        id: "r3",
        text: "BFFがセッションストアの Refresh Token を使い、バックチャネルで認可サーバーの /token へ更新要求する",
      },
      {
        id: "r4",
        text: "BFFが新しい Access Token（およびローテーションされた Refresh Token）をセッションストアへ保存する",
      },
      {
        id: "r5",
        text: "BFFが新しい Access Token でリソースAPIを再実行し、取得したデータをブラウザへ 200 OK で返す",
      },
    ],
    whyItMatters:
      "BFFの大きな利点の1つが「トークン期限切れとリフレッシュの複雑さをフロントエンド（SPA）から完全に隠蔽できる」こと。なお実務では同時並列リクエスト時のリフレッシュ競合（Race Condition）のロック制御も重要になる。",
    explanation:
      "ブラウザはトークンの存在すら知らず、BFFが401検知・リフレッシュ・ストア更新・APIリトライをすべて裏で透過的に処理します。",
    explanationMermaidDiagram: `sequenceDiagram
  participant SPA as Browser (SPA)
  participant BFF as BFF Server
  participant API as Resource API
  participant AS as Auth Server
  SPA->>BFF: 1. GET /api/me (HttpOnly Cookie)
  BFF->>API: 2. GET /me (旧Access Token) → 401 Expired
  BFF->>AS: 3. POST /token (grant_type=refresh_token)
  AS-->>BFF: 4. 新Access Token + 新Refresh Token (ストア保存)
  BFF->>API: 5. GET /me (新Access Token) → 200 OK
  BFF-->>SPA: 200 OK (SPAは再ログイン不要!)`,
    keyTakeaway: "BFFはトークン保護だけでなく、リフレッシュやリトライの複雑さもフロントエンドから隠蔽できる。",
  },
  {
    id: "oa-arch-12",
    categoryId: "architecture",
    type: "self_check",
    difficulty: "advanced",
    title: "マネージドIdP（Auth0 / Cognito等）vs 自前認証基盤の判断基準",
    prompt:
      "新規SaaSを立ち上げる際、「Auth0 / Cognito / Clerk などのマネージドIdPを採用すべきか、それとも自前で認証基盤を作るべきか」をアーキテクトとして判断する際の主要な比較観点を頭の中で整理してみてください。",
    hint: "「セキュリティ・コンプライアンス対応の継続コスト」「B2Bエンタープライズ要件（SAML/MFA/パスキー）」「MAU課金・ベンダーロックイン」のバランスで考えよう。",
    searchKeywords: [
      "認証基盤 自前 マネージド 比較",
      "Auth0 Cognito 選定基準 アーキテクチャ",
    ],
    checkPoints: [
      "セキュリティ継続運用（脆弱性対応・PKCE/FAPI/パスキー/MFA・ブルートフォース対策）を自前で維持する人的コストと事故リスク",
      "B2B向けエンタープライズSSO（SAML 2.0 / OIDC / SCIMプロビジョニング）を将来求められたときの対応スピード",
      "ユーザー数（MAU）急増時の課金スケールと、ベンダーロックイン（パスワードハッシュ移行や標準OIDC準拠による乗り換えやすさ）",
      "「認証は差別化要因（コアコンピタンス）ではない」ため、特別な制約がない限り標準OIDC準拠のマネージドIdP（またはOSSのKeycloak等）を選ぶのが定石",
    ],
    whyItMatters:
      "「最初は簡単そうだから自前で作る」と、後からMFA・SAML連携・セッション無効化・不正ログイン検知などを全部自前開発する泥沼にハマりやすい。ビルド vs バイの判断はアーキテクトの最重要スキル。",
    explanation:
      "認証は「作れても、安全に運用し続けるコスト」が極めて高い領域です。標準仕様（OIDC）に沿ってマネージドIdPと疎結合に連携し、将来の乗り換え余地を残す設計が最も現実的です。",
    keyTakeaway: "認証はコア事業でない限り買え（マネージドIdP）。ただし標準OIDCで疎結合にしてロックインを抑える。",
  },
];
