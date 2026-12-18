// カテゴリ名から記事一覧ページを作成する

import { getArticleSummariesByCategory } from "@/lib/articles";
import ArticleCard from "@/app/components/ArticleCard";
import { categories, categoryPaths } from "@/lib/schema";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ category: string }>;
};

// どのURLを作るか
export async function generateStaticParams(): Promise<{ category: string }[]> {
  return Object.values(categoryPaths).map((category) => ({ category }));
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const categoryName = categories.find((c) => category === categoryPaths[c]);

  if (!categoryName) {
    notFound();
  }

  const articles = getArticleSummariesByCategory(categoryName); // 記事の一覧を作成

  return (
    <main className="mx-auto max-w-[1052px] px-6 py-12">
      <h1 className="mb-[1em] text-2xl font-bold">「{categoryName}」の記事</h1>
      {articles.length === 0 ? (
        <p>このジャンルの記事はまだありません。</p>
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
