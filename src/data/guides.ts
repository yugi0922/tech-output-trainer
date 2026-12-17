export interface StudyGuide {
  id: string;
  courseId: string;
  questionId?: string;
  title: string;
  summary: string;
  href?: string;
  htmlContent?: string;
  tags: string[];
  isGenerated?: boolean;
  createdAt?: string;
}

export interface GuideUserState {
  readIds: string[];
  bookmarkedIds: string[];
}

export const EMPTY_GUIDE_STATE: GuideUserState = {
  readIds: [],
  bookmarkedIds: [],
};

export const BUILTIN_STUDY_GUIDES: StudyGuide[] = [
  {
    id: "spa-token-storage-risks",
    courseId: "oauth-oidc-master",
    questionId: "oa-sec-4",
    title: "ブラウザ（SPA）でのトークン保存リスク完全ガイド",
    summary:
      "localStorage / インメモリ / HttpOnly Cookie（BFF）の違いと、XSS・CSRFの攻撃シーケンス、SameSite（Strict/Lax/None）を徹底解説。",
    href: "/guides/spa-token-storage-risks.html",
    tags: ["SPA", "XSS/CSRF", "HttpOnly Cookie", "BFF"],
  },
  {
    id: "oidc-logout-design",
    courseId: "oauth-oidc-master",
    questionId: "oa-arch-5",
    title: "OIDCにおけるログアウト設計の難しさ完全ガイド",
    summary:
      "アプリだけ削除して起きる自動再ログイン事故から、RP-Initiated Logout・Back-Channel Logout（SLO）のベストプラクティスまでを図解。",
    href: "/guides/oidc-logout-design.html",
    tags: ["OIDC", "SSO", "Back-Channel Logout"],
  },
  {
    id: "jwt-crypto-and-pqc-guide",
    courseId: "oauth-oidc-master",
    questionId: "oa-tok-8",
    title: "JWT暗号・署名方式の仕組みと覚え方 ＆ PQC最新動向",
    summary:
      "S256 / HS256 / RS256 / PS256 / ES256 / EdDSA の違いと Algorithm Confusion 攻撃、2026年12月の耐量子計算機暗号（PQC）移行前倒しの影響を解説。",
    href: "/guides/jwt-crypto-and-pqc-guide.html",
    tags: ["JWT", "RS256/ES256", "PQC", "概要図付き"],
  },
  {
    id: "public-client-refresh-token",
    courseId: "oauth-oidc-master",
    questionId: "oa-tok-12",
    title: "パブリッククライアントで Refresh Token を扱うときの設計観点",
    summary:
      "SPA・モバイルアプリで必須の Refresh Token Rotation・再利用検知（Token Family全失効）・絶対期限・安全な保管先をシーケンス図付きで整理。",
    href: "/guides/public-client-refresh-token.html",
    tags: ["Refresh Token", "RFC 9700", "概要図付き"],
  },
];
