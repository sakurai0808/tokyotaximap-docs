// フッター

import Link from "next/link";
import { cities, cityPaths, categories, categoryPaths } from "@/lib/schema";

export default function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-[1200px] px-6 py-8">
        <div className="py-6">
          <Link href="/" className="inline-flex items-center mb-2">
            <img
              src="/images/logo.svg"
              alt="東京都心タクマップ"
              width={176}
              height={40}
              className="h-6 w-auto"
            />
          </Link>
          <p className="text-sm text-muted-foreground">
            東京の都心で走る、タクシードライバー向けの地理情報サイト
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <nav aria-labelledby="footer-categories">
            <h2 id="footer-categories" className="mb-3 font-bold">
              カテゴリ
            </h2>
            <div className="flex flex-col gap-2 text-sm text-link">
              {categories.map((c) => (
                <Link
                  key={categoryPaths[c]}
                  href={`/genre/${categoryPaths[c]}/`}
                  className="hover:underline focus-visible:underline"
                >
                  {c}
                </Link>
              ))}
            </div>
          </nav>
          <nav aria-labelledby="footer-areas">
            <h2 id="footer-areas" className="mb-3 font-bold">
              エリア
            </h2>
            <div className="flex flex-col gap-2 text-sm text-link">
              {cities.map((c) => (
                <Link
                  key={cityPaths[c]}
                  href={`/area/${cityPaths[c]}/`}
                  className="hover:underline focus-visible:underline"
                >
                  {c}
                </Link>
              ))}
            </div>
          </nav>
          <nav aria-labelledby="footer-site">
            <h2 id="footer-site" className="mb-3 font-bold">
              サイトについて
            </h2>
            <div className="flex flex-col gap-2 text-sm text-link">
              <Link
                href="/howtouse/"
                className="hover:underline focus-visible:underline"
              >
                使い方
              </Link>
              <Link
                href="/what-is-tokyotaximap/"
                className="hover:underline focus-visible:underline"
              >
                作った経緯
              </Link>
              <Link
                href="/privacy-policy-2/"
                className="hover:underline focus-visible:underline"
              >
                プライバシーポリシー
              </Link>
            </div>
          </nav>
          <nav aria-labelledby="footer-link">
            <h2 id="footer-link" className="mb-3 font-bold">
              リンク
            </h2>
            <div className="flex flex-col gap-2 text-sm text-link">
              <a
                href="https://x.com/tokyotaximap"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline focus-visible:underline"
              >
                X(旧Twitter)
                <span className="sr-only">（新しいタブで開く）</span>
              </a>
              <a
                href="https://youtube.com/channel/UCFMNxlCpwclhzRsF-aZp7IA?si=ws9oOJNCH5gJ4dQn"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline focus-visible:underline"
              >
                YouTube
                <span className="sr-only">（新しいタブで開く）</span>
              </a>
            </div>
          </nav>
        </div>
        <div className="text-center p-4">
          <small>&copy;2022 東京都心タクマップ</small>
        </div>
      </div>
    </footer>
  );
}
