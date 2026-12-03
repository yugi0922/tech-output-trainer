import type { Course } from "@/types/course";

export const OAUTH_OIDC_COURSE: Course = {
  id: "oauth-oidc-master",
  title: "OAuth 2.0 / OIDC アーキテクチャ定着ドリル",
  description:
    "「なぜこの仕組みが必要なのか？」の設計思想を軸に、認可フロー・トークン仕様・OIDC認証・セキュリティ対策・実務トレードオフを全30問で体系的に定着させます。",
  version: "2.0.0",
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
      whyItMatters:
        "認証・認可の責務（Authorization Server）と業務APIの責務（Resource Server）を分離することで、複数サービス間で共通の認可基盤を安全にスケールさせられる。",
      explanation:
        "OAuth 2.0の仕様（RFC 6749）は、Resource Owner・Client・Authorization Server・Resource Server の4者の責務分離が土台です。",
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
      hint: "なぜわざわざ1回「引換券（コード）」を挟んでからサーバー同士でトークンに交換するのか？ ブラウザ経由（フロントチャネル）とサーバー間通信（バックチャネル）の安全性の差を意識しよう。",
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
          choices: ["Authorization Code", "Access Token", "Refresh Token", "ID Token"],
        },
        {
          id: "3",
          answer: "Token",
          aliases: ["トークン", "token", "/token"],
          choices: ["Token", "Authorization", "JWKS", "Revocation"],
        },
      ],
      whyItMatters:
        "ブラウザのURLや履歴に強力なアクセストークンを直接流すと漏洩リスクが高いため、一度きりの「引換券（認可コード）」だけを通し、本物のトークンは安全なサーバー間通信で受け取る設計になっている。",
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
        { id: "a", text: "Authorization Code Grant" },
        { id: "b", text: "Client Credentials Grant" },
        { id: "c", text: "Device Authorization Grant" },
        { id: "d", text: "Resource Owner Password Credentials Grant" },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "人間が操作しないバックエンド間通信（マイクロサービスやバッチ）では、ブラウザのリダイレクトフローが使えないため、クライアント自身を主体とする認可フローが必要になる。",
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
      hint: "Implicit Grantは「認可コード交換を省略して、URLの #access_token=... にトークンを直接載せて返す」仕組み。URLに載ったトークンがどんな経路で漏れ得るか・受け取ったトークンが正規のものか検証できるか想像してみよう。",
      searchKeywords: [
        "OAuth 2.1 Implicit Grant 廃止 理由",
        "RFC 9700 Implicit Grant 脅威",
        "Token Injection OAuth とは",
      ],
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
      whyItMatters:
        "かつてはブラウザのCORS制約などから仕方なく使われていたが、現在は Authorization Code + PKCE が全ブラウザで動くため、漏洩リスクの高いImplicitを使う正当な理由がなくなった。",
      explanation:
        "Implicit Grantはフロントチャネルにアクセストークンを直接露出するため、ブラウザ履歴・拡張機能・XSS・リダイレクト経由の漏洩リスクやトークンインジェクションの危険があり、さらにリフレッシュトークンも安全に発行できません（なおURLフラグメントはHTTP仕様上そもそもサーバーには送られません）。",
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
        "サードパーティの連携アプリ（例：カレンダー分析ツール）に自分のGoogleカレンダーを読み取らせたいとき、ID/パスワードを連携アプリに教えてはいけない（＝OAuth 2.0が必要な）根本的な理由として最も適切なものはどれか？",
      hint: "もしパスワードを他社アプリに渡してしまったら、「権限の範囲（読み取りだけ等）」「パスワード変更時の影響」「他社アプリが侵害されたときの被害範囲」はどうなるか想像してみよう。",
      searchKeywords: [
        "OAuth 誕生の背景 パスワードアンチパターン",
        "OAuth 権限委譲 とは",
      ],
      options: [
        {
          id: "a",
          text: "パスワードを渡すと「必要な権限だけ・期間限定で委譲し、いつでも個別に取り消す」ことができず、アカウント全権限を危険にさらすため",
        },
        {
          id: "b",
          text: "パスワードはHTTPの仕様上、サードパーティサーバーに送信できないため",
        },
        {
          id: "c",
          text: "OAuthを使えばユーザーはパスワードを一切設定しなくてよくなるため",
        },
        {
          id: "d",
          text: "OAuthは通信量を半分以下に圧縮するプロトコルだから",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "OAuth 2.0の本質は「パスワードを共有せずに、限定的な権限（Scope）だけを安全に委譲（Delegation）する」こと。ホテルのマスターキーを渡すのではなく、特定部屋・期間限定のカードキーを発行する考え方。",
      explanation:
        "パスワードを直接渡す方式（パスワードアンチパターン）では、連携アプリにアカウントの全権限が渡り、アプリ単位での権限取り消しもできません。OAuthはスコープで権限を絞り、アプリ個別に失効できるトークンを発行します。",
      keyTakeaway: "OAuthの本質＝マスターキー（パスワード）ではなく、範囲限定のカードキー（トークン）を渡す仕組み。",
      references: [{ title: "RFC 6749 Section 1 - Introduction" }],
    },
    {
      id: "oa-flow-6",
      categoryId: "core_flows",
      type: "single_choice",
      difficulty: "intermediate",
      title: "スマートTVやCLIで使われる Device Authorization Grant",
      prompt:
        "テレビのリモコンやブラウザを持たないCLIツールでログインする際、「画面に表示された短いコードをスマホで入力して認証する」仕組み（Device Authorization Grant）が設計された理由はどれか？",
      hint: "テレビやCLIで直接パスワードやMFA（二要素認証）を入力しようとすると何が辛く、何が危険かを考えてみよう。",
      searchKeywords: [
        "OAuth Device Authorization Grant RFC 8628",
        "スマートTV ログイン OAuth 仕組み",
      ],
      options: [
        {
          id: "a",
          text: "入力が困難・ブラウザ非搭載のデバイスから認証操作をスマホ等の別端末へ分離し、既存の安全なログイン（MFA/パスキー等）をそのまま使うため",
        },
        {
          id: "b",
          text: "テレビの画面解像度ではJWTを表示できないため",
        },
        {
          id: "c",
          text: "HTTPS通信を使わずに認証を完了させるため",
        },
        {
          id: "d",
          text: "ユーザーに複数回パスワードを入力させて記憶を定着させるため",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "入力制約のあるIoT/TV/CLI機器に自前のログイン画面を実装させるとUXが悪くセキュリティ（MFAやパスキー対応）も弱くなるため、認証を「すでに信頼できる別デバイス」に逃がす設計になっている。",
      explanation:
        "Device Authorization Grant（RFC 8628）では、デバイス側がユーザーコードを表示しつつ裏でTokenエンドポイントをポーリングし、ユーザーがスマホ等のブラウザで認証を完了するとトークンが発行されます。",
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
      hint: "「APIに見せる鍵」「鍵を更新する引換券」「身分証明書」の3つに当てはめて考えてみよう。",
      searchKeywords: [
        "Access Token ID Token Refresh Token 違い",
        "ID Token APIに送ってはいけない理由",
      ],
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
        "標準的な署名付きJWT（JWS: Header.Payload.Signature）のペイロードに関する説明として、正しいものはどれか？",
      hint: "jwt.io にJWTを貼り付けると秘密鍵なしでも中身が表示されるのはなぜだろう？ 「暗号化」と「電子署名」の違いを思い出してみよう。",
      searchKeywords: ["JWT 署名 暗号化 違い", "JWS JWE 違い RFC 7519"],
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
      whyItMatters:
        "JWTを「暗号化されている」と誤解して機密情報をペイロードに入れてしまうと、ブラウザやログから丸見えになる重大な情報漏洩につながる。",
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
      hint: "認可サーバーの署名鍵を定期的に入れ替え（ローテーション）たいとき、各APIサーバーの設定ファイルを毎回手動更新せずに済ませるための仕組みを考えよう。",
      searchKeywords: ["JWKS kid 鍵ローテーション", "RFC 7517 JWK Set"],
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
        "パブリッククライアント（SPA等）でリフレッシュトークンを利用する場合の対策「Refresh Token Rotation」において、すでに使用済みの古いリフレッシュトークンが再度送信された場合、認可サーバーはどのように振る舞うべきか？",
      hint: "本来1回しか使われないはずの古いトークンがもう一度届いたということは、「正規ユーザー」と「トークンを盗んだ攻撃者」の2人が同じトークンを使った可能性が高い。どう食い止めるべきか？",
      searchKeywords: [
        "Refresh Token Rotation 再利用検知 Reuse Detection",
        "RFC 9700 Refresh Token Protection",
      ],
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
      whyItMatters:
        "パブリッククライアントでは秘密鍵を持てないため、リフレッシュトークンが盗まれたことに気づく仕組みがないと攻撃者が永続的にアクセスできてしまう。使い捨て＋再利用検知で盗難を早期発見・遮断する。",
      explanation:
        "Refresh Token Rotationではリフレッシュのたびに新しいリフレッシュトークンを発行し古いものを無効化します。使用済みトークンの再利用（Reuse）は侵害の兆候であるため、トークンファミリー全体を即時失効させます。",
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
        "アクセストークンの有効期限を短く（例：5〜15分）設定し、長命なリフレッシュトークンと役割を分離する設計の主な理由はどれか？",
      hint: "Access Tokenは「毎回のAPI通信でネットワーク上を飛び交う」のに対し、Refresh Tokenは「たまに認可サーバーにだけ送る」。もし漏洩したときの被害時間と、ユーザーのログイン体験の両立を考えよう。",
      searchKeywords: [
        "Access Token 有効期限 短い 理由",
        "なぜ Refresh Token が必要か",
      ],
      options: [
        {
          id: "a",
          text: "API通信で露出頻度の高いAccess Tokenが漏洩しても被害時間を最小限に抑えつつ、ユーザーに頻繁な再ログインを強いらないため",
        },
        {
          id: "b",
          text: "JWTの仕様上、1時間以上の有効期限を設定できないため",
        },
        {
          id: "c",
          text: "サーバーのメモリを節約するため、15分ごとに強制ログアウトさせたいから",
        },
        {
          id: "d",
          text: "Refresh Tokenの方がAccess Tokenより文字列が短くて高速だから",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "「セキュリティ（漏洩時の影響範囲を短時間に限定する）」と「UX（毎回ログインさせない）」という相反する要件を、露出頻度と送信先を分けることで両立させるアーキテクチャ上の工夫。",
      explanation:
        "Access TokenはあらゆるAPIリクエストに添付されるため漏洩リスクが相対的に高いです。有効期限を短くして被害を限定し、更新専用のRefresh Tokenは認可サーバーとの通信時のみ厳重に扱うことで安全性と利便性を両立します。",
      keyTakeaway: "短命Access Token（漏洩ダメージ最小化）＋長命Refresh Token（UX維持）の二層構造。",
    },
    {
      id: "oa-tok-6",
      categoryId: "tokens",
      type: "single_choice",
      difficulty: "intermediate",
      title: "Opaque Token（不透明トークン）を選ぶ理由",
      prompt:
        "アクセストークンの形式として、JWTではなくランダム文字列の Opaque Token（中身に意味を持たない参照型トークン）をあえて採用するメリットとして最も適切なものはどれか？",
      hint: "JWTはクライアント側でデコードすれば中身（ユーザーID・権限・内部構造）が見えてしまい、発行後の即時無効化も難しい。Opaque Tokenならどう変わるか？",
      searchKeywords: [
        "Opaque Token JWT 比較 使い分け",
        "By-Reference Token By-Value Token OAuth",
      ],
      options: [
        {
          id: "a",
          text: "トークン内部の権限構造を外部に露出せず、認可サーバー側でDB/Redisから削除するだけで即座に失効できる",
        },
        {
          id: "b",
          text: "リソースサーバーが認可サーバーへ一切問い合わせずにオフライン検証できる",
        },
        {
          id: "c",
          text: "Opaque Tokenはクライアント側で自由に権限を書き換えられる",
        },
        {
          id: "d",
          text: "HTTPSを使わなくても盗聴されない",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "「OAuthのアクセストークン＝必ずJWT」というのはよくある誤解。実務では機密性や即時失効を重視して、外部向けにはOpaque Tokenを渡し、API GatewayでJWTへ変換するパターン（Phantom Token）もよく使われる。",
      explanation:
        "Opaque Tokenは単なるランダムな参照キーなので、内部の認可情報をクライアントに見せず、サーバー側での即時失効が容易です。ただし検証のたびに認可サーバー（Introspection等）や共有ストアへの問い合わせが必要になります。",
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
          choices: ["openid", "profile", "email", "auth"],
        },
        {
          id: "2",
          answer: "id_token",
          aliases: ["ID Token", "IDトークン"],
          choices: ["id_token", "refresh_token", "session_token", "user_info"],
        },
      ],
      whyItMatters:
        "OAuth 2.0のエコシステムを壊さずに後方互換を保ったまま「認証（Authentication）」を標準化するため、scope=openid をトリガーにする拡張設計が採られた。",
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
      hint: "「誰が発行したか」「どのアプリ宛てか」「期限切れでないか」「自分のリクエストに対する返事か」の4つの観点でチェックしよう。",
      searchKeywords: [
        "ID Token 検証 iss aud exp nonce",
        "OpenID Connect ID Token Validation",
      ],
      options: [
        { id: "a", text: "iss（発行者が期待する認可サーバーと完全一致するか）" },
        { id: "b", text: "aud（対象者に自アプリの client_id が含まれているか）" },
        { id: "c", text: "exp（現在時刻が有効期限内であるか）" },
        { id: "d", text: "nonce（認可リクエスト時に送った値と一致するか）" },
      ],
      correctOptionIds: ["a", "b", "c", "d"],
      whyItMatters:
        "署名だけ検証して `aud` や `iss` を確認しないと、同じIdPを使う別アプリ向けに発行された正規のID Tokenを攻撃者が使い回して不正ログインできる（Confused Deputy問題）。",
      explanation:
        "これら4つはすべて必須級です。署名が正しくても「別アプリ宛てのトークン」や「期限切れ・リプレイされたトークン」を弾くためにクレーム検証が欠かせません。",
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
      hint: "nonce（Number used once）は「1回限りのランダム値」。クライアントがリクエスト時に送り、IdPがそれをID Tokenの中に書き込んで返すことで何が保証できるだろう？",
      searchKeywords: ["OIDC nonce 役割 state 違い", "OIDC リプレイ攻撃 対策"],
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
      whyItMatters:
        "攻撃者が何らかの経路で入手した過去のID Tokenを送りつけても、現在のセッションが生成した使い捨ての `nonce` と一致しないためなりすましを防げる。",
      explanation:
        "クライアントが生成したランダムな `nonce` を認可リクエストに含めると、IdPはその値をそのまま ID Token のペイロードに埋め込んで返します。一致検証することでリプレイ攻撃を防ぎます。",
      keyTakeaway: "stateは認可フローのCSRF対策、nonceはID Tokenのリプレイ対策。",
    },
    {
      id: "oa-oidc-4",
      categoryId: "oidc",
      type: "single_choice",
      difficulty: "intermediate",
      title: "ID Token と UserInfo Endpoint の使い分け",
      prompt:
        "OIDCにおいて、ID Token のペイロードではなく UserInfo Endpoint（GET /userinfo）からユーザー属性を取得するメリットとして、最も適切なものはどれか？",
      hint: "ID Tokenはログイン瞬間に作られてURLやCookieに乗ることもある。そこに住所・ロール・プロフィール画像を全部詰め込むと何が起きるか考えよう。",
      searchKeywords: [
        "OIDC UserInfo Endpoint ID Token 使い分け",
        "OpenID Connect UserInfo",
      ],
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
      whyItMatters:
        "ID Tokenに属性を詰め込みすぎるとHTTPヘッダーやCookieのサイズ上限（4KB等）を超えてシステム障害になる。認証の最小情報と、変化し得るプロフィール情報を分離する設計。",
      explanation:
        "ID Tokenは認証時のスナップショットです。最新情報や詳細な属性が必要な場合は Access Token を使って UserInfo Endpoint からオンデマンドで取得します。",
      keyTakeaway: "ID Tokenは最小限の認証情報に保ち、詳細・最新属性は UserInfo Endpoint を活用する。",
    },
    {
      id: "oa-oidc-5",
      categoryId: "oidc",
      type: "single_choice",
      difficulty: "intermediate",
      title: "なぜ OAuth 2.0 だけで「ログイン（認証）」を作ってはいけないのか？",
      prompt:
        "OIDCを使わず、OAuth 2.0 のアクセストークンを使って「APIからユーザー情報が取れたからログイン成功とみなす（疑似認証）」実装に潜む代表的な危険性はどれか？",
      hint: "「ある家の合鍵（Access Token）を持っている人」は、必ずしも「その家の持ち主本人」とは限らない。別アプリ向けに発行されたトークンを攻撃者が渡してきたらどうなる？",
      searchKeywords: [
        "OAuth 2.0 疑似認証 危険性",
        "OAuth 認証 使ってはいけない 理由",
      ],
      options: [
        {
          id: "a",
          text: "「どのクライアント向けに・いつ・どう認証されたか」の標準的な検証手段がなく、別アプリ向けトークンの流用によるなりすましを許しやすい",
        },
        {
          id: "b",
          text: "OAuth 2.0のアクセストークンではHTTPS通信が使えないため",
        },
        {
          id: "c",
          text: "OAuth 2.0はモバイルアプリから利用することが禁止されているため",
        },
        {
          id: "d",
          text: "ユーザー名に日本語が含まれていると必ずエラーになるため",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "「認可（アクセス権があること）」と「認証（本人が今ログインしたこと）」は別物。ここを混同した独自実装で多数のなりすまし脆弱性が生まれた歴史から、OIDCが標準化された。",
      explanation:
        "OAuth 2.0のAccess TokenはAPI向けであり、クライアントが「自アプリ向けのログイン結果か（aud）」「本当に本人が今認証したか（auth_time / nonce）」を検証する標準仕様がありません。認証には必ずOIDC（ID Token検証）を使います。",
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
      hint: "認可エンドポイント・トークンエンドポイント・JWKSのURL・対応アルゴリズムなどを、アプリ側のコードに1つずつ手書きするのと比べて何が良いだろう？",
      searchKeywords: [
        "OIDC Discovery .well-known openid-configuration",
        "OpenID Connect Discovery 1.0",
      ],
      options: [
        {
          id: "a",
          text: "Issuer URLを1つ設定するだけで、各種エンドポイントURL・JWKS URI・対応仕様を自動取得でき、IdP切り替えや設定ミスを防げる",
        },
        {
          id: "b",
          text: "ユーザーのパスワード一覧を自動で同期できる",
        },
        {
          id: "c",
          text: "Client Secretを自動で全世界に公開できる",
        },
        {
          id: "d",
          text: "DNSサーバーを不要にできる",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "Auth0、Cognito、Google、Keycloakなど異なるIdPを同じ標準クライアント実装で扱えるようになるため、ベンダーロックインを避け保守性を大幅に高められる。",
      explanation:
        "DiscoveryドキュメントはIdPのメタデータ（authorization_endpoint, token_endpoint, jwks_uri 等）を標準JSONで提供します。多くのOIDCライブラリはIssuer URLを渡すだけでこれらを自動構成します。",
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
      hint: "スマホアプリ等で悪意ある別アプリが認可コードを横取りしても、「最初に認可リクエストを出した本人しか知らない合言葉（検証値）」を後出しで照合する仕組みだ。",
      searchKeywords: [
        "PKCE 仕組み なぜ必要 RFC 7636",
        "code_verifier code_challenge S256",
      ],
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
      whyItMatters:
        "モバイルアプリやSPAはClient Secretを安全に隠せないため、認可コードさえ盗めば誰でもトークン交換できてしまう問題があった。PKCEはリクエストごとの使い捨て秘密値でこれを解決する。",
      explanation:
        "攻撃者が通信経路やカスタムURLスキーム経由で認可コードを横取りしても、元の `code_verifier` を知らないためトークン交換に失敗します。OAuth 2.1では全クライアントにPKCEが必須です。",
      keyTakeaway: "PKCE＝「認可リクエストを出した本人とトークン交換する本人が同一」であることの証明。",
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
      hint: "もし攻撃者が「自分のアカウントの認可コード付きコールバックURL」を被害者に踏ませたら何が起きるか？ 「自分が開始したリクエストの戻りか」を確かめる仕組みだ。",
      searchKeywords: ["OAuth state CSRF Login CSRF", "RFC 6749 state 役割"],
      options: [
        { id: "a", text: "SQLインジェクション" },
        { id: "b", text: "CSRF（攻撃者のアカウントを被害者のブラウザに紐づけるLogin CSRF等）" },
        { id: "c", text: "DDoS攻撃" },
        { id: "d", text: "DNSキャッシュポイズニング" },
      ],
      correctOptionIds: ["b"],
      whyItMatters:
        "Login CSRFを許すと、被害者が気づかぬうちに攻撃者のアカウントでログインさせられ、被害者が入力したクレジットカードや検索履歴が攻撃者のアカウントに保存されてしまう。",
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
      hint: "もし `https://example.com/*` のようなワイルドカードを許可したとき、サイト内のどこか1箇所に「指定URLへ飛ばすリダイレクト機能」があったら攻撃者は何ができるだろう？",
      searchKeywords: [
        "OAuth redirect_uri 完全一致 理由",
        "Open Redirector OAuth 認可コード窃取",
      ],
      options: [
        { id: "a", text: "ワイルドカード（例: https://*.example.com/*）による柔軟なマッチング" },
        { id: "b", text: "ドメイン名のみ一致すればパスやクエリは自由とする" },
        { id: "c", text: "事前登録されたURIとの完全一致（Exact String Matching）で検証する" },
        { id: "d", text: "HTTPSであれば任意のURIを許可する" },
      ],
      correctOptionIds: ["c"],
      whyItMatters:
        "認可コードやトークンは `redirect_uri` へ送り届けられるため、送り先を1ミリでも緩めると攻撃者のサーバーへ認可コードを横流しされる致命的な抜け道になる。",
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
      hint: "ブラウザの JavaScript から自由に読み出せるストレージにトークンを置いたとき、XSSやサードパーティJS（広告・解析タグ・npmライブラリ）があったらどうなるか考えよう。",
      searchKeywords: [
        "SPA localStorage トークン 危険 XSS",
        "HttpOnly Cookie localStorage 比較 認証",
      ],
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
      whyItMatters:
        "現代のフロントエンドは数百のnpmパッケージに依存しているため、「XSSは絶対に起きない」という前提は危険。トークンをJSから隔離する設計思想が重要になる。",
      explanation:
        "localStorageはJavaScriptから自由にアクセスできるためXSSに極めて弱いです（なお、自動送信されるのはCookieでありlocalStorageではありません）。高いセキュリティが求められるSPAでは、HttpOnly Cookieを用いたBFFパターンが推奨されます。",
      keyTakeaway: "localStorageはXSSで即抜かれる。機密性の高いアプリはBFF + HttpOnly Cookieを検討する。",
    },
    {
      id: "oa-sec-5",
      categoryId: "security",
      type: "single_choice",
      difficulty: "intermediate",
      title: "Authorization Code を「1回限り」にする理由と再利用時の対処",
      prompt:
        "OAuth 2.0 仕様では、認可コード（Authorization Code）は最大1回しか使用できないと定められている。もしすでに使われた認可コードが2回目としてTokenエンドポイントに送られた場合、認可サーバーが推奨される対処はどれか？",
      hint: "Refresh Token Rotationの再利用検知と同じ発想！ 1回しか使われないはずの認可コードが2回届いたら何が起きた可能性があるか考えよう。",
      searchKeywords: [
        "Authorization Code 再利用 失効 RFC 6749",
        "OAuth 認可コード 1回限り 理由",
      ],
      options: [
        {
          id: "a",
          text: "リクエストを拒否するだけでなく、その認可コードから既に発行されたアクセストークン（可能ならリフレッシュトークンも）を失効させる",
        },
        {
          id: "b",
          text: "ネットワークの二重送信とみなして同じアクセストークンをもう一度返す",
        },
        {
          id: "c",
          text: "2回目だけエラーを返すが、1回目に発行したトークンはそのまま有効にする",
        },
        {
          id: "d",
          text: "クライアントID自体を永久凍結する",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "攻撃者が先に認可コードを横取りしてトークンを取得し、遅れて正規クライアントがコードを送ったケースを想定すると、1回目に発行されたトークン（攻撃者の手元にある）を潰さなければ被害を止められない。",
      explanation:
        "RFC 6749 Section 4.1.2 では、認可コードの再利用を検知したら、その認可コードに基づいて先に発行されたトークンも可能な限り失効（Revoke）すべきと規定しています。",
      keyTakeaway: "認可コードの2回目利用＝横取りの疑い。先に発行したトークンごと失効させる。",
      references: [{ title: "RFC 6749 Section 4.1.2 - Authorization Response" }],
    },
    {
      id: "oa-sec-6",
      categoryId: "security",
      type: "single_choice",
      difficulty: "advanced",
      title: "DPoP（Sender-Constrained Token）が生まれた背景",
      prompt:
        "通常の Bearer Token（`Authorization: Bearer <token>`）の弱点を克服するために標準化された DPoP（RFC 9449）は、どのような仕組みでトークン盗難の被害を防ぐか？",
      hint: "Bearer（持参人払い）は「現金」と同じで、拾った誰でも使えてしまう。これを「本人の秘密鍵の署名がないと使えない小切手」に変えるイメージで考えよう。",
      searchKeywords: [
        "OAuth DPoP RFC 9449 わかりやすく",
        "Sender-Constrained Token Bearer 弱点",
      ],
      options: [
        {
          id: "a",
          text: "クライアントが持つ秘密鍵とトークンを紐づけ、API呼び出しごとにその秘密鍵で署名した証明（DPoP Proof）を添付させることで、トークン単体を盗まれても他者が使えないようにする",
        },
        {
          id: "b",
          text: "アクセストークンを毎日メールでユーザーに送信する",
        },
        {
          id: "c",
          text: "トークンの有効期限を1秒にする",
        },
        {
          id: "d",
          text: "IPアドレスが変わるたびに自動でパスワードを変更する",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "Bearer Tokenは「持っていれば誰でも使える（現金と同じ）」ため、1度漏れると別の端末から悪用されてしまう。金融APIや高セキュリティ領域では「正規の送信元しか使えないトークン（Sender-Constrained）」が求められている。",
      explanation:
        "DPoP（Demonstrating Proof of Possession）では、クライアントが生成した鍵ペアの公開鍵をトークンに紐づけ、リクエストごとに秘密鍵で署名したDPoPヘッダーを付与します。トークン文字列だけ盗まれても秘密鍵がなければ悪用できません。",
      keyTakeaway: "Bearer＝誰でも使える現金、DPoP＝正規クライアントの秘密鍵と紐づいたトークン。",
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
      hint: "ブラウザ（JavaScript実行環境）は本質的に攻撃にさらされやすい場所。「トークンをブラウザに渡さない」ために誰が代わりにトークンを持つのかを考えよう。",
      searchKeywords: [
        "SPA BFF パターン 認証 メリット",
        "OAuth 2.0 for Browser-Based Applications BFF",
      ],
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
      whyItMatters:
        "ブラウザにトークンを置く限りXSSによるトークン窃取リスクをゼロにできない。BFFにトークン管理を閉じ込めることで、セキュリティ境界をサーバー側へ引き戻せる（ただしサーバー運用コストとのトレードオフがある）。",
      explanation:
        "BFFパターンでは、トークンの取得・保管・リフレッシュをすべてサーバー側（BFF）で行い、ブラウザとは HttpOnly / Secure / SameSite なセッションCookieでやり取りします（Cookieを使うためCSRF対策は依然必要です）。",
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
      hint: "「毎回認可サーバーに聞きに行くコスト（レイテンシ・障害点）」と「ユーザーがBAN・ログアウトされた瞬間に止められるか（即時失効）」の天秤で考えよう。",
      searchKeywords: [
        "JWT ステートレス 即時失効 課題",
        "Token Introspection JWT トレードオフ",
      ],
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
      whyItMatters:
        "「JWTはスケールするから常にベスト」ではなく、銀行送金やアカウント停止など即時失効が必要な要件ではステートレス検証だけでは不十分。要件に応じた組み合わせ設計が問われる。",
      explanation:
        "JWTのローカル検証は認可サーバーへの毎回の通信が不要で高スループットですが、発行後の即時失効が構造上困難です。実務では「短命JWT（5〜15分）＋重要操作だけ失効リスト（Redis）やIntrospectionを併用」するハイブリッド設計がよく採られます。",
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
        "注文API（Order Service）と決済API（Payment Service）があるマイクロサービス環境で、同じ1つの汎用アクセストークン（全サービス共通の aud・広範な scope）を使い回す設計が危険視される理由はどれか？",
      hint: "もし比較的セキュリティの緩い注文APIが侵害されたとき、そのAPIが受け取ったトークンをそのまま決済APIへ転送できたら何が起きるだろう？",
      searchKeywords: [
        "マイクロサービス OAuth aud 設計 最小権限",
        "RFC 8693 OAuth Token Exchange",
      ],
      options: [
        {
          id: "a",
          text: "ある1つのサービスが侵害されたりトークンが漏洩した際、無関係な高権限サービス（決済API等）まで横展開（Lateral Movement）されてしまうため",
        },
        {
          id: "b",
          text: "JWTのaudクレームには1文字しか入れられない仕様だから",
        },
        {
          id: "c",
          text: "マイクロサービス間ではHTTPヘッダーを送れないから",
        },
        {
          id: "d",
          text: "同じトークンを2つのサービスで検証すると署名が壊れるから",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "ゼロトラスト時代のマイクロサービス設計では、「1箇所破られても被害を局所化する（最小権限の原則）」ために、APIごとに `aud` や `scope` を絞り、必要に応じて Token Exchange（RFC 8693）等で権限をダウンスコープする。",
      explanation:
        "すべてのサービスで通じる万能トークンは被害範囲を最大化してしまいます。リソースサーバーごとに期待する `aud` と最小限の `scope` を厳格に検証する設計が重要です。",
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
        "自社Webサイト（モノリス／Next.jsフルスタック等）だけで完結し、外部サードパーティへのAPI公開もモバイルアプリ連携も当面ないサービスを作る場合、認証状態の維持方法として現実的でシンプルな選択はどれか？",
      hint: "「モダンだからJWTでステートレスにしよう」と飛びつく前に、本当にOAuth/JWTの複雑さが必要か、それとも従来のサーバーサイドセッション（HttpOnly Cookie）で十分かを比較してみよう。",
      searchKeywords: [
        "セッション認証 JWT認証 使い分け",
        "なぜWebアプリにJWTは不要なことが多いのか",
      ],
      options: [
        {
          id: "a",
          text: "ログイン自体はOIDC（Googleログイン等）で行っても、アプリ内の状態維持はシンプルな HttpOnly Cookie セッション（サーバー側DB/Redis管理）にする",
        },
        {
          id: "b",
          text: "どんな小規模アプリでも必ず自前でOAuth 2.0認可サーバーをフルスクラッチ実装すべき",
        },
        {
          id: "c",
          text: "URLのクエリパラメータに毎回ユーザーIDを平文で付けて画面遷移する",
        },
        {
          id: "d",
          text: "localStorageにパスワードを保存して毎リクエストで送信する",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "アーキテクチャ設計で最も重要なのは「過剰設計を避け、要件に最もシンプルで安全な技術を選ぶこと」。外部API連携やマルチクライアントが不要なら、即時ログアウトも簡単なセッションCookieが最も扱いやすい。",
      explanation:
        "「認証（OIDCで誰かを特定する）」と「セッション管理（アプリ内のログイン状態を維持する）」は分けて設計できます。自社Web完結なら HttpOnly Cookie セッションの方が即時失効・権限変更の反映も容易で安全です。",
      keyTakeaway: "「OIDCでログイン＋アプリ内はHttpOnlyセッション」は多くのWebアプリで最も堅実な王道構成。",
    },
    {
      id: "oa-arch-5",
      categoryId: "architecture",
      type: "single_choice",
      difficulty: "advanced",
      title: "OIDCにおけるログアウト設計の難しさ",
      prompt:
        "OIDC（シングルサインオン：SSO）を導入した複数アプリ環境で、ユーザーがアプリAの「ログアウト」ボタンを押したとき、アプリAのローカルセッションだけを消した場合に起きる典型的な落とし穴はどれか？",
      hint: "セッションは「アプリA側」だけでなく「認可サーバー（IdP）側」にも残っている。もう一度アプリAのログインボタンを押したら何が起きるだろう？",
      searchKeywords: [
        "OIDC ログアウト RP-Initiated Logout",
        "OIDC Back-Channel Logout SSO ログアウト 課題",
      ],
      options: [
        {
          id: "a",
          text: "IdP側のSSOセッションが生きたままなので、次にログインボタンを押すとパスワード入力なしで即座に再ログインされてしまう（共有PC等で危険）",
        },
        {
          id: "b",
          text: "ユーザーのデータベースレコード自体が削除されてしまう",
        },
        {
          id: "c",
          text: "同じブラウザで二度とログインできなくなる",
        },
        {
          id: "d",
          text: "JWTの署名アルゴリズムが自動で変更される",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "SSO導入時に最も見落とされがちなのが「ログアウトの範囲設計（アプリだけ落とすか、IdPごと落とすか、他アプリも連動して落とすか）」。要件定義の段階で合意しておく必要がある。",
      explanation:
        "アプリ側のセッションを消してもIdP側のSSOセッションが残っていれば即再認証されます。IdP側もログアウトさせるには **RP-Initiated Logout** を使い、さらに他アプリへも波及させたい場合は **Back-Channel Logout** 等を設計します。",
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
        "複数の企業（テナント）が利用するB2B SaaSで、JWTに `tenant_id` クレームを含めてAPI認可を行う場合、他社データへの誤アクセス（クロステナント漏洩）を防ぐために最も重要な原則はどれか？",
      hint: "フロントエンドから送られてくるリクエストボディやURLの `tenant_id` を信じてよいか？ 誰が署名・保証した値を「信頼の起点」にすべきか考えよう。",
      searchKeywords: [
        "マルチテナント SaaS JWT tenant_id 認可",
        "Row Level Security マルチテナント 設計",
      ],
      options: [
        {
          id: "a",
          text: "クライアントが指定したURLやボディのtenant_idをそのまま信用せず、署名検証済みトークン（またはサーバー側セッション）のtenant_idを必ずDBクエリやRLSの条件に強制する",
        },
        {
          id: "b",
          text: "フロントエンドの画面上で他社のボタンを非表示にしておけばAPI側のチェックは不要",
        },
        {
          id: "c",
          text: "全テナントで同じ固定のJWTシークレット文字列をクライアントに配布する",
        },
        {
          id: "d",
          text: "tenant_idをUUIDではなく連番（1, 2, 3...）にすれば安全になる",
        },
      ],
      correctOptionIds: ["a"],
      whyItMatters:
        "B2B SaaSで最も致命的なインシデントが「A社のユーザーがURLのIDを書き換えたらB社のデータが見えた（IDOR / 認可漏れ）」。認証済みコンテキストからテナント境界をDB層まで強制する多層防御が不可欠。",
      explanation:
        "リクエストパラメータは攻撃者が自由に改ざんできます。署名検証済みのトークン（またはサーバー側セッション）から抽出した `tenant_id` を信頼の起点とし、API層＋DB層（PostgreSQL RLS等）で常に絞り込む設計が鉄則です。",
      keyTakeaway: "テナント境界はフロントの入力を信じず、検証済みトークン＋DB層（RLS等）で強制する。",
    },
  ],
};

export const BUILTIN_COURSES: Course[] = [OAUTH_OIDC_COURSE];
