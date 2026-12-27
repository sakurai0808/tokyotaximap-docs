// フッター

import Link from "next/link";
import { cities, cityPaths, categories, categoryPaths } from "@/lib/schema";

export default function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-[1052px] px-6 py-12">
        <div className="py-4">
          <Link href="/" className="inline-flex items-center">
            <img
              src="/images/logo.svg"
              alt="東京都心タクマップ"
              width={176}
              height={40}
              className="h-6 w-auto"
            />
          </Link>
          <p>東京の都心で走る、タクシードライバー向けの地理情報サイト</p>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <nav aria-labelledby="footer-categories">
            <h2 id="footer-categories">カテゴリ</h2>
            <div className="flex flex-col gap-2">
              {categories.map((c) => (
                <Link
                  key={categoryPaths[c]}
                  href={`/genre/${categoryPaths[c]}/`}
                >
                  {c}
                </Link>
              ))}
            </div>
          </nav>
          <nav aria-labelledby="footer-areas">
            <h2 id="footer-areas">エリア</h2>
            <div className="flex flex-col gap-2">
              {cities.map((c) => (
                <Link key={cityPaths[c]} href={`/area/${cityPaths[c]}/`}>
                  {c}
                </Link>
              ))}
            </div>
          </nav>
          <nav aria-labelledby="footer-site">
            <h2 id="footer-site">サイトについて</h2>
            <div className="flex flex-col gap-2">
              <Link href="/howtouse/">使い方</Link>
              <Link href="/what-is-tokyotaximap/">作った経緯</Link>
              <Link href="/privacy-policy-2/">プライバシーポリシー</Link>
            </div>
          </nav>
          <nav aria-labelledby="footer-link">
            <h2 id="footer-link">リンク</h2>
            <div className="flex flex-col gap-2">
              <a
                href="https://x.com/tokyotaximap"
                target="_blank"
                rel="noopener noreferrer"
              >
                X(旧Twitter)
              </a>
              <a
                href="https://youtube.com/channel/UCFMNxlCpwclhzRsF-aZp7IA?si=ws9oOJNCH5gJ4dQn"
                target="_blank"
                rel="noopener noreferrer"
              >
                YouTube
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
