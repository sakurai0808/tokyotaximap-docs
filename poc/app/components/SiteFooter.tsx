// フッター

import Link from "next/link";
import { cities, cityPaths, categories, categoryPaths } from "@/lib/schema";

export default function SiteFooter() {
  return (
    <footer>
      <div>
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
      <div>
        <div>
          <h2>カテゴリ</h2>
          <div>
            {categories.map((c) => (
              <Link key={categoryPaths[c]} href={`/genre/${categoryPaths[c]}/`}>
                {c}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2>エリア</h2>
          <div>
            {cities.map((c) => (
              <Link key={cityPaths[c]} href={`/area/${cityPaths[c]}/`}>
                {c}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2>サイトについて</h2>
          <div>
            <Link href="/howtouse/">使い方</Link>
            <Link href="/what-is-tokyotaximap/">作った経緯</Link>
            <Link href="/privacy-policy-2/">プライバシーポリシー</Link>
          </div>
        </div>
        <div>
          <h2>リンク</h2>
          <div>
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
        </div>
      </div>
      <small>&copy;2022 東京都心タクマップ</small>
    </footer>
  );
}
