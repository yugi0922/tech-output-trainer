import type { Course } from "@/types/course";

export const OAUTH_OIDC_COURSE: Course = {
  id: "oauth-oidc-master",
  title: "OAuth 2.0 / OIDC アーキテクチャ定着ドリル",
  description:
    "認可フロー、トークン/JWT仕様、OIDC認証、セキュリティ対策（PKCE/CSRF等）、実務の設計トレードオフ（BFF・マイクロサービス）を穴埋め・選択・図解問題で体系的に定着させます。",
  version: "1.0.0",
  tags: ["OAuth 2.0", "OIDC", "セキュリティ", "認証・認可", "アーキテクチャ"],
  isBuiltin: true,
  categories: [
    {
      id: "core_flows",
      name: "認可フロー基礎",
      description: "ロール定義・Authorization Code・Client Credentialsなどの基本フロー",
    },
    {
      id: "tokens",
      name: "トークン・JWT",
      description: "Access/Refresh Token、JWT構造、JWKS鍵ローテーション",
    },
    {
      id: "oidc",
      name: "OIDC拡張",
      description: "OAuthとの違い、ID Token検証、nonce、UserInfoエンドポイント",
    },
    {
      id: "security",
      name: "脅威と対策",
      description: "PKCE、state(CSRF対策)、redirect_uri検証、トークン保護",
    },
    {
      id: "architecture",
      name: "設計トレードオフ",
      description: "BFFパターン、ステートレスvsステートフル検証などの実務設計",
    },
  ],
  questions: [
    // ===== 1. 認可フロー基礎 =====
    {
      id: "oa-flow-1",
      categoryId: "core_flows",
      type: "fill_in_blank",
      difficulty: "basic",
      title: "OAuth 2.0 の4つのロール",
      prompt:
        "OAuth 2.0では、保護対象リソースの所有者であるユーザーを {{1}}、リソースへアクセスしたいアプリを {{2}}、トークンを発行するサーバーを {{3}}、APIを提供するサーバーを {{4}} と呼ぶ。",
      blanks: [
        {
          id: "1",
          answer: "Resource Owner",
          aliases: ["リソースオーナー"],
          choices: ["Resource Owner", "Client", "User Agent", "Identity Provider"],
        },
        {
          id: "2",
          answer: "Client",
          aliases: ["クライアント"],
          choices: ["Client", "Resource Server", "Authorization Server", "Proxy"],
        },
        {
          id: "3",
          answer: "Authorization Server",
          aliases: ["認可サーバー"],
          choices: ["Authorization Server", "Resource Server", "API Gateway", "Client"],
        },
        {
          id: "4",
          answer: "Resource Server",
          aliases: ["リソースサーバー"],
          choices: ["Resource Server", "Authorization Server", "Resource Owner", "Client"],
        },
      ],
      explanation:
        "OAuth 2.0の仕様（RFC 6749）は、Resource Owner・Client・Authorization Server・Resource Server の4者の責務分離が土台です。特に認可サーバーとリソースサーバーを分離できる点がスケーラブルな設計の鍵になります。",
      keyTakeaway: "4つのロールの責務分離を正確に言えることが、すべてのOAuth設計の出発点。",
      references: [{ title: "RFC 6749 Section 1.1 - Roles" }],
    },
    {
      id: "oa-flow-2",
      categoryId: "core_flows",
      type: "fill_in_blank",
      difficulty: "basic",
      title: "Authorization Code Flow の2段階交換",
      prompt:
        "Authorization Code Flowでは、フロントチャネル経由で {{1}} エンドポイントから短命な {{2}} を受け取り、続けてバックチャネル経由で {{3}} エンドポイントへ送りアクセストークンと交換する。",
      mermaidDiagram: `sequenceDiagram
  participant UA as Browser (User)
  participant C as Client App
  participant AS as Auth Server
  UA->>AS: 1. GET /??? (response_type=code)
  AS-->>UA: 2. Redirect with ???
  UA->>C: 3. Callback with code
  C->>AS: 4. POST /??? (grant_type=authorization_code)
  AS-->>C: 5. Access Token`,
      blanks: [
        {
          id: "1",
          answer: "Authorization",
          aliases: ["認可", "authorize", "/authorize"],
          choices: ["Authorization", "Token", "UserInfo", "Introspection"],
        },
        {
          id: "2",
          answer: "Authorization Code",
          aliases: ["認可コード", "code"],
          choices: ["Authorization Code", "Access Token", "Refresh Token", "ID Token"],
        },
        {
          id: "3",
          answer: "Token",
          aliases: ["トークン", "token", "/token"],
          choices: ["Token", "Authorization", "JWKS", "Revocation"],
        },
      ],
      explanation:
        "ブラウザ（フロントチャネル）には一度きり・短命の認可コードのみを通し、機密性の高いアクセストークンはサーバー間通信（バックチャネル）の Token エンドポイントで受け取ることで漏洩リスクを下げます。",
      keyTakeaway: "フロントチャネル＝認可コード、バックチャネル＝トークン交換の2段階構造。",
      references: [{ title: "RFC 6749 Section 4.1 - Authorization Code Grant" }],
    },
    {
      id: "oa-flow-3",
      categoryId: "core_flows",
      type: "single_choice",
      difficulty: "basic",
      title: "マシン間通信（M2M）に適したグラントタイプ",
      prompt:
        "夜間バッチ処理サーバーが、エンドユーザーの介在なしに自社バックエンドAPIへアクセスするためのアクセストークンを取得したい。最も適切なグラントタイプはどれか？",
      options: [
        { id: "a", text: "Authorization Code Grant" },
        { id: "b", text: "Client Credentials Grant" },
        { id: "c", text: "Device Authorization Grant" },
        { id: "d", text: "Resource Owner Password Credentials Grant" },
      ],
      correctOptionIds: ["b"],
      explanation:
        "ユーザー（Resource Owner）の同意画面が不要なシステム間通信（M2M）では、クライアント自身の認証情報（client_id / client_secret やクライアント証明書）でトークンを取得する Client Credentials Grant を使います。",
      keyTakeaway: "ユーザー不在のバックエンド間通信＝Client Credentials Grant。",
      references: [{ title: "RFC 6749 Section 4.4 - Client Credentials Grant" }],
    },
    {
      id: "oa-flow-4",
      categoryId: "core_flows",
      type: "multiple_choice",
      difficulty: "intermediate",
      title: "Implicit Grant が廃止（OAuth 2.1）された理由",
      prompt:
        "かつてSPA向けに利用されていた Implicit Grant（response_type=token）が、OAuth 2.0 Security Best Current Practice および OAuth 2.1 で廃止された主な理由をすべて選べ。",
      options: [
        {
          id: "a",
          text: "アクセストークンがURLフラグメント経由でブラウザ履歴やReferer等から漏洩するリスクが高い",
        },
        {
          id: "b",
          text: "アクセストークンの送信元検証（トークンインジェクション対策）が困難である",
        },
        {
          id: "c",
          text: "認可サーバーがリフレッシュトークンを安全に発行できない",
        },
        {
          id: "d",
          text: "HTTP/2の仕様上、URLフラグメントが送信できなくなったため",
        },
      ],
      correctOptionIds: ["a", "b", "c"],
      explanation:
        "Implicit Grantはフロントチャネルに直接アクセストークンを露出するため、ブラウザ履歴・拡張機能・XSS・リダイレクト経由の漏洩リスクやトークンインジェクションの危険があります。現在は Authorization Code + PKCE が標準です。",
      keyTakeaway: "SPAでもImplicitは使わない。必ず Authorization Code + PKCE（またはBFF）を使う。",
      references: [{ title: "RFC 9700 - OAuth 2.0 Security Best Current Practice" }],
    },

    // ===== 2. トークン・JWT =====
    {
      id: "oa-tok-1",
      categoryId: "tokens",
      type: "fill_in_blank",
      difficulty: "basic",
      title: "3種類のトークンの役割分担",
      prompt:
        "APIへのアクセス権限を表すのが {{1}}、有効期限切れ後に再ログインなしで新しいトークンを得るのが {{2}}、ユーザーの認証結果（誰がログインしたか）をクライアントへ伝えるのが {{3}} である。",
      blanks: [
        {
          id: "1",
          answer: "Access Token",
          aliases: ["アクセストークン"],
          choices: ["Access Token", "ID Token", "Refresh Token", "Session Cookie"],
        },
        {
          id: "2",
          answer: "Refresh Token",
          aliases: ["リフレッシュトークン"],
          choices: ["Refresh Token", "Access Token", "ID Token", "Authorization Code"],
        },
        {
          id: "3",
          answer: "ID Token",
          aliases: ["IDトークン"],
          choices: ["ID Token", "Access Token", "Refresh Token", "CSRF Token"],
        },
      ],
      explanation:
        "最もよくある設計ミスは「ID TokenをAPIのAuthorizationヘッダーに送る」ことです。API呼び出しには必ず Access Token を使い、ID Tokenはクライアント側で認証結果を確認する目的のみに使います。",
      keyTakeaway: "ID Tokenはクライアント向け（認証）、Access TokenはAPI向け（認可）。絶対に混同しない。",
    },
    {
      id: "oa-tok-2",
      categoryId: "tokens",
      type: "single_choice",
      difficulty: "basic",
      title: "JWT（JWS）のセキュリティ特性",
      prompt:
        "標準的な署名付きJWT（JWS: Header.Payload.Signature）のペイロードに関する説明として、正しいものはどれか？",
      options: [
        {
          id: "a",
          text: "暗号化されているため、秘密鍵を持たないクライアントは中身を読めない",
        },
        {
          id: "b",
          text: "Base64URLエンコードされているだけで誰でも読めるが、署名により改ざんを検知できる",
        },
        {
          id: "c",
          text: "署名アルゴリズムに alg: none を指定すると自動で暗号化される",
        },
        {
          id: "d",
          text: "ペイロードにパスワードや機密個人情報を入れても安全である",
        },
      ],
      correctOptionIds: ["b"],
      explanation:
        "JWSは「改ざん防止（完全性）」を提供するものであり「秘匿性（暗号化）」はありません。誰でもBase64URLデコードして中身を見られるため、機密情報は入れないのが鉄則です（暗号化が必要な場合はJWEを使います）。",
      keyTakeaway: "JWT(JWS)は「読めるが改ざんできない」。機密情報はペイロードに入れない。",
      references: [{ title: "RFC 7519 - JSON Web Token (JWT)" }],
    },
    {
      id: "oa-tok-3",
      categoryId: "tokens",
      type: "fill_in_blank",
      difficulty: "intermediate",
      title: "JWKSによる公開鍵取得と鍵ローテーション",
      prompt:
        "リソースサーバーやクライアントが非対称署名（RS256等）のJWTを検証する際、JWTヘッダーの {{1}} クレームを見て、認可サーバーが公開している {{2}} エンドポイントから対応する公開鍵を取得する。",
      mermaidDiagram: `sequenceDiagram
  participant RS as Resource Server
  participant AS as Auth Server
  Note over RS: JWT Header { "alg": "RS256", "???": "key-2026-01" }
  RS->>AS: GET /.well-known/???
  AS-->>RS: Public Keys (JWK Set)
  Note over RS: Verify Signature with matched key`,
      blanks: [
        {
          id: "1",
          answer: "kid",
          aliases: ["Key ID"],
          choices: ["kid", "sub", "aud", "jti"],
        },
        {
          id: "2",
          answer: "JWKS",
          aliases: ["jwks.json", "JWK Set"],
          choices: ["JWKS", "UserInfo", "Introspection", "Token"],
        },
      ],
      explanation:
        "鍵をハードコードするとローテーション時に全サービスが停止します。JWKS（JSON Web Key Set）エンドポイントと `kid`（Key ID）を使うことで、無停止で安全に署名鍵をローテーションできます。",
      keyTakeaway: "公開鍵はハードコードせず、kid + JWKSエンドポイント（＋適切なキャッシュ）で自動追従させる。",
      references: [{ title: "RFC 7517 - JSON Web Key (JWK)" }],
    },
    {
      id: "oa-tok-4",
      categoryId: "tokens",
      type: "single_choice",
      difficulty: "intermediate",
      title: "Refresh Token Rotation と再利用検知",
      prompt:
        "パブリッククライアント（SPA等）でリフレッシュトークンを利用する場合の対策「Refresh Token Rotation」において、すでに使用済みの古いリフレッシュトークンが再度送信された場合、認可サーバーはどのように振る舞うべきか？",
      options: [
        { id: "a", text: "同じアクセストークンを再返却する" },
        { id: "b", text: "そのリクエストだけ拒否し、新しいトークンは有効のままにする" },
        {
          id: "c",
          text: "トークン盗難の可能性があるとみなし、そのトークンファミリー全体（紐づく全トークン）を失効させる",
        },
        { id: "d", text: "クライアントシークレットの再入力を求める" },
      ],
      correctOptionIds: ["c"],
      explanation:
        "Refresh Token Rotationではリフレッシュのたびに新しいリフレッシュトークンを発行し古いものを無効化します。使用済みトークンの再利用（Reuse）は攻撃者または正規ユーザーのどちらかが盗まれたトークンを使った兆候であるため、トークンファミリー全体を即時失効させます。",
      keyTakeaway: "使用済みRefresh Tokenの再利用＝侵害のサイン。ファミリー全体を即時失効させる。",
      references: [{ title: "RFC 9700 Section 4.14 - Refresh Token Protection" }],
    },

    // ===== 3. OIDC拡張 =====
    {
      id: "oa-oidc-1",
      categoryId: "oidc",
      type: "fill_in_blank",
      difficulty: "basic",
      title: "OIDCを有効にする必須スコープ",
      prompt:
        "OpenID Connect（OIDC）はOAuth 2.0の上に構築された「認証」レイヤーである。クライアントが認可リクエストの scope パラメータに {{1}} を含めることで、Tokenレスポンスに {{2}} が追加で返却される。",
      blanks: [
        {
          id: "1",
          answer: "openid",
          aliases: ["OpenID"],
          choices: ["openid", "profile", "email", "auth"],
        },
        {
          id: "2",
          answer: "id_token",
          aliases: ["ID Token", "IDトークン"],
          choices: ["id_token", "refresh_token", "session_token", "user_info"],
        },
      ],
      explanation:
        "OAuth 2.0単体では「誰がログインしたか」の標準仕様がありません。scope に `openid` を含めることでOIDCフローとなり、ユーザー識別子（sub）等を含むJWT形式の `id_token` が発行されます。",
      keyTakeaway: "OAuth 2.0 + scope=openid → id_token発行 ＝ OpenID Connect。",
      references: [{ title: "OpenID Connect Core 1.0 Section 3.1.2.1" }],
    },
    {
      id: "oa-oidc-2",
      categoryId: "oidc",
      type: "multiple_choice",
      difficulty: "intermediate",
      title: "ID Token 検証時の必須チェック項目",
      prompt:
        "クライアント（RP）が受け取った ID Token を検証する際、署名検証に加えて必ず検証すべきクレームをすべて選べ。",
      options: [
        { id: "a", text: "iss（発行者が期待する認可サーバーと完全一致するか）" },
        { id: "b", text: "aud（対象者に自アプリの client_id が含まれているか）" },
        { id: "c", text: "exp（現在時刻が有効期限内であるか）" },
        { id: "d", text: "nonce（認可リクエスト時に送った値と一致するか）" },
      ],
      correctOptionIds: ["a", "b", "c", "d"],
      explanation:
        "これら4つはすべて必須級です。特に `aud` の検証を怠ると、同じIdPを使う別アプリ向けに発行されたID Tokenを流用される（Confused Deputy）脆弱性につながります。",
      keyTakeaway: "ID Token検証の鉄則：署名 + iss + aud + exp + nonce を漏れなくチェック。",
      references: [{ title: "OpenID Connect Core 1.0 Section 3.1.3.7" }],
    },
    {
      id: "oa-oidc-3",
      categoryId: "oidc",
      type: "single_choice",
      difficulty: "intermediate",
      title: "OIDCにおける nonce パラメータの目的",
      prompt:
        "OIDCの認可リクエストに含める `nonce` パラメータの主な役割として、最も正確なものはどれか？",
      options: [
        { id: "a", text: "アクセストークンの暗号化キーとして使用する" },
        {
          id: "b",
          text: "認可リクエストのクライアントセッションと発行された ID Token を紐づけ、リプレイ攻撃を防ぐ",
        },
        { id: "c", text: "ユーザーのパスワードハッシュのソルトとして使用する" },
        { id: "d", text: "リフレッシュトークンの有効期限を延長する" },
      ],
      correctOptionIds: ["b"],
      explanation:
        "クライアントが生成したランダムな `nonce` を認可リクエストに含めると、IdPはその値をそのまま ID Token のペイロードに埋め込んで返します。クライアント側で一致検証することで、別のセッションで取得されたID Tokenの再利用（リプレイ攻撃）を防ぎます。",
      keyTakeaway: "stateは認可リクエスト/レスポンス間のCSRF対策、nonceはID Tokenのリプレイ対策。",
    },
    {
      id: "oa-oidc-4",
      categoryId: "oidc",
      type: "single_choice",
      difficulty: "intermediate",
      title: "ID Token と UserInfo Endpoint の使い分け",
      prompt:
        "OIDCにおいて、ID Token のペイロードではなく UserInfo Endpoint（GET /userinfo）からユーザー属性を取得するメリットとして、最も適切なものはどれか？",
      options: [
        { id: "a", text: "アクセストークンなしで誰でもユーザー情報を取得できる" },
        {
          id: "b",
          text: "ID Tokenのサイズ肥大化を防ぎつつ、最新のユーザー属性や多量のクレームを必要に応じて取得できる",
        },
        { id: "c", text: "UserInfo Endpoint を使えば ID Token の署名検証が不要になる" },
        { id: "d", text: "HTTPSを使わずに平文で通信できる" },
      ],
      correctOptionIds: ["b"],
      explanation:
        "ID Tokenは認証時のスナップショットであり、クレームを詰め込みすぎるとHTTPヘッダーやCookieのサイズ上限に引っかかります。最新情報や詳細な属性が必要な場合は Access Token を使って UserInfo Endpoint から取得します。",
      keyTakeaway: "ID Tokenは最小限の認証情報に保ち、詳細・最新属性は UserInfo Endpoint を活用する。",
    },

    // ===== 4. 脅威と対策 =====
    {
      id: "oa-sec-1",
      categoryId: "security",
      type: "fill_in_blank",
      difficulty: "intermediate",
      title: "PKCE（Proof Key for Code Exchange）の仕組み",
      prompt:
        "PKCEでは、クライアントがランダムな秘密値 {{1}} を生成し、SHA-256ハッシュ化した {{2}}（method={{3}}）を認可リクエストに含める。トークン交換時に元の秘密値を送ることで、認可コード横取り攻撃を防ぐ。",
      mermaidDiagram: `sequenceDiagram
  participant C as Client
  participant AS as Auth Server
  Note over C: Generate random ???
  Note over C: Hash -> ??? (method=???)
  C->>AS: GET /authorize (code_challenge, code_challenge_method)
  AS-->>C: Authorization Code
  C->>AS: POST /token (code, code_verifier)
  Note over AS: SHA256(code_verifier) == code_challenge ?
  AS-->>C: Access Token`,
      blanks: [
        {
          id: "1",
          answer: "code_verifier",
          aliases: ["Code Verifier"],
          choices: ["code_verifier", "code_challenge", "client_secret", "state"],
        },
        {
          id: "2",
          answer: "code_challenge",
          aliases: ["Code Challenge"],
          choices: ["code_challenge", "code_verifier", "nonce", "code"],
        },
        {
          id: "3",
          answer: "S256",
          aliases: ["SHA-256"],
          choices: ["S256", "plain", "RS256", "HS256"],
        },
      ],
      explanation:
        "攻撃者が通信経路やカスタムURLスキーム経由で認可コードを横取りしても、元の `code_verifier` を知らないためトークン交換に失敗します。OAuth 2.1ではパブリッククライアントだけでなくコンフィデンシャルクライアントにもPKCEが必須とされています。",
      keyTakeaway: "PKCEは「認可コード横取り対策」。今はSPA・ネイティブ・Webアプリすべてで S256 を使うのが標準。",
      references: [{ title: "RFC 7636 - PKCE" }],
    },
    {
      id: "oa-sec-2",
      categoryId: "security",
      type: "single_choice",
      difficulty: "basic",
      title: "state パラメータが防ぐ攻撃",
      prompt:
        "認可リクエストに推測困難なランダム値 `state` を含め、コールバック時にセッション内の値と照合する仕組みは、主にどの攻撃を防ぐためのものか？",
      options: [
        { id: "a", text: "SQLインジェクション" },
        { id: "b", text: "CSRF（攻撃者のアカウントを被害者のブラウザに紐づけるLogin CSRF等）" },
        { id: "c", text: "DDoS攻撃" },
        { id: "d", text: "DNSキャッシュポイズニング" },
      ],
      correctOptionIds: ["b"],
      explanation:
        "stateの検証がないと、攻撃者が自分の認可コードを含むコールバックURLを被害者に踏ませることで、被害者を攻撃者のアカウントにログインさせてしまう（Login CSRF）等の攻撃が成立します。",
      keyTakeaway: "stateは「自分が開始した認可フローの戻りか」を保証するCSRF対策。",
      references: [{ title: "RFC 6749 Section 10.12 - Cross-Site Request Forgery" }],
    },
    {
      id: "oa-sec-3",
      categoryId: "security",
      type: "single_choice",
      difficulty: "intermediate",
      title: "redirect_uri の検証ルール",
      prompt:
        "認可サーバー側でクライアントの `redirect_uri` を検証する際、セキュリティベストプラクティスとして推奨される方式はどれか？",
      options: [
        { id: "a", text: "ワイルドカード（例: https://*.example.com/*）による柔軟なマッチング" },
        { id: "b", text: "ドメイン名のみ一致すればパスやクエリは自由とする" },
        { id: "c", text: "事前登録されたURIとの完全一致（Exact String Matching）で検証する" },
        { id: "d", text: "HTTPSであれば任意のURIを許可する" },
      ],
      correctOptionIds: ["c"],
      explanation:
        "部分一致やワイルドカードを許すと、サイト内の別ページにあるOpen Redirectorやパストラバーサルと組み合わせて、認可コードを攻撃者のサーバーへ転送させる攻撃が成立してしまいます。",
      keyTakeaway: "redirect_uri は必ず事前登録値との完全一致（Exact Match）で検証する。",
      references: [{ title: "RFC 9700 Section 2.1 - Protecting Redirect-Based Flows" }],
    },
    {
      id: "oa-sec-4",
      categoryId: "security",
      type: "multiple_choice",
      difficulty: "advanced",
      title: "ブラウザ（SPA）でのトークン保存リスク",
      prompt:
        "SPAでアクセストークンやリフレッシュトークンを `localStorage` に保存する設計がセキュリティ上懸念される理由として、適切なものをすべて選べ。",
      options: [
        {
          id: "a",
          text: "XSS脆弱性が1箇所でもあると、JavaScriptからトークンを容易に窃取される",
        },
        {
          id: "b",
          text: "サードパーティのスクリプトや侵害されたnpmパッケージからも同一オリジン内なら読み取れる",
        },
        {
          id: "c",
          text: "localStorageは暗号化されずHTTPリクエストのたびに自動でCookie送信される",
        },
        {
          id: "d",
          text: "タブを閉じても永続化されるため、長期的な漏洩ウィンドウが広がる",
        },
      ],
      correctOptionIds: ["a", "b", "d"],
      explanation:
        "localStorageはJavaScriptから自由にアクセスできるためXSSに極めて弱いです（なお、自動送信されるのはCookieでありlocalStorageではありません）。高いセキュリティが求められるSPAでは、HttpOnly Cookieを用いたBFFパターンが推奨されます。",
      keyTakeaway: "localStorageはXSSで即抜かれる。機密性の高いアプリはBFF + HttpOnly Cookieを検討する。",
    },

    // ===== 5. 設計トレードオフ =====
    {
      id: "oa-arch-1",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "advanced",
      title: "SPAにおける BFF（Backend for Frontend）パターンの狙い",
      prompt:
        "モダンなWebアプリ（SPA）の認証・認可アーキテクチャにおいて、OAuthクライアントの役割をブラウザではなく BFF（Backend for Frontend）サーバーに持たせる最大のメリットはどれか？",
      mermaidDiagram: `sequenceDiagram
  participant SPA as Browser (SPA)
  participant BFF as BFF Server
  participant AS as Auth Server
  participant API as Resource API
  SPA->>BFF: Request (HttpOnly Session Cookie)
  BFF->>AS: Token Exchange / Refresh (Client Secret + PKCE)
  BFF->>API: API Call (Bearer Access Token)
  API-->>BFF: Data
  BFF-->>SPA: Response`,
      options: [
        { id: "a", text: "SPAのJavaScriptバンドルサイズが半分以下になる" },
        {
          id: "b",
          text: "ブラウザにトークンを一切渡さず（HttpOnly Cookieのみ）、コンフィデンシャルクライアントとして安全にトークン管理できる",
        },
        { id: "c", text: "認可サーバー（IdP）を用意する必要がなくなる" },
        { id: "d", text: "CSRF対策を一切考慮しなくてよくなる" },
      ],
      correctOptionIds: ["b"],
      explanation:
        "BFFパターンでは、トークンの取得・保管・リフレッシュをすべてサーバー側（BFF）で行い、ブラウザとは HttpOnly / Secure / SameSite なセッションCookieでやり取りします。これによりXSSによるトークン窃取リスクを大幅に低減できます（なおCookieを使うためCSRF対策は依然必要です）。",
      keyTakeaway: "BFFパターン＝「トークンをブラウザに出さない」ための最も堅牢なSPA認証アーキテクチャ。",
      references: [{ title: "IETF Draft - OAuth 2.0 for Browser-Based Applications" }],
    },
    {
      id: "oa-arch-2",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "advanced",
      title: "JWT自己完結検証 vs Token Introspection のトレードオフ",
      prompt:
        "マイクロサービス環境でリソースサーバーがアクセストークンを検証する際、「JWTの署名検証（ステートレス）」と「Token Introspectionエンドポイントへの問い合わせ（ステートフル）」のトレードオフとして正しい説明はどれか？",
      options: [
        {
          id: "a",
          text: "JWT検証は低レイテンシでスケールしやすいが、有効期限前の即時失効（ログアウトやBAN反映）が難しい",
        },
        {
          id: "b",
          text: "Token Introspectionは認可サーバーへの通信が不要なためレイテンシが最も低い",
        },
        {
          id: "c",
          text: "JWT検証を使えば、認可サーバーがダウンしていても新規トークンを発行できる",
        },
        {
          id: "d",
          text: "Token Introspectionはアクセストークンの中身をクライアントに公開したいときに使う",
        },
      ],
      correctOptionIds: ["a"],
      explanation:
        "JWTのローカル検証は認可サーバーへの毎回の通信が不要で高スループットですが、発行後の即時失効が構造上困難です。実務では「JWTの有効期限を短く（5〜15分）する」「重要操作だけIntrospectionやブラックリスト（Redis）を併用する」といったハイブリッド設計がよく採られます。",
      keyTakeaway: "JWT＝高パフォーマンスだが即時失効に弱い。短命JWT＋必要箇所での失効チェックでバランスを取る。",
      references: [{ title: "RFC 7662 - OAuth 2.0 Token Introspection" }],
    },
  ],
};

export const BUILTIN_COURSES: Course[] = [OAUTH_OIDC_COURSE];
