// 「東京都心タクマップを作った経緯」ページ

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "「東京都心タクマップ」を作った経緯 | 東京都心タクマップ",
  alternates: { canonical: "/what-is-tokyotaximap/" },
};

export default function WhatIsTokyoTaxiMapPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-bold">
        「東京都心タクマップ」を作った経緯
      </h1>
      <article>
        <h2>これはダミーの見出しです</h2>
        <p>これはダミーの文です。</p>
        <p>これはダミーの文です。</p>
      </article>
    </main>
  );
}
