// 「プライバシーポリシー」ページ

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "プライバシーポリシー | 東京都心タクマップ",
  alternates: { canonical: "/privacy-policy-2/" },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-bold">プライバシーポリシー</h1>
      <article>
        <h2>これはダミーの見出しです</h2>
        <p>これはダミーの文です。</p>
        <p>これはダミーの文です。</p>
      </article>
    </main>
  );
}
