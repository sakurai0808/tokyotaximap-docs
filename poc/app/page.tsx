// トップページを描画する(記事一覧の入口)

import Link from "next/link";
import { getPinmapItems, getArticleSummaries } from "@/lib/articles";
import { cities, cityPaths } from "@/lib/schema";
import PinmapLoader from "./components/PinmapLoader";
import CategoryBrowse from "./components/CategoryBrowse";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMapLocationDot,
  faCompass,
  faGraduationCap,
} from "@fortawesome/free-solid-svg-icons";
import { faYoutube } from "@fortawesome/free-brands-svg-icons";

// 「もっと広く学ぶ」セクション用のデータ

const learnMoreItems = [
  {
    title: "タクシー基礎",
    description:
      "東京の都心でタクシーを運行するにあたって、基礎となるポイントについて解説します。",
    href: "/genre/taxi-basics/",
    image: "/images/articles/about-route-c1/4.webp",
  },
  {
    title: "主要エリア解説",
    description: "それぞれの区を、いくつかのエリアに分けて見てみましょう。",
    href: "/genre/area-guide/",
    image: "/images/articles/azabu-area/1.webp",
  },
  {
    title: "その他お役立ち知識",
    description:
      "覚えておくと役立つかもしれない、ちょっとした記事を一覧できます。",
    href: "/genre/knowledge/",
    image: "/images/articles/shoto2-turn-cut/1.webp",
  },
];

// ユーザーがトップ(/)にアクセスしたときに実行
export default function Home() {
  const pinmapItems = getPinmapItems();

  const articles = getArticleSummaries();

  return (
    <main className="px-6 py-8 space-y-[50px] md:space-y-[100px]">
      {/* ピンマップ */}
      <div className="mx-auto max-w-[1052px]">
        <h2 className="flex items-center justify-center gap-2 text-center text-2xl mb-[1em] font-bold">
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
        <h2 className="flex items-center justify-center gap-1 text-center text-2xl mb-[2em] font-bold">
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
      {/* 「もっと広く学ぶ」 */}
      <div className="mx-auto max-w-[1052px]">
        <h2 className="flex items-center justify-center gap-1 text-center text-2xl mb-[2em] font-bold">
          <FontAwesomeIcon
            icon={faGraduationCap}
            className="text-primary"
            aria-hidden="true"
          />
          もっと広く学ぶ
        </h2>
        <div className="grid grid-cols-1 gap-[24px] mb-[20px] md:grid-cols-3 md:gap-[40px]">
          {learnMoreItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col gap-2"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full aspect-[16/9] object-cover"
              />
              <div className="p-[1em]">
                <h3 className="text-center text-xl font-bold mb-[0.5em]">
                  {item.title}
                </h3>
                <p className="text-base">{item.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      {/* YouTubeセクション */}
      <div className="mx-auto max-w-[1052px]">
        <h2 className="flex items-center justify-center gap-2 text-center text-2xl mb-[2em] font-bold">
          <FontAwesomeIcon
            icon={faYoutube}
            className="text-[#ff0033]"
            aria-hidden="true"
          />
          YouTubeで確認する
        </h2>
        <div className="grid grid-cols-1 gap-[24px] mb-[40px] md:grid-cols-3 md:gap-[40px]">
          <div>
            <iframe
              src="https://www.youtube-nocookie.com/embed/S4gp0Gq9Ix4"
              title="【定番ルート・抜け道】西麻布~根津美術館【解説つき】(2倍速)"
              loading="lazy"
              className="w-full aspect-video border-0"
            ></iframe>
          </div>
          <div>
            <iframe
              src="https://www.youtube-nocookie.com/embed/55FLBABx3Jc"
              title="【タクシー】品川プリンスホテル(&アネックス)への送り方(2倍速)"
              loading="lazy"
              className="w-full aspect-video border-0"
            ></iframe>
          </div>
          <div>
            <iframe
              src="https://www.youtube-nocookie.com/embed/9U4IoAkSIM0"
              title="【タクシー】品川駅 港南口への送り方(2倍速)"
              loading="lazy"
              className="w-full aspect-video border-0"
            ></iframe>
          </div>
        </div>
        <div className="text-center">
          <a
            href="https://youtube.com/channel/UCFMNxlCpwclhzRsF-aZp7IA?si=ws9oOJNCH5gJ4dQn"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white bg-[#ff0033] rounded-full text-center py-[0.7em] px-6 border border-[#ff0033] hover:bg-white hover:text-[#ff0033] transition-colors"
          >
            YouTubeで全てみる
          </a>
        </div>
      </div>
    </main>
  );
}
