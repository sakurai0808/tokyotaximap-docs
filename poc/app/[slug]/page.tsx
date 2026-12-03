// 記事詳細ページ。JSXでHTMLページを組み立てる(ブラウザがそのHTMLを表示する)

import { notFound } from "next/navigation";
import { getAllSlugs, getArticleBySlug } from "@/lib/articles"; // articles.tsから機能をインポート

// 受け取るpropsの形
type PageProps = {
  params: Promise<{ slug: string }>;
};

// ビルド時に「どのslugのページを事前に作るか」を教える関数
export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

// URLアクセス時にHTMLを返す処理
export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params; // paramsからslugを受け取る
  const article = await getArticleBySlug(slug); // 記事データの取得

  if (!article) {
    notFound();
  }

  // 廃止済みの記事用のラベルを作成する
  let abolishedLabel: string | null = null;
  if (article.status === "廃止" && article.abolishedAt) {
    const [year, month] = article.abolishedAt.split("-"); // "-"で分ける
    abolishedLabel = `${year}年${Number(month)}月に廃止`;
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      {/* Pagefindが索引する範囲(pagefindはHTMLを探索する) */}
      <div data-pagefind-body>
        {abolishedLabel && (
          <p className="abolished-alert mb-4">{abolishedLabel}</p>
        )}
        <h1 className="mb-4 text-3xl font-bold">{article.title}</h1>

        {article.keywords.length > 0 && (
          <div hidden aria-hidden="true">
            <span data-pagefind-meta="keywords">
              {article.keywords.join(", ")} {/* "a, b, c"という文字列で出力 */}
            </span>
          </div>
        )}

        <p className="mb-8 text-sm text-zinc-500" data-pagefind-ignore>
          {" "}
          {/* 日付のようなノイズはPagefindから除外 */}
          {article.category} / 公開{article.publishedAt} / 更新{" "}
          {/* 改行時につぶれないように空白文字で */}
          {article.updatedAt}
        </p>
        <img
          src={article.thumbnail}
          alt={article.title}
          className="mb-8 w-full"
        />
        {article.youtube && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${article.youtube}`}
            title={`${article.title}の動画`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="mb-8 aspect-video w-full"
          ></iframe>
        )}
        <article
          className="prose prose-zinc max-w-none"
          dangerouslySetInnerHTML={{ __html: article.contentHtml }} // remarkが作ったHTML文字列を埋め込む
        />
      </div>
    </main>
  );
}
