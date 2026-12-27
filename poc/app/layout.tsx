// 全ページ共通の枠(サーバー側)

import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import { getSuggestItems } from "@/lib/articles";

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-sans-jp", // CSSカスタムプロパティ名を決める
});

export const metadata: Metadata = {
  title: "東京都心タクマップ PoC",
  description: "Markdown記事表示とPagefind検索のPoC",
  metadataBase: new URL("https://tokyotaximap-docs.pages.dev"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const items = getSuggestItems();

  return (
    <html lang="ja" className={`${notoSansJp.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SiteHeader items={items} />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
