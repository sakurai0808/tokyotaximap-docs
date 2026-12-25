// 「このウェブサイトの使い方」ページ

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "このウェブサイトの使い方 | 東京都心タクマップ",
  alternates: { canonical: "/howtouse/" },
};

export default function HowToUsePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-bold">このウェブサイトの使い方</h1>
      <article>
        <h2>これはダミーの見出しです</h2>
        <p>これはダミーの文です。</p>
        <p>これはダミーの文です。</p>
      </article>
    </main>
  );
}
