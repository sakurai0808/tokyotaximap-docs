import { getSuggestItems, getArticleSummaries } from "@/lib/articles";
import SuggestBox from "@/app/search/SuggestBox";
import SearchResults from "@/app/search/SearchResults";
import { Suspense } from "react";

export default function SearchPage() {
  const items = getSuggestItems();
  const articles = getArticleSummaries();

  return (
    <main className="mx-auto max-w-[1052px] px-6 py-12">
      <h1 className="mb-6 text-2xl font-bold">検索</h1>
      <SuggestBox items={items} />
      <Suspense fallback={<p>読み込み中...</p>}>
        <SearchResults articles={articles} />
      </Suspense>
    </main>
  );
}
