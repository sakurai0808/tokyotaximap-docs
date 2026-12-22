// トップページを描画する(記事一覧の入口)

import Link from "next/link";
import { getPinmapItems, getArticleSummaries } from "@/lib/articles";
import { cities, cityPaths } from "@/lib/schema";
import PinmapLoader from "./components/PinmapLoader";
import CategoryBrowse from "./components/CategoryBrowse";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMapLocationDot, faCompass } from "@fortawesome/free-solid-svg-icons";

// ユーザーがトップ(/)にアクセスしたときに実行
export default function Home() {
  const pinmapItems = getPinmapItems();

  const articles = getArticleSummaries();

  return (
    <main className="px-6 py-8 space-y-[50px] md:space-y-[100px]">
      {/* ピンマップ */}
      <div>
        <h2 className="flex items-center justify-center gap-2 text-center text-2xl mb-[0.5em] font-bold">
          <FontAwesomeIcon
            icon={faMapLocationDot}
            className="text-primary"
            aria-hidden="true"
          />
          早わかりピンマップ
        </h2>
        <p className="text-center text-sm text-zinc-600 mb-4">
          カテゴリ選択ボタンを押すか、地図を動かしてお好きなポイントを押すと簡単な情報が表示されます。
        </p>
        <PinmapLoader items={pinmapItems} />
      </div>
      {/* カテゴリから記事を探す */}
      <CategoryBrowse articles={articles} />
      {/* 「エリアから探す」 */}
      <div className="mx-auto max-w-[1052px]">
        <h2 className="flex items-center justify-center gap-1 text-center text-2xl mb-[1em] font-bold">
          <FontAwesomeIcon
            icon={faCompass}
            className="text-primary"
            aria-hidden="true"
          />
          エリアから探す
        </h2>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/articles/"
            className="cursor-pointer rounded-2xl border border-zinc-300 px-[0.75em] py-[0.25em] text-base inline-flex items-center gap-1"
          >
            すべての記事
          </Link>
          {cities.map((c) => (
            <Link
              key={cityPaths[c]}
              href={`/area/${cityPaths[c]}/`}
              className="cursor-pointer rounded-2xl border border-zinc-300 px-[0.75em] py-[0.25em] text-base inline-flex items-center gap-1"
            >
              {c}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
