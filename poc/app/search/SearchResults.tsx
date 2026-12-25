"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { ArticleSummary } from "@/lib/articles";
import ArticleCard from "../components/ArticleCard";

// Pagefindでつくるresultの型
type PagefindResultData = {
  url: string;
  meta: { title: string };
};

// 結果の1件 の型
type PagefindResult = {
  data: () => Promise<PagefindResultData>;
};

export default function SearchResults({
  articles,
}: {
  articles: ArticleSummary[];
}) {
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") ?? "").trim();

  const [results, setResults] = useState<PagefindResultData[]>([]); // results=結果の配列。setResults=resultsを入れ替える関数。

  const [isLoading, setIsLoading] = useState(true); // ローディング状態はstateでもつ。まずは「検索中とみなす」かたちでスタート

  useEffect(() => {
    if (q === "") return;

    async function runSearch() {
      setIsLoading(true);

      try {
        const pagefindPath = "/pagefind/pagefind.js";
        const pagefind = await import(/* webpackIgnore: true */ pagefindPath); // ビルド時には存在しないpagefind.jsを、ブラウザでの実行時に読み込ませる

        const search = await pagefind.search(q);
        const data: PagefindResultData[] = await Promise.all(
          search.results.map((result: PagefindResult) => result.data()),
        );

        setResults(data);
      } catch (error) {
        console.log("読み込めなかった", error);
      } finally {
        setIsLoading(false); // 成功、失敗に関係なく必ず検索は終了する
      }
    }
    runSearch();
  }, [q]);

  if (q === "") return null; // 条件1:qが空なら何も表示しない

  if (isLoading) return <p>検索中...</p>; // 検索中の表示

  if (results.length === 0)
    return <p>「{q}」に一致する記事は見つかりませんでした。</p>; // 検索結果の個数が0のとき

  // 検索にマッチしたものをmatchedArticlesの箱に入れていく
  const matchedArticles: ArticleSummary[] = [];
  for (const result of results) {
    const slug = result.url.split("/").filter(Boolean)[0]; // URLからslugを取り出す
    const article = articles.find((a) => a.slug === slug);
    if (article) {
      matchedArticles.push(article);
    }
  }

  return (
    <section className="mt-8">
      <p className="mb-4 text-sm text-muted-foreground">
        「{q}」の検索結果 ({matchedArticles.length}件)
      </p>
      <div className="grid grid-cols-1 gap-[24px] md:grid-cols-3 md:gap-[30px]">
        {matchedArticles.map((article) => (
          <ArticleCard key={article.slug} article={article} /> // ArticleCardで決められている属性を指定する
        ))}
      </div>
    </section>
  );
}
