import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tech Output Trainer | エンジニアリング知識アウトプット定着アプリ",
  description:
    "OAuth/OIDCをはじめとするエンジニアリング仕様・アーキテクチャ知識を、穴埋め・選択・図解問題と間隔反復で定着させる学習アプリ",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020617",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
