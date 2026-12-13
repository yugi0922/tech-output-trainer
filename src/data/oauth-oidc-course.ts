import type { Course } from "@/types/course";
import { OAUTH_OIDC_ADVANCED_QUESTIONS } from "./oauth-oidc-advanced";

export const OAUTH_OIDC_COURSE: Course = {
  id: "oauth-oidc-master",
  title: "OAuth 2.0 / OIDC アーキテクチャ定着ドリル",
  description:
    "「なぜこの仕組みが必要なのか？」の設計思想を軸に、認可フロー・トークン仕様・OIDC認証・主要脆弱性・実務トレードオフを全60問（7形式）で体系的に定着させます。",
  version: "3.0.0",
  tags: ["OAuth 2.0", "OIDC", "セキュリティ", "認証・認可", "アーキテクチャ"],
  isBuiltin: true,
  categories: [
    {
      id: "core_flows",
      name: "認可フロー基礎",
      description: "なぜOAuthが必要か、ロール分離・各種グラントの使い分け",
    },
    {
      id: "tokens",
      name: "トークン・JWT",
      description: "トークン分離の理由、JWT構造、JWKS鍵ローテーション、寿命設計",
    },
    {
      id: "oidc",
      name: "OIDC拡張",
      description: "認可と認証の違い、ID Token検証、nonce、Discovery",
    },
    {
      id: "security",
      name: "脅威と対策",
      description: "PKCE、state(CSRF対策)、redirect_uri、DPoPなどの防御思想",
    },
    {
      id: "architecture",
      name: "設計トレードオフ",
      description: "BFF、ステートレス検証、マルチテナント、ログアウト設計",
    },
  ],
  questions: [
    // ===== 1. 認可フロー基礎（6問） =====
    {
      id: "oa-flow-1",
      categoryId: "core_flows",
      type: "fill_in_blank",
      difficulty: "basic",
      title: "OAuth 2.0 の4つのロール",
      prompt:
        "OAuth 2.0では、保護対象リソースの所有者であるユーザーを {{1}}、リソースへアクセスしたいアプリを {{2}}、トークンを発行するサーバーを {{3}}、APIを提供するサーバーを {{4}} と呼ぶ。",
      hint: "「誰のデータを」「誰が使い」「誰が鍵を発行し」「誰がデータを守っているか」の4者に分けて考えてみよう。",
      searchKeywords: ["OAuth 2.0 4つのロール", "RFC 6749 Roles"],
      blanks: [
        {
          id: "1",
          answer: "Resource Owner",
          aliases: ["リソースオーナー"],
          choices: ["Resource Owner", "User Agent", "End User", "Subject"],
        },
        {
          id: "2",
          answer: "Client",
          aliases: ["クライアント"],
          choices: ["Client", "Resource Server", "User Agent", "Relying Party"],
        },
        {
          id: "3",
          answer: "Authorization Server",
          aliases: ["認可サーバー"],
          choices: [
            "Authorization Server",
            "Resource Server",
            "Identity Provider",
            "Token Gateway",
          ],
        },
        {
          id: "4",
          answer: "Resource Server",
          aliases: ["リソースサーバー"],
          choices: [
            "Resource Server",
            "Authorization Server",
            "Origin Server",
            "Client",
          ],
        },
      ],
      whyItMatters:
        "認証・認可の責務（Authorization Server）と業務APIの責務（Resource Server）を分離することで、複数サービス間で共通の認可基盤を安全にスケールさせられる。",
      explanation:
        "OAuth 2.0（RFC 6749）の4ロールは Resource Owner・Client・Authorization Server・Resource Server です。なお Relying Party や Identity Provider は OIDC 側の用語であり、OAuth 2.0 単体のロール名とは区別されます。",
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
      hint: "ブラウザ経由（フロントチャネル）には引換券だけを通し、サーバー間通信（バックチャネル）で本物のトークンを受け取る2段階構造を思い出そう。",
      searchKeywords: [
        "Authorization Code Flow なぜ2段階",
        "フロントチャネル バックチャネル OAuth",
      ],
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
          choices: [
            "Authorization Code",
            "Access Token",
            "ID Token",
            "Refresh Token",
          ],
        },
        {
          id: "3",
          answer: "Token",
          aliases: ["トークン", "token", "/token"],
          choices: ["Token", "Authorization", "Introspection", "JWKS"],
        },
      ],
      whyItMatters:
        "ブラウザのURLや履歴に強力なアクセストークンを直接流すと漏洩リスクが高いため、一度きりの「引換券（認可コード）」だけを通し、本物のトークンは安全なバックチャネルで受け取る設計になっている。",
      explanation:
        "フロントチャネルの Authorization エンドポイントで認可コードを受け取り、バックチャネルの Token エンドポイントでクライアント認証（またはPKCE検証）を経てアクセストークンと交換します。",
      keyTakeaway: "フロントチャネル＝引換券（認可コード）、バックチャネル＝本物のトークン交換。",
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
      hint: "エンドユーザーがブラウザで「許可する」ボタンを押せない状況では、誰の資格情報（Credentials）で認可サーバーに名乗るべきかを考えよう。",
      searchKeywords: [
        "OAuth Client Credentials Grant ユースケース",
        "M2M 認証認可 OAuth",
      ],
      options: [
        {
          id: "a",
          text: "Authorization Code Grant（PKCE併用）でサービスアカウントに代理ログインさせる",
        },
        {
          id: "b",
          text: "Client Credentials Grant でクライアント自身の資格情報によりトークンを取得する",
        },
        {
          id: "c",
          text: "Resource Owner Password Credentials Grant で管理者のID/パスワードを送る",
        },
        {
          id: "d",
          text: "Refresh Token Grant のみを使い、事前発行したリフレッシュトークンを永久更新する",
        },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "人間が操作しないバックエンド間通信（マイクロサービスやバッチ）では、特定ユーザーに紐づかない「クライアント自身を主体とする認可フロー」を使うことで権限管理と監査がクリーンになる。",
      explanation:
        "システム間通信（M2M）では Client Credentials Grant が標準です。ROPC（c）はOAuth 2.1で廃止されており、Refresh Tokenの使い回し（d）は長期秘密の漏洩リスクやローテーション管理が煩雑になります。",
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
      hint: "Implicit Grantは「認可コード交換を省略して、URLの #access_token=... にトークンを直接載せて返す」仕組み。URLに載ったトークンがどんな経路で漏れ得るか・受け取ったトークンが正規のものか検証できるか考えてみよう。",
      searchKeywords: [
        "OAuth 2.1 Implicit Grant 廃止 理由",
        "RFC 9700 Implicit Grant 脅威",
        "Token Injection OAuth とは",
      ],
      options: [
        {
          id: "a",
          text: "アクセストークンがURLフラグメント経由でブラウザ履歴・拡張機能・Referer等から漏洩しやすい",
        },
        {
          id: "b",
          text: "フロントチャネルで直接トークンを受け取るため、攻撃者が別トークンを注入する攻撃（Token Injection）を防ぎにくい",
        },
        {
          id: "c",
          text: "クライアント認証やPKCEを挟めない構造のため、リフレッシュトークンを安全に発行できない",
        },
        {
          id: "d",
          text: "CORS仕様の厳格化により、SPAからAuthorizationエンドポイントへのリダイレクト自体が禁止された",
        },
      ],
      correctOptionIds: ["a", "b", "c"],
      whyItMatters:
        "かつてはブラウザからTokenエンドポイントへ直接fetchできない制約（CORS未普及）から仕方なく使われていたが、現在は Authorization Code + PKCE が全ブラウザで動くため、リスクの高いImplicitを使う理由がなくなった。",
      explanation:
        "a・b・c がいずれも廃止の核心理由です。なお d は逆で、むしろCORSが広く普及したことでSPAからTokenエンドポイントへ直接POSTできるようになり、Authorization Code + PKCE へ移行できたのが背景です。",
      keyTakeaway: "SPAでもImplicitは絶対に使わない。Authorization Code + PKCE（またはBFF）を使う。",
      references: [{ title: "RFC 9700 - OAuth 2.0 Security Best Current Practice" }],
    },
    {
      id: "oa-flow-5",
      categoryId: "core_flows",
      type: "single_choice",
      difficulty: "basic",
      title: "なぜパスワードを直接渡さず OAuth を使うのか？",
      prompt:
        "サードパーティの連携アプリに自分のクラウドストレージの読み取りだけを許可したい。パスワードを直接連携アプリに預ける方式（パスワードアンチパターン）と比べて、OAuth 2.0 が解決している本質的な課題はどれか？",
      hint: "「パスワードを渡す＝アカウントの全権限＋無期限アクセスを渡す」ことになる点と、連携解除やパスワード変更時の影響を比べてみよう。",
      searchKeywords: [
        "OAuth 誕生の背景 パスワードアンチパターン",
        "OAuth 権限委譲 とは",
      ],
      options: [
        {
          id: "a",
          text: "通信経路の暗号化をTLSの代わりにOAuthプロトコル側で肩代わりし、盗聴を防ぐこと",
        },
        {
          id: "b",
          text: "連携アプリ側でユーザー登録画面を実装する工数を省き、すべての認証を無料化すること",
        },
        {
          id: "c",
          text: "パスワードを共有せずに最小限の権限（Scope）だけを委譲し、アプリ単位でいつでも失効可能にすること",
        },
        {
          id: "d",
          text: "サードパーティアプリがユーザーの代わりにパスワードを定期変更できるようにすること",
        },
      ],
      correctOptionIds: ["c"],
      whyItMatters:
        "OAuth 2.0の本質は「マスターキー（パスワード）を渡さず、範囲限定・いつでも失効できるカードキー（トークン）を委譲（Delegation）する」ことにある。",
      explanation:
        "OAuth 2.0はTLS（HTTPS）を前提としており暗号化の代替ではありません（aは誤り）。また本来の主目的は「権限委譲（Authorization）」であり、パスワード共有による全権限露出・個別失効不能の問題を解決します。",
      keyTakeaway: "OAuthの本質＝マスターキーではなく、範囲限定のカードキー（トークン）を渡す仕組み。",
      references: [{ title: "RFC 6749 Section 1 - Introduction" }],
    },
    {
      id: "oa-flow-6",
      categoryId: "core_flows",
      type: "single_choice",
      difficulty: "intermediate",
      title: "スマートTVやCLIで使われる Device Authorization Grant",
      prompt:
        "スマートTVやブラウザを持たないCLIツールで「画面に表示された短いコードをスマホで入力して認証する」Device Authorization Grant（RFC 8628）が採用される設計上の理由として最も適切なものはどれか？",
      hint: "TVやCLI上で直接ユーザーにID/パスワードを入力させる場合と、スマホのブラウザへ認証を逃がす場合で、MFA・パスキー・フィッシング耐性・UXがどう変わるか考えよう。",
      searchKeywords: [
        "OAuth Device Authorization Grant RFC 8628",
        "スマートTV ログイン OAuth 仕組み",
      ],
      options: [
        {
          id: "a",
          text: "デバイス側がクライアントシークレットを保持できないため、コード入力でシークレットの代わりにするため",
        },
        {
          id: "b",
          text: "入力制約・ブラウザ非搭載の機器から認証操作をスマホ等の別端末へ分離し、MFAやパスキー等の安全な認証をそのまま使うため",
        },
        {
          id: "c",
          text: "ポーリング方式を使うことで、認可サーバーへのHTTPS通信を行わずにアクセストークンを受け取るため",
        },
        {
          id: "d",
          text: "同一Wi-Fi内のスマホとTVをBluetoothで直接ペアリングし、IdPを介さずにトークンを共有するため",
        },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "入力制約のあるIoT/TV/CLI機器に自前のログイン画面を作らせるとUXが悪くMFA/パスキーにも対応できないため、認証を「すでに信頼できる別デバイスのブラウザ」に委任する設計になっている。",
      explanation:
        "Device Authorization Grantは入力やブラウザに制約のある機器向けのフローです。なお、このフロー自体はクライアント認証の代替（a）ではなく、HTTPS通信もIdPも必須です（c, dは誤り）。",
      keyTakeaway: "ブラウザがない機器は「別デバイスのブラウザ」に認証を委任する（RFC 8628）。",
      references: [{ title: "RFC 8628 - OAuth 2.0 Device Authorization Grant" }],
    },

    // ===== 2. トークン・JWT（6問） =====
    {
      id: "oa-tok-1",
      categoryId: "tokens",
      type: "fill_in_blank",
      difficulty: "basic",
      title: "3種類のトークンの役割分担",
      prompt:
        "APIへのアクセス権限を表すのが {{1}}、有効期限切れ後に再ログインなしで新しいトークンを得るのが {{2}}、ユーザーの認証結果（誰がログインしたか）をクライアントへ伝えるのが {{3}} である。",
      hint: "「APIに見せる鍵」「鍵を更新する引換券」「クライアント向けの身分証明書」の3つに当てはめて考えてみよう。",
      searchKeywords: [
        "Access Token ID Token Refresh Token 違い",
        "ID Token APIに送ってはいけない理由",
      ],
      blanks: [
        {
          id: "1",
          answer: "Access Token",
          aliases: ["アクセストークン"],
          choices: ["Access Token", "ID Token", "Refresh Token", "Session Token"],
        },
        {
          id: "2",
          answer: "Refresh Token",
          aliases: ["リフレッシュトークン"],
          choices: [
            "Refresh Token",
            "Access Token",
            "ID Token",
            "Authorization Code",
          ],
        },
        {
          id: "3",
          answer: "ID Token",
          aliases: ["IDトークン"],
          choices: ["ID Token", "Access Token", "Refresh Token", "CSRF Token"],
        },
      ],
      whyItMatters:
        "対象者（Audience）と目的が異なるトークンを明確に分けることで、「クライアント向けの身分証（ID Token）をAPIの認可に誤用する」といった設計破綻を防ぐ。",
      explanation:
        "API呼び出しには必ず Access Token を使い、ID Tokenはクライアント側で認証結果を確認する目的のみに使います。Refresh Tokenは認可サーバーに対してのみ送信します。",
      keyTakeaway: "ID Tokenはクライアント向け（認証）、Access TokenはAPI向け（認可）。絶対に混同しない。",
    },
    {
      id: "oa-tok-2",
      categoryId: "tokens",
      type: "single_choice",
      difficulty: "basic",
      title: "JWT（JWS）のセキュリティ特性",
      prompt:
        "標準的な署名付きJWT（JWS: Header.Payload.Signature）のセキュリティ特性に関する説明として、正しいものはどれか？",
      hint: "「第三者に中身を読まれないこと（秘匿性＝暗号化）」と「中身を書き換えられていないと検証できること（完全性＝署名）」は別物だ。",
      searchKeywords: ["JWT 署名 暗号化 違い", "JWS JWE 違い RFC 7519"],
      options: [
        {
          id: "a",
          text: "RS256などの公開鍵暗号で署名した場合、秘密鍵を持つ認可サーバー以外はペイロードを復号できない",
        },
        {
          id: "b",
          text: "ペイロードはBase64URLエンコードされているだけで誰でも読めるが、署名検証により改ざんを検知できる",
        },
        {
          id: "c",
          text: "HS256（共通鍵）を使えばペイロードも同時に暗号化されるため、機密情報を入れても安全である",
        },
        {
          id: "d",
          text: "JWTのヘッダーにある alg クレームをそのまま信頼して検証ライブラリに渡すのが仕様上の推奨である",
        },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "「RS256は公開鍵暗号だから中身も暗号化されている」と誤解して機密情報をペイロードに入れたり、algヘッダーを無条件に信じて `alg: none` やアルゴリズム混乱攻撃を受ける事故が実務で頻発する。",
      explanation:
        "JWS（RS256もHS256も）は署名による「改ざん検知（完全性）」のみで暗号化はありません（a, cは誤り）。また検証側は期待するアルゴリズムを明示固定すべきで、ヘッダーのalgを盲信してはいけません（dは誤り）。",
      keyTakeaway: "JWT(JWS)は「読めるが改ざんできない」。暗号化が必要ならJWE、検証時はalgを固定する。",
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
      hint: "認可サーバーの署名鍵を定期的に入れ替える（ローテーション）とき、どの公開鍵で検証すればよいか識別するヘッダー名と、公開鍵一覧を配布する標準エンドポイント名を思い出そう。",
      searchKeywords: ["JWKS kid 鍵ローテーション", "RFC 7517 JWK Set"],
      blanks: [
        {
          id: "1",
          answer: "kid",
          aliases: ["Key ID"],
          choices: ["kid", "jti", "sub", "iss"],
        },
        {
          id: "2",
          answer: "JWKS",
          aliases: ["jwks.json", "JWK Set"],
          choices: ["JWKS", "Introspection", "UserInfo", "Discovery"],
        },
      ],
      whyItMatters:
        "公開鍵をアプリにハードコードすると、鍵の定期更新や緊急ローテーションのたびに全マイクロサービスを再デプロイしなければならず、運用が破綻する。",
      explanation:
        "JWKS（JSON Web Key Set）エンドポイントと `kid`（Key ID）を使うことで、複数世代の公開鍵を同時公開しながら無停止で安全に署名鍵をローテーションできます。",
      keyTakeaway: "公開鍵はハードコードせず、kid + JWKSエンドポイント（＋キャッシュ）で自動追従させる。",
      references: [{ title: "RFC 7517 - JSON Web Key (JWK)" }],
    },
    {
      id: "oa-tok-4",
      categoryId: "tokens",
      type: "single_choice",
      difficulty: "intermediate",
      title: "Refresh Token Rotation と再利用検知",
      prompt:
        "パブリッククライアント（SPA等）で「Refresh Token Rotation」を運用している際、すでに使用済みの古いリフレッシュトークンが再度送信された。認可サーバーが採るべき最も安全な振る舞いはどれか？",
      hint: "本来1回しか使われないはずの古いトークンがもう一度届いたということは、「正規ユーザー」と「盗んだ攻撃者」のどちらか一方がすでに更新済みである可能性が高い。被害を完全に止めるには？",
      searchKeywords: [
        "Refresh Token Rotation 再利用検知 Reuse Detection",
        "RFC 9700 Refresh Token Protection",
      ],
      options: [
        {
          id: "a",
          text: "通信リトライによる重複とみなし、数秒の猶予期間内であれば最新のアクセストークンを再返却する",
        },
        {
          id: "b",
          text: "古いトークンでのリクエストのみを400エラーで拒否し、現在有効な新しいリフレッシュトークンは維持する",
        },
        {
          id: "c",
          text: "トークン盗難の可能性があるとみなし、そのトークンファミリー全体（紐づく全リフレッシュ・アクセストークン）を失効させる",
        },
        {
          id: "d",
          text: "再利用を検知したIPアドレスからのアクセスだけを一定時間ブロックし、トークン自体は有効のままにする",
        },
      ],
      correctOptionIds: ["c"],
      whyItMatters:
        "もし攻撃者が先にリフレッシュを完了していた場合、古いトークンだけ拒否しても（b）攻撃者の手元にある新しいトークンが生き残ってしまう。ファミリー全体を失効させることで初めて侵害を断ち切れる。",
      explanation:
        "Refresh Token Rotationでは使用済みトークンの再利用（Reuse）を侵害のサインとみなし、その系譜（トークンファミリー）に属するトークンをすべて失効させます（c）。正規ユーザーには再ログインが必要になりますが、攻撃者のアクセスを確実に遮断できます。",
      keyTakeaway: "使用済みRefresh Tokenの再利用＝侵害のサイン。ファミリー全体を即時失効させる。",
      references: [{ title: "RFC 9700 Section 4.14 - Refresh Token Protection" }],
    },
    {
      id: "oa-tok-5",
      categoryId: "tokens",
      type: "single_choice",
      difficulty: "basic",
      title: "なぜ Access Token を短命にし、Refresh Token と分けるのか？",
      prompt:
        "アクセストークンの有効期限を短く（例：5〜15分）設定し、長命なリフレッシュトークンと役割を分離する設計の本質的な理由はどれか？",
      hint: "「毎回のAPI通信で露出するトークン」と「たまに認可サーバーにだけ送るトークン」でリスクが異なる点、さらにセキュリティとUXのバランスに注目しよう。",
      searchKeywords: [
        "Access Token 有効期限 短い 理由",
        "なぜ Refresh Token が必要か",
      ],
      options: [
        {
          id: "a",
          text: "API通信で露出頻度の高いAccess Tokenが漏洩しても悪用可能な時間を限定しつつ、ユーザーに頻繁な再ログインを強いらないため",
        },
        {
          id: "b",
          text: "JWTの署名検証コストは有効期限が長いほど増加するため、期限を短くしてAPIサーバーのCPU負荷を下げるため",
        },
        {
          id: "c",
          text: "Refresh Tokenはリソースサーバーでも検証できるため、Access Tokenの有効期限切れ時の予備キーとして使うため",
        },
        {
          id: "d",
          text: "認可サーバーのDB容量を節約するため、15分ごとにユーザーのセッション情報を物理削除するため",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "「漏洩時の影響時間を極小化する（セキュリティ）」と「ログイン状態を維持する（UX）」という相反する要件を、露出頻度と送信先を分けることで両立させるアーキテクチャ上の工夫。",
      explanation:
        "Access TokenはあらゆるAPI呼び出しに添付されるため漏洩リスクが高く、さらにJWTの場合は発行後の即時失効が難しいため短命にします。一方Refresh Tokenは認可サーバーとの通信時のみ厳重に扱い、送信先を限定することで安全性と利便性を両立します（cのようにRefresh TokenをAPIへ送ってはいけません）。",
      keyTakeaway: "短命Access Token（漏洩ダメージ最小化）＋長命Refresh Token（UX維持）の二層構造。",
    },
    {
      id: "oa-tok-6",
      categoryId: "tokens",
      type: "single_choice",
      difficulty: "intermediate",
      title: "Opaque Token（不透明トークン）を選ぶ理由",
      prompt:
        "アクセストークンの形式として、JWTではなくランダム文字列の Opaque Token（参照型トークン）をあえて採用する設計上のメリットとして最も適切なものはどれか？",
      hint: "JWTはデコードすれば内部のクレーム構造が見えてしまい、発行後の即時失効も難しい。Opaque Tokenにしたときの長所と引き換えになるコスト（検証方法）を区別しよう。",
      searchKeywords: [
        "Opaque Token JWT 比較 使い分け",
        "By-Reference Token By-Value Token OAuth",
      ],
      options: [
        {
          id: "a",
          text: "リソースサーバーが認可サーバーへ問い合わせずにオフラインで高速に署名検証できる",
        },
        {
          id: "b",
          text: "トークン自体にユーザーの権限情報や内部構造を含めずに済み、サーバー側のストア削除で即座に失効できる",
        },
        {
          id: "c",
          text: "公開鍵（JWKS）のローテーションを行わなくても、クライアント側でペイロードの改ざん検知ができる",
        },
        {
          id: "d",
          text: "Access TokenとID Tokenを1つの文字列に統合できるため、トークン管理を単純化できる",
        },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "「OAuthのアクセストークン＝必ずJWT」というのはよくある誤解。実務では機密性や即時失効を重視して、外部にはOpaque Tokenを渡し、API Gatewayで内部用JWTへ変換する（Phantom Tokenパターン）設計もよく使われる。",
      explanation:
        "Opaque Tokenはランダムな参照IDに過ぎないため、内部の認可情報を外部に露出せず、認可サーバー側の失効操作を即座に反映できます（b）。オフライン検証できるのはJWTの特徴（aは逆）であり、ID TokenはOIDC仕様上JWTが必須です（dは誤り）。",
      keyTakeaway: "OAuthのAccess TokenはJWT必須ではない。秘匿性・即時失効重視ならOpaque Tokenも有力。",
      references: [{ title: "RFC 7662 - OAuth 2.0 Token Introspection" }],
    },

    // ===== 3. OIDC拡張（6問） =====
    {
      id: "oa-oidc-1",
      categoryId: "oidc",
      type: "fill_in_blank",
      difficulty: "basic",
      title: "OIDCを有効にする必須スコープ",
      prompt:
        "OpenID Connect（OIDC）はOAuth 2.0の上に構築された「認証」レイヤーである。クライアントが認可リクエストの scope パラメータに {{1}} を含めることで、Tokenレスポンスに {{2}} が追加で返却される。",
      hint: "OAuth 2.0のフローをそのまま拡張して「OIDCとして認証結果も返してね」と合図するための予約スコープ名を思い出そう。",
      searchKeywords: ["OIDC scope openid id_token", "OpenID Connect 仕組み"],
      blanks: [
        {
          id: "1",
          answer: "openid",
          aliases: ["OpenID"],
          choices: ["openid", "profile", "email", "offline_access"],
        },
        {
          id: "2",
          answer: "id_token",
          aliases: ["ID Token", "IDトークン"],
          choices: ["id_token", "refresh_token", "access_token", "userinfo_token"],
        },
      ],
      whyItMatters:
        "OAuth 2.0のエコシステムを壊さずに後方互換を保ったまま「認証（Authentication）」を標準化するため、scope=openid をトリガーにする拡張設計が採られた。",
      explanation:
        "scope に `openid` を含めることでOIDCフローとなり、ユーザー識別子（sub）等を含むJWT形式の `id_token` が発行されます（`profile` や `email` は追加属性、`offline_access` はRefresh Token要求用です）。",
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
        "クライアント（RP）が受け取った ID Token を検証する際、署名検証に加えて必ず検証すべきクレーム（仕様上の必須検証項目）をすべて選べ。",
      hint: "「誰が発行したか」「どのアプリ宛てか」「期限切れでないか」「自分のリクエストに対する返事か」を確認するクレームを選ぼう（ユーザー属性そのものは認証の正当性検証ではない点に注意）。",
      searchKeywords: [
        "ID Token 検証 iss aud exp nonce",
        "OpenID Connect ID Token Validation",
      ],
      options: [
        { id: "a", text: "iss（発行者が期待する認可サーバーと完全一致するか）" },
        { id: "b", text: "aud（対象者に自アプリの client_id が含まれているか）" },
        { id: "c", text: "exp（現在時刻が有効期限内であるか）" },
        { id: "d", text: "nonce（認可リクエスト時に送った値と一致するか）" },
        { id: "e", text: "email（ユーザーのメールアドレスが自社ドメインと一致するか）" },
      ],
      correctOptionIds: ["a", "b", "c", "d"],
      whyItMatters:
        "署名だけ検証して `aud` や `iss` を確認しないと、同じIdPを使う別アプリ向けに発行された正規のID Tokenを攻撃者が使い回して不正ログインできる（Confused Deputy問題）。",
      explanation:
        "iss・aud・exp・nonce（認可リクエストに含めた場合）は仕様上必須の検証項目です。一方 email はアプリ固有の業務要件であり、ID Tokenの正当性検証における必須項目ではありません（そもそもemailが含まれない場合もあります）。",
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
        "OIDCの認可リクエストに含める `nonce` パラメータと、OAuth 2.0の `state` パラメータの違い・役割として最も正確なものはどれか？",
      hint: "`state` は認可レスポンス（コールバックURL）に戻ってくる値、`nonce` はIdPが署名した `ID Token` のペイロードに埋め込まれて戻ってくる値だ。それぞれの守備範囲を比べよう。",
      searchKeywords: ["OIDC nonce 役割 state 違い", "OIDC リプレイ攻撃 対策"],
      options: [
        {
          id: "a",
          text: "nonceはID Tokenのペイロードに埋め込まれ、認可リクエストのセッションとID Tokenを紐づけてリプレイ攻撃を防ぐ",
        },
        {
          id: "b",
          text: "nonceはPKCEのcode_verifierの別名であり、バックチャネルのTokenエンドポイントでのみ照合される",
        },
        {
          id: "c",
          text: "nonceを指定するとstateパラメータによるCSRF検証を完全に代替できるため、stateは不要になる",
        },
        {
          id: "d",
          text: "nonceはアクセストークンの署名鍵をリクエストごとに切り替えるためのソルトとして使われる",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "`state`・`nonce`・`PKCE` はどれもランダム値を使うため混同しやすいが、「何の攻撃をどのレイヤーで防ぐか」を区別できないと実装漏れや過剰な省略につながる。",
      explanation:
        "nonceはID Token内に署名付きで埋め込まれるため、クライアントセッションとID Tokenの対応を保証しリプレイ攻撃を防ぎます（a）。PKCE（認可コード横取り対策）やstate（認可フロー全体のCSRF対策）とは目的・検証タイミングが異なります。",
      keyTakeaway: "state＝認可フローのCSRF対策、PKCE＝認可コード横取り対策、nonce＝ID Tokenのリプレイ対策。",
    },
    {
      id: "oa-oidc-4",
      categoryId: "oidc",
      type: "single_choice",
      difficulty: "intermediate",
      title: "ID Token と UserInfo Endpoint の使い分け",
      prompt:
        "OIDCにおいて、すべてのユーザー属性を ID Token のペイロードに詰め込まず、UserInfo Endpoint（GET /userinfo）から取得する設計を採る主な理由はどれか？",
      hint: "ID Tokenは「ログイン瞬間のスナップショット」でありサイズ制約もある。プロフィール更新の反映やクレーム数の増加を想像してみよう。",
      searchKeywords: [
        "OIDC UserInfo Endpoint ID Token 使い分け",
        "OpenID Connect UserInfo",
      ],
      options: [
        {
          id: "a",
          text: "UserInfo Endpointのレスポンスは暗号化が必須であるため、ID Tokenより安全に属性を受け取れるから",
        },
        {
          id: "b",
          text: "UserInfo Endpointを呼べばID Tokenの署名検証やiss/aud検証を省略して実装を簡素化できるから",
        },
        {
          id: "c",
          text: "ID Tokenのサイズ肥大化を防ぎつつ、認証後に更新された最新のユーザー属性や多数のクレームを必要に応じて取得できるから",
        },
        {
          id: "d",
          text: "ID Tokenには仕様上 sub と exp 以外のクレームを一切含めることが禁止されているから",
        },
      ],
      correctOptionIds: ["c"],
      whyItMatters:
        "ID Tokenに属性を詰め込みすぎるとHTTPヘッダーやCookieのサイズ上限（4KB等）を超えて障害になる。認証の最小情報（ID Token）と、変化し得るプロフィール情報（UserInfo）を分離するのが定石。",
      explanation:
        "ID Tokenは認証時のスナップショットであり肥大化を避けるべきです。最新情報や詳細な属性が必要な場合は Access Token を使って UserInfo Endpoint からオンデマンドで取得します（c）。なおID Token検証は省略できません（bは誤り）。",
      keyTakeaway: "ID Tokenは最小限の認証情報に保ち、詳細・最新属性は UserInfo Endpoint を活用する。",
    },
    {
      id: "oa-oidc-5",
      categoryId: "oidc",
      type: "single_choice",
      difficulty: "advanced",
      title: "なぜ OAuth 2.0 だけで「ログイン（認証）」を作ってはいけないのか？",
      prompt:
        "OIDCを使わず、OAuth 2.0 のアクセストークンで外部APIからプロフィールを取得し「取得できたのでログイン成功とみなす（疑似認証）」実装に潜む最も重大なセキュリティ上の欠陥はどれか？",
      hint: "攻撃者が「別の正当なアプリB」向けに発行された被害者のアクセストークンを入手し、あなたのアプリAに送りつけてきた場合、アプリAはそのトークンが「自分向け」かどうか見分けられるだろうか？",
      searchKeywords: [
        "OAuth 2.0 疑似認証 危険性",
        "OAuth 認証 使ってはいけない 理由",
        "Confused Deputy OAuth",
      ],
      options: [
        {
          id: "a",
          text: "アクセストークンは自アプリ宛ての認証結果であることを保証する標準仕様（aud/nonce等）がなく、別アプリ向けトークンの流用によるなりすましを防ぎにくい",
        },
        {
          id: "b",
          text: "OAuth 2.0のアクセストークンはAPIサーバー向けなので、ユーザーID（sub）に相当する情報を一切取得できない",
        },
        {
          id: "c",
          text: "OAuth 2.0ではAuthorization Code FlowにPKCEを併用できないため、ログイン時に必ず認可コードが盗まれる",
        },
        {
          id: "d",
          text: "アクセストークンは有効期限が短いため、APIからプロフィールを取得した直後にセッションが必ず切れてしまう",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "「認可（あるAPIを叩く権限があること）」と「認証（本人が今このアプリにログインしたこと）」は別物。ここを混同した独自実装で多数のなりすまし脆弱性（Token Substitution / Confused Deputy）が生まれた歴史からOIDCが標準化された。",
      explanation:
        "APIからユーザー情報が取れても、そのアクセストークンが「いつ」「どのアプリ向けに」「本人の明示的認証を経て」発行されたかは保証されません（a）。認証には必ずOIDCのID Token（iss/aud/nonce/auth_time検証）を使います。",
      keyTakeaway: "「APIが叩けた＝本人ログイン」ではない。認証には必ずOIDCを使う。",
    },
    {
      id: "oa-oidc-6",
      categoryId: "oidc",
      type: "single_choice",
      difficulty: "basic",
      title: "OIDC Discovery ドキュメントの役割",
      prompt:
        "OIDCプロバイダーが `/.well-known/openid-configuration` で公開している Discovery ドキュメントを利用する実務上の最大のメリットはどれか？",
      hint: "認可エンドポイント・トークンエンドポイント・JWKSのURL・対応アルゴリズムなどを、アプリ側の環境変数やコードに1つずつ手書きする運用と比べてみよう。",
      searchKeywords: [
        "OIDC Discovery .well-known openid-configuration",
        "OpenID Connect Discovery 1.0",
      ],
      options: [
        {
          id: "a",
          text: "クライアントIDとクライアントシークレットを自動発行し、IdPへの事前アプリ登録を不要にできる",
        },
        {
          id: "b",
          text: "IdPとクライアント間の通信を独自の暗号化プロトコルにアップグレードできる",
        },
        {
          id: "c",
          text: "ユーザーごとのロールや権限マトリクスをJSON形式で全サービスへリアルタイム配信できる",
        },
        {
          id: "d",
          text: "Issuer URLを1つ設定するだけで、各種エンドポイントURL・JWKS URI・対応仕様を自動取得でき、IdP移行や設定ミスを防げる",
        },
      ],
      correctOptionIds: ["d"],
      whyItMatters:
        "Auth0、Cognito、Google、Keycloakなど異なるIdPを同じ標準クライアント実装で扱えるようになるため、ベンダーロックインを避け保守性を大幅に高められる。",
      explanation:
        "DiscoveryドキュメントはIdPのメタデータ（authorization_endpoint, token_endpoint, jwks_uri 等）を標準JSONで提供します（d）。なおクライアント登録の自動化は別仕様（Dynamic Client Registration）です（aは誤り）。",
      keyTakeaway: "エンドポイントを手書きせず Discovery URL を基準に自動構成するのが標準設計。",
      references: [{ title: "OpenID Connect Discovery 1.0" }],
    },

    // ===== 4. 脅威と対策（6問） =====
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
      hint: "最初に預けるのが「ハッシュ化された挑戦状（challenge）」、後出しで見せる原本が「検証値（verifier）」。ハッシュ方式の略称も正確に選ぼう。",
      searchKeywords: [
        "PKCE 仕組み なぜ必要 RFC 7636",
        "code_verifier code_challenge S256",
      ],
      blanks: [
        {
          id: "1",
          answer: "code_verifier",
          aliases: ["Code Verifier"],
          choices: ["code_verifier", "code_challenge", "client_secret", "nonce"],
        },
        {
          id: "2",
          answer: "code_challenge",
          aliases: ["Code Challenge"],
          choices: ["code_challenge", "code_verifier", "state", "code_hash"],
        },
        {
          id: "3",
          answer: "S256",
          aliases: ["SHA-256"],
          choices: ["S256", "RS256", "HS256", "plain"],
        },
      ],
      whyItMatters:
        "モバイルアプリやSPAはClient Secretを安全に隠せないため、認可コードさえ盗めば誰でもトークン交換できてしまう問題があった。PKCEはリクエストごとの使い捨て秘密値でこれを解決する。",
      explanation:
        "攻撃者が通信経路やカスタムURLスキーム経由で認可コードを横取りしても、元の `code_verifier` を知らないためトークン交換に失敗します。OAuth 2.1では全クライアントにPKCE（S256）が必須です。",
      keyTakeaway: "PKCE＝「認可リクエストを出した本人とトークン交換する本人が同一」であることの証明。",
      references: [{ title: "RFC 7636 - PKCE" }],
    },
    {
      id: "oa-sec-2",
      categoryId: "security",
      type: "single_choice",
      difficulty: "intermediate",
      title: "state パラメータが防ぐ攻撃",
      prompt:
        "認可リクエストに推測困難なランダム値 `state` を含め、コールバック時にブラウザセッション内の値と照合する仕組みは、主にどの脅威を防ぐためのものか？",
      hint: "もし攻撃者が「自分のアカウントの認可コード付きコールバックURL」を被害者に踏ませたら何が起きるか？ 他のパラメータ（PKCE・nonce・redirect_uri検証）が防ぐ攻撃と混同しないようにしよう。",
      searchKeywords: ["OAuth state CSRF Login CSRF", "RFC 6749 state 役割"],
      options: [
        {
          id: "a",
          text: "攻撃者が通信経路で認可コードを盗聴し、自分の端末からトークン交換を行う攻撃（認可コード横取り）",
        },
        {
          id: "b",
          text: "攻撃者が自分の認可コードを含むコールバックURLを被害者に踏ませ、被害者を攻撃者のアカウントにログインさせる攻撃（Login CSRF）",
        },
        {
          id: "c",
          text: "攻撃者が過去に入手したID Tokenを別のセッションで再利用する攻撃（ID Tokenリプレイ）",
        },
        {
          id: "d",
          text: "攻撃者がOpen Redirectorを悪用して、認可レスポンスの送信先を外部ドメインへ書き換える攻撃",
        },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "Login CSRFを許すと、被害者が気づかぬうちに攻撃者のアカウントでログインさせられ、被害者が入力したクレジットカード情報や履歴が攻撃者のアカウントに紐づいてしまう。",
      explanation:
        "stateは「自分が開始した認可フローの戻りか」を検証するCSRF対策です（b）。なお a はPKCE、c はnonce、d はredirect_uriの完全一致検証がそれぞれ主担当の防御策です。",
      keyTakeaway: "state＝Login CSRF対策、PKCE＝コード横取り対策、nonce＝ID Tokenリプレイ対策。",
      references: [{ title: "RFC 6749 Section 10.12 - Cross-Site Request Forgery" }],
    },
    {
      id: "oa-sec-3",
      categoryId: "security",
      type: "single_choice",
      difficulty: "intermediate",
      title: "redirect_uri の検証ルール",
      prompt:
        "認可サーバー側でクライアントの `redirect_uri` を検証する際、OAuth 2.0 Security Best Current Practice（RFC 9700）で推奨される方式と、その理由の組み合わせとして正しいものはどれか？",
      hint: "同じドメイン（`https://example.com`）の中であっても、パスやクエリの変更を許すと何が起きるか？ 「ドメインさえ合っていれば安全」ではない理由を考えよう。",
      searchKeywords: [
        "OAuth redirect_uri 完全一致 理由",
        "Open Redirector OAuth 認可コード窃取",
      ],
      options: [
        {
          id: "a",
          text: "ドメイン一致（オリジン一致）で検証すれば十分であり、パスやクエリはSPAのルーティング柔軟性のために自由とすべき",
        },
        {
          id: "b",
          text: "ワイルドカード（例: https://*.example.com/callback）を許可し、代わりにPKCEを有効にすればリダイレクト攻撃は完全に防げる",
        },
        {
          id: "c",
          text: "事前登録されたURIとの完全一致（Exact String Matching）で検証する。部分一致を許すと同ドメイン内のOpen Redirector等を経由して認可コードが外部へ漏洩するため",
        },
        {
          id: "d",
          text: "HTTPSスキームかつ有効なTLS証明書を持つURIであれば、動的リダイレクトを許可しても中間者攻撃のリスクはない",
        },
      ],
      correctOptionIds: ["c"],
      whyItMatters:
        "大規模サイトでは同じドメイン配下に古いリダイレクト機能やユーザー投稿ページが存在することが多く、パス部分一致やサブドメインのワイルドカードを許すと、そこを踏み台にして認可コードを外部へ抜かれる。",
      explanation:
        "redirect_uri は事前登録値との完全一致（Exact Match）が必須です（c）。なおPKCEは認可コードの交換を防ぎますが、そもそもコードやRefererを外部へ漏らさない防御（多層防御）としてredirect_uri厳密検証は依然必須です。",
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
        "SPAでアクセストークンやリフレッシュトークンを `localStorage` に保存する設計がセキュリティ上懸念される理由として、正しいものをすべて選べ。",
      hint: "`localStorage` と `Cookie` の仕様上の違い（JSから読めるか・HTTPリクエストに自動付与されるか・ライフサイクル）を正確に切り分けて判断しよう。",
      searchKeywords: [
        "SPA localStorage トークン 危険 XSS",
        "HttpOnly Cookie localStorage 比較 認証",
      ],
      options: [
        {
          id: "a",
          text: "XSS脆弱性が1箇所でもあると、攻撃者のJavaScriptからトークンを直接読み出して外部送信できてしまう",
        },
        {
          id: "b",
          text: "同一オリジン上で動作するサードパーティJS（解析タグや侵害されたnpmパッケージ等）からも読み取り可能である",
        },
        {
          id: "c",
          text: "クロスサイトリクエスト時にもブラウザが自動でヘッダーに添付するため、CSRF攻撃の標的になりやすい",
        },
        {
          id: "d",
          text: "タブやブラウザを閉じても永続化されるため、インメモリ保持に比べてトークン漏洩時の影響ウィンドウが広がる",
        },
      ],
      correctOptionIds: ["a", "b", "d"],
      whyItMatters:
        "現代のフロントエンドは多数のnpmパッケージや外部スクリプトに依存しているため、「XSSは絶対に起きない」という前提は危険。トークンをJSから隔離する設計思想が重要になる。",
      explanation:
        "a・b・d が正しい懸念点です。c は Cookie の特徴であり、localStorage は自動送信されないため（逆にCSRFには強いというトレードオフがあります）。高いセキュリティが求められるSPAでは、HttpOnly Cookie + CSRF対策を組み合わせたBFFパターンが推奨されます。",
      keyTakeaway: "localStorageはCSRFには強いがXSSで即抜かれる。機密性が高いSPAはBFF + HttpOnly Cookieを検討する。",
    },
    {
      id: "oa-sec-5",
      categoryId: "security",
      type: "single_choice",
      difficulty: "intermediate",
      title: "Authorization Code を「1回限り」にする理由と再利用時の対処",
      prompt:
        "OAuth 2.0 仕様では認可コード（Authorization Code）は最大1回しか使用できない。すでに使用済みの認可コードが2回目としてTokenエンドポイントに送られた場合、認可サーバーに推奨される対処はどれか？",
      hint: "攻撃者が先に認可コードを横取りしてトークンを手に入れ、数ミリ秒遅れて正規クライアントが同じコードを送った状況を想像してみよう。2回目を弾くだけで十分だろうか？",
      searchKeywords: [
        "Authorization Code 再利用 失効 RFC 6749",
        "OAuth 認可コード 1回限り 理由",
      ],
      options: [
        {
          id: "a",
          text: "2回目のリクエストをエラーで拒否し、1回目に発行済みのアクセストークンは正規ユーザーのために有効のまま維持する",
        },
        {
          id: "b",
          text: "ネットワークタイムアウトによるクライアントの自動リトライを考慮し、10秒以内であれば同じアクセストークンを再返却する",
        },
        {
          id: "c",
          text: "リクエストを拒否するだけでなく、その認可コードから1回目に発行済みのアクセストークン等も可能な限りすべて失効させる",
        },
        {
          id: "d",
          text: "クライアントシークレットの漏洩とみなして、該当クライアントIDの全ユーザーのセッションを即時停止する",
        },
      ],
      correctOptionIds: ["c"],
      whyItMatters:
        "攻撃者が先に認可コードを使ってしまったケースでは、2回目の正規リクエストを弾くだけ（a）だと攻撃者の手元にあるトークンが有効なまま残ってしまう。発行済みトークンごと潰すことで被害を止められる。",
      explanation:
        "RFC 6749 Section 4.1.2 では、認可コードの再利用を検知したら、その認可コードに基づいて先に発行されたトークンも可能な限り失効（Revoke）すべきと規定しています（c）。全ユーザー停止（d）は影響が大きすぎてDoSの踏み台になります。",
      keyTakeaway: "認可コードの2回目利用＝横取りの疑い。1回目に発行したトークンごと失効させる。",
      references: [{ title: "RFC 6749 Section 4.1.2 - Authorization Response" }],
    },
    {
      id: "oa-sec-6",
      categoryId: "security",
      type: "single_choice",
      difficulty: "advanced",
      title: "DPoP（Sender-Constrained Token）が生まれた背景",
      prompt:
        "従来の Bearer Token（`Authorization: Bearer <token>`）の限界を補うために標準化された DPoP（RFC 9449）の仕組みと目的として、最も正確なものはどれか？",
      hint: "Bearer（持参人払い）は「拾った誰でも使える現金」と同じ。トークン文字列が盗まれても、正規クライアント以外の端末からAPIを叩けないようにするには何と紐づければよいか？",
      searchKeywords: [
        "OAuth DPoP RFC 9449 わかりやすく",
        "Sender-Constrained Token Bearer 弱点",
      ],
      options: [
        {
          id: "a",
          text: "アクセストークンをJWEで毎回暗号化することで、TLS終端後のプロキシやログからトークン文字列を読み取れないようにする",
        },
        {
          id: "b",
          text: "クライアントが生成した鍵ペアの公開鍵をトークンに紐づけ、API呼び出しごとに秘密鍵で署名した証明を添付させることで、トークン単体の盗難・再利用を防ぐ",
        },
        {
          id: "c",
          text: "認可サーバーがクライアントのグローバルIPアドレスをトークンに埋め込み、IPが変わったリクエストをすべて拒否する",
        },
        {
          id: "d",
          text: "クライアント証明書（mTLS）をすべてのスマホ・ブラウザに事前配布し、TLSハンドシェイク層でクライアントを認証する",
        },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "Bearer Tokenは漏洩すると別端末からそのまま悪用できる。mTLS（d）も強力なSender-Constrained方式だがブラウザ/SPAでは導入が難しいため、アプリケーション層で鍵ペア署名を行うDPoPが標準化された。",
      explanation:
        "DPoP（Demonstrating Proof of Possession）は、クライアントの公開鍵をトークンに紐づけ、リクエストごとに秘密鍵で署名したDPoP Proofヘッダーを検証します（b）。なお d は mTLS（RFC 8705）の説明であり、DPoPとはレイヤーが異なります。",
      keyTakeaway: "Bearer＝誰でも使える現金、DPoP＝正規クライアントの秘密鍵と紐づいたトークン（アプリ層）。",
      references: [{ title: "RFC 9449 - OAuth 2.0 Demonstrating Proof of Possession (DPoP)" }],
    },

    // ===== 5. 設計トレードオフ（6問） =====
    {
      id: "oa-arch-1",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "advanced",
      title: "SPAにおける BFF（Backend for Frontend）パターンの狙い",
      prompt:
        "モダンなSPAの認証・認可アーキテクチャにおいて、OAuthクライアントの役割をブラウザではなく BFF（Backend for Frontend）サーバーに持たせる設計の評価として、最も正確なものはどれか？",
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
      hint: "BFFは「トークンをブラウザに出さない」強力な設計だが、魔法の銀の弾丸ではない。何が防げて、何の対策やコストは依然として残るかを正確に判断しよう。",
      searchKeywords: [
        "SPA BFF パターン 認証 メリット デメリット",
        "OAuth 2.0 for Browser-Based Applications BFF",
      ],
      options: [
        {
          id: "a",
          text: "HttpOnly Cookieでセッション管理するため、XSSによるトークン窃取もCSRF攻撃もどちらも完全に不要化できる",
        },
        {
          id: "b",
          text: "トークンをブラウザに一切露出せずサーバー側で安全に管理できるが、Cookieを使うためCSRF対策とBFFサーバーの運用コストは必要になる",
        },
        {
          id: "c",
          text: "BFFはコンフィデンシャルクライアントとしてClient Secretを持てるため、認可コード交換時のPKCEやstate検証は省略できる",
        },
        {
          id: "d",
          text: "BFF経由にすればリソースAPI側でのアクセストークン検証を省き、BFFからの通信を無条件に信頼できる",
        },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "BFFは現在SPA認証のベストプラクティスだが、「Cookieを使う以上CSRF対策は依然必要」「BFFというステートフルな中間層を運用するコストが増える」というトレードオフを理解して選定する必要がある。",
      explanation:
        "BFFの最大の価値はブラウザからトークンを隔離できる点ですが、Cookieを使うためSameSiteやCSRFトークン等の対策とBFFの運用コストは残ります（b）。またOAuth 2.1ではコンフィデンシャルクライアントでもPKCEが推奨され（cは誤り）、ゼロトラストの観点でAPI側のトークン検証も省略すべきではありません（dは誤り）。",
      keyTakeaway: "BFF＝「トークンをブラウザに出さない」堅牢な設計だが、CSRF対策とサーバー運用コストはトレードオフ。",
      references: [{ title: "IETF Draft - OAuth 2.0 for Browser-Based Applications" }],
    },
    {
      id: "oa-arch-2",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "advanced",
      title: "JWT自己完結検証 vs Token Introspection のトレードオフ",
      prompt:
        "マイクロサービス環境でリソースサーバーがアクセストークンを検証する際、「JWTのローカル署名検証（ステートレス）」と「Token Introspection（ステートフル）」のトレードオフとして正しい説明はどれか？",
      hint: "「毎リクエストの通信レイテンシ・認可サーバーの単一障害点」と「アカウントBANやログアウトの即時反映」の天秤で比較しよう。",
      searchKeywords: [
        "JWT ステートレス 即時失効 課題",
        "Token Introspection JWT トレードオフ",
      ],
      options: [
        {
          id: "a",
          text: "JWT検証は認可サーバーへの毎回の問い合わせが不要でスケールしやすいが、有効期限前の即時失効（ログアウト・BAN反映）が構造上難しい",
        },
        {
          id: "b",
          text: "JWT検証は有効期限を短く設定すれば認可サーバーの公開鍵検証だけで即時失効も完全に実現できる",
        },
        {
          id: "c",
          text: "Token IntrospectionはJWTよりもネットワーク通信量が少なく、大規模マイクロサービスで最も低レイテンシに動作する",
        },
        {
          id: "d",
          text: "Token Introspectionを使うと、リソースサーバーが認可サーバーの秘密鍵を共有してローカル検証できるようになる",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "「JWTはスケールするから常にベスト」ではなく、銀行送金や権限剥奪など即時失効が必要な要件ではステートレス検証だけでは不十分。要件に応じた組み合わせ設計が問われる。",
      explanation:
        "JWTローカル検証は高スループットですが発行後の即時失効が困難です（a）。有効期限を短くしても期限内は有効なままなので「完全な即時失効」にはなりません（bは誤り）。実務では短命JWT＋重要操作のみRedis失効リストやIntrospectionを併用します。",
      keyTakeaway: "JWT＝高パフォーマンスだが即時失効に弱い。短命JWT＋必要箇所での失効チェックでバランスを取る。",
      references: [{ title: "RFC 7662 - OAuth 2.0 Token Introspection" }],
    },
    {
      id: "oa-arch-3",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "advanced",
      title: "マイクロサービス間の Audience（aud）と最小権限設計",
      prompt:
        "注文API（Order Service）と決済API（Payment Service）があるマイクロサービス環境で、全サービス共通の汎用アクセストークン（共通の `aud`・広範な `scope`）をそのまま横流しする設計が危険視される理由はどれか？",
      hint: "もし注文APIに脆弱性やログ漏洩が起きたとき、そのトークンを決済APIへそのまま投げられたらどうなるか？ 「侵害の局所化（Blast Radius）」の観点で考えよう。",
      searchKeywords: [
        "マイクロサービス OAuth aud 設計 最小権限",
        "RFC 8693 OAuth Token Exchange",
      ],
      options: [
        {
          id: "a",
          text: "JWTの仕様上、`aud` クレームには配列を指定できず1つのサービス名しか入れられないため",
        },
        {
          id: "b",
          text: "ある1つのサービスが侵害されたりトークンが漏洩した際、無関係な高権限サービス（決済API等）まで横展開されて被害が拡大するため",
        },
        {
          id: "c",
          text: "複数のマイクロサービスで同じトークンを検証すると、JWKSのキャッシュが競合して署名エラーになるため",
        },
        {
          id: "d",
          text: "OAuth 2.0仕様では、1つのアクセストークンを複数のリソースサーバーへ送信すること自体がプロトコル違反になるため",
        },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "ゼロトラスト時代のマイクロサービス設計では、「1箇所破られても被害を局所化する（最小権限の原則）」ために、APIごとに `aud` や `scope` を絞り、必要に応じて Token Exchange（RFC 8693）等で権限をダウンスコープする。",
      explanation:
        "JWTの `aud` は仕様上配列も許容されますが（aは誤り）、万能トークンを横流しすると被害範囲が全サービスに広がります（b）。サービスごとに期待する `aud` と最小限の `scope` を厳格に検証する設計が重要です。",
      keyTakeaway: "万能トークンを作らない。サービスごとの `aud` と最小限の `scope` で被害を局所化する。",
      references: [{ title: "RFC 8693 - OAuth 2.0 Token Exchange" }],
    },
    {
      id: "oa-arch-4",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "intermediate",
      title: "Cookieセッション管理 vs トークンベース認証の選び方",
      prompt:
        "自社Webアプリ（モノリス／Next.jsフルスタック等）だけで完結し、外部サードパーティへのAPI公開もモバイルアプリ連携も当面ないサービスを作る場合、認証状態の維持方法として最も現実的でバランスが良い設計はどれか？",
      hint: "「ログイン（認証）」と「ログイン後の状態維持（セッション管理）」は切り離して考えられる。過剰設計を避け、即時ログアウトや権限変更の反映しやすさも比べよう。",
      searchKeywords: [
        "セッション認証 JWT認証 使い分け",
        "なぜWebアプリにJWTは不要なことが多いのか",
      ],
      options: [
        {
          id: "a",
          text: "将来の拡張に備えて最初から自前でOAuth 2.0認可サーバーを実装し、すべての画面遷移でJWTを検証する",
        },
        {
          id: "b",
          text: "ブラウザのlocalStorageに長命なJWTを保存し、サーバー側にセッションストアを一切持たない完全ステートレス構成にする",
        },
        {
          id: "c",
          text: "ログイン自体はOIDC（外部IdP等）で行っても、アプリ内の状態維持はシンプルな HttpOnly Cookie セッション（DB/Redis管理）にする",
        },
        {
          id: "d",
          text: "ログイン後の状態維持にも毎回OIDCのID TokenをそのままCookieに入れ、サーバー側のセッション管理は持たない",
        },
      ],
      correctOptionIds: ["c"],
      whyItMatters:
        "アーキテクチャ設計で最も重要なのは「過剰設計を避け、要件に最もシンプルで安全な技術を選ぶこと」。外部API連携やマルチクライアントが不要なら、即時ログアウトも権限反映も簡単なセッションCookieが最も堅実。",
      explanation:
        "「認証（OIDCで誰かを特定する）」と「セッション管理（アプリ内のログイン状態を維持する）」は分けて設計できます（c）。ID Tokenをそのまま長期セッションに使う（d）と即時失効や属性更新ができず、localStorageのJWT（b）はXSSリスクが高まります。",
      keyTakeaway: "「OIDCでログイン＋アプリ内はHttpOnlyセッション」は多くのWebアプリで最も堅実な王道構成。",
    },
    {
      id: "oa-arch-5",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "advanced",
      title: "OIDCにおけるログアウト設計の難しさ",
      prompt:
        "OIDC（SSO）を導入した複数アプリ環境で、ユーザーがアプリAの「ログアウト」を押した際、アプリAのローカルセッションだけを破棄する実装に潜む典型的な落とし穴はどれか？",
      hint: "セッションは「アプリA側」だけでなく「IdP側」にも存在する。ログアウト直後に別の人（または本人）がログインボタンを押したときの挙動をトレースしてみよう。",
      searchKeywords: [
        "OIDC ログアウト RP-Initiated Logout",
        "OIDC Back-Channel Logout SSO ログアウト 課題",
      ],
      options: [
        {
          id: "a",
          text: "アプリAのローカルセッションを消しても、IdPのSSOセッションが残っているため、再度ログインを押すとパスワード入力なしで即座に再ログインされてしまう",
        },
        {
          id: "b",
          text: "アプリAのローカルセッションを消すと、OIDC仕様により同一IdPを使う他アプリBのセッションも強制的に切断されてしまう",
        },
        {
          id: "c",
          text: "アプリAが保持していたRefresh Tokenが自動でIdPへ送信され、アカウント自体がロックされてしまう",
        },
        {
          id: "d",
          text: "ID Tokenの有効期限が切れるまで、アプリA側でローカルセッションCookieを削除してもログイン状態が解除できない",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "SSO導入時に最も見落とされがちなのが「ログアウトの範囲設計（アプリだけ落とすか、IdPごと落とすか、他アプリも連動して落とすか）」。特に共有端末がある業務システムでは要件定義での合意が必須。",
      explanation:
        "アプリ側のセッションを消してもIdP側のSSOセッションが残っていれば即再認証されます（a）。IdP側もログアウトさせるには **RP-Initiated Logout** を使い、さらに他アプリへも波及させたい場合は **Back-Channel Logout** 等を設計します。",
      keyTakeaway: "SSOのログアウトは「アプリセッション」と「IdPセッション」の2箇所を意識して設計する。",
      references: [{ title: "OpenID Connect RP-Initiated Logout 1.0" }],
    },
    {
      id: "oa-arch-6",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "advanced",
      title: "マルチテナントSaaSにおける認可とテナント分離の鉄則",
      prompt:
        "複数の企業（テナント）が利用するB2B SaaSで、JWTに `tenant_id` クレームを含めてAPI認可を行う場合、クロステナント情報漏洩（他社データへの誤アクセス）を防ぐ設計として最も適切なものはどれか？",
      hint: "URLパス（`/tenants/{id}/...`）やリクエストボディの `tenant_id` はクライアントが自由に書き換えられる。どこを「信頼の起点」にし、どの層まで検証を徹底すべきか考えよう。",
      searchKeywords: [
        "マルチテナント SaaS JWT tenant_id 認可",
        "Row Level Security マルチテナント 設計",
      ],
      options: [
        {
          id: "a",
          text: "URLパスの tenant_id をUUID（推測困難なランダム値）にすれば、他社からURLを推測されないためトークンとの照合は不要になる",
        },
        {
          id: "b",
          text: "API GatewayでJWTの署名と有効期限だけ検証すれば、バックエンドの各APIはリクエストボディの tenant_id をそのままDB検索に使ってよい",
        },
        {
          id: "c",
          text: "クライアントから送られる tenant_id を信用せず、署名検証済みトークンの tenant_id を信頼の起点としてAPI層とDB層（RLS等）の双方で常に絞り込む",
        },
        {
          id: "d",
          text: "テナントごとに別のJWT署名アルゴリズム（RS256/ES256等）を割り当てれば、DBクエリに tenant_id 条件を付け忘れても漏洩しない",
        },
      ],
      correctOptionIds: ["c"],
      whyItMatters:
        "B2B SaaSで最も致命的なインシデントが「A社のユーザーがURLやボディのIDを書き換えたらB社のデータが見えた（IDOR / 認可漏れ）」。検証済みトークンを起点にDB層（RLS等）まで強制する多層防御が不可欠。",
      explanation:
        "UUID化は推測を難しくするだけで認可の代わりになりません（aは誤り）。また署名検証だけ通ってもリクエストボディの改ざんは防げません（bは誤り）。署名検証済みトークンの `tenant_id` を信頼の起点とし、DB層（PostgreSQL RLS等）まで含めて強制するのが鉄則です（c）。",
      keyTakeaway: "テナント境界はクライアント入力を信じず、検証済みトークン＋DB層（RLS等）で強制する。",
    },
    ...OAUTH_OIDC_ADVANCED_QUESTIONS,
  ],
};

export const BUILTIN_COURSES: Course[] = [OAUTH_OIDC_COURSE];
