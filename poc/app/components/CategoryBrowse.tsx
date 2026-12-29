"use client";

// このファイルは、カテゴリごとの記事を表示するコンポーネントです。

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookOpen } from "@fortawesome/free-solid-svg-icons";

// カテゴリごとに一覧を表示させる

import { ArticleSummary } from "@/lib/articles";
import ArticleCard from "./ArticleCard";
import type { Category } from "@/lib/schema";
import { categoryPaths } from "@/lib/schema";
import { categoryStyles } from "@/lib/categoryStyles";
import { useState } from "react";
import Link from "next/link";

// タブ表示用のカテゴリ配列を作成
const browseCategories: Category[] = [
  "幹線道路",
  "交差点",
  "主要駅",
  "施設",
  "通称がある道",
  "抜け道・定番ルート",
  "首都高",
];

export default function CategoryBrowse({
  articles,
}: {
  articles: ArticleSummary[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<Category>(
    browseCategories[0],
  );

  const visibleArticles = articles
    .filter((article) => article.category === selectedCategory)
    .slice(0, 6); // 先頭から6件を表示する

  return (
    <div className="mx-auto max-w-[1052px]">
      <h2 className="flex items-center justify-center gap-1 text-center text-2xl mb-[2em] font-bold">
        <FontAwesomeIcon
          icon={faBookOpen}
          className="text-primary"
          aria-hidden="true"
        />
        カテゴリから記事を探す
      </h2>
      {/* タブボタン列 */}
      <div className="flex overflow-x-auto gap-4 mb-[20px]">
        {browseCategories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={selectedCategory === c}
            onClick={() => setSelectedCategory(c)}
            style={
              selectedCategory === c
                ? {
                    backgroundColor: categoryStyles[c].color,
                    borderColor: categoryStyles[c].color,
                  }
                : undefined
            }
            className={`shrink-0 whitespace-nowrap cursor-pointer border border-zinc-400 px-[1em] py-[0.5em] text-base inline-flex items-center gap-1 rounded-full
              ${selectedCategory === c ? "font-bold text-white" : "hover:underline"}`}
          >
            <span
              style={
                selectedCategory === c
                  ? {
                      backgroundColor: "white",
                      color: categoryStyles[c].color,
                    }
                  : {
                      backgroundColor: categoryStyles[c].color,
                      color: "white",
                    }
              }
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold"
            >
              <FontAwesomeIcon icon={categoryStyles[c].icon} />
            </span>
            {c}
          </button>
        ))}
      </div>
      {/* フィルターした記事一覧 */}
      <div className="grid grid-cols-1 gap-[24px] mb-[40px] md:grid-cols-3 md:gap-[30px]">
        {visibleArticles.length === 0 ? (
          <p>このカテゴリの記事はまだありません。</p>
        ) : (
          visibleArticles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))
        )}
      </div>
      {/* 誘導ボタンのエリア */}
      <div className="flex flex-col gap-[1em] md:flex-row md:justify-center">
        <Link
          href={`/genre/${categoryPaths[selectedCategory]}/`}
          className="text-white bg-primary hover:text-primary hover:bg-white border border-primary rounded-full text-center py-[0.7em] px-[0.2em] md:px-6 transition-colors"
        >
          「{selectedCategory}」の記事をもっと見る
        </Link>
        <Link
          href="/articles/"
          className="text-white bg-primary hover:text-primary hover:bg-white border border-primary rounded-full text-center py-[0.7em] px-[0.2em] md:px-6 transition-colors"
        >
          すべての記事を見る
        </Link>
      </div>
    </div>
  );
}
