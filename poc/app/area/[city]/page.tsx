// エリア名から記事一覧ページを作成する

import { getArticleSummariesByCity } from "@/lib/articles";
import ArticleCard from "@/app/components/ArticleCard";
import { cities, cityPaths } from "@/lib/schema";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ city: string }>;
};

// どのURLを作るか
export async function generateStaticParams(): Promise<{ city: string }[]> {
  return Object.values(cityPaths).map((city) => ({ city }));
}

export default async function CityPage({ params }: PageProps) {
  const { city } = await params;
  const cityName = cities.find((c) => city === cityPaths[c]);

  if (!cityName) {
    notFound();
  }

  const articles = getArticleSummariesByCity(cityName); // 記事の一覧を作成

  return (
    <main className="mx-auto max-w-[1052px] px-6 py-12">
      <h1 className="mb-[1em] text-2xl font-bold">「{cityName}」の記事</h1>
      {articles.length === 0 ? (
        <p>このエリアの記事はまだありません。</p>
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
