// 一覧ページに表示する記事カードを作る
// GenreBrowse.tsxで呼び出されたとき、すでにそのtsxがClient Componentになっているため、こちらにuse clientの記述は不要

import Link from "next/link";
import type { ArticleSummary } from "@/lib/articles";

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";

export default function ArticleCard({ article }: { article: ArticleSummary }) {
  const fixedUpdatedAt = article.updatedAt.replaceAll("-", "/"); // 実際の日付の表示は"-"を"/"に変換する
  return (
    <Link
      href={`/${article.slug}/`}
      className="flex flex-col bg-white rounded-lg border border-border overflow-hidden"
    >
      <img
        src={article.thumbnail}
        alt={article.title}
        className="w-full aspect-[3/1] object-cover"
      />
      <div className="flex flex-col flex-1 p-[20px] leading-[1.7]">
        <h3 className="text-base font-bold leading-[1.7] mb-[0.8em]">
          {article.status === "廃止" && (
            <FontAwesomeIcon
              icon={faTriangleExclamation}
              className="abolished-badge"
              aria-label="廃止"
            />
          )}
          {article.title}
        </h3>
        <div className="flex items-center justify-between mt-auto">
          <time dateTime={article.updatedAt} className="text-sm leading-[1.7]">
            {fixedUpdatedAt}
          </time>
          <span className="text-sm leading-[1.7] px-[1em] py-[0.5em] border border-border">
            {article.category}
          </span>
        </div>
      </div>
    </Link>
  );
}
