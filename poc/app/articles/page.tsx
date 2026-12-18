// 全記事の一覧用ページ

import { getArticleSummaries } from "@/lib/articles";
import ArticleCard from "../components/ArticleCard";

export default function ArticlePage() {
  // コピーして新しい順に並べる
  const articles = [...getArticleSummaries()].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  return (
    <main className="mx-auto max-w-[1052px] px-6 py-12">
      <h1 className="mb-[1em] text-2xl font-bold">新着・記事一覧</h1>
      {articles.length === 0 ? (
        <p>まだ新着記事はありません。</p>
      ) : (
        <div className="grid grid-cols-1 gap-[24px] md:grid-cols-3 md:gap-[30px]">
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      )}
    </main>
  );
}
