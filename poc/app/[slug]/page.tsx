// 記事詳細ページ。JSXでHTMLページを組み立てる(ブラウザがそのHTMLを表示する)

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllSlugs, getArticleBySlug } from "@/lib/articles"; // articles.tsから機能をインポート
import ArticleBody from "../components/ArticleBody";

// 受け取るpropsの形
type PageProps = {
  params: Promise<{ slug: string }>;
};

// ビルド時に「どのslugのページを事前に作るか」を教える関数
export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

// メタデータを作成する
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {};
  }

  // まず土台を作る
  const metadata: Metadata = {
    title: `${article.title} | 東京都心タクマップ`,
  };

  metadata.alternates = {
    canonical: `/${slug}/`,
  };

  metadata.openGraph = {
    title: `${article.title} | 東京都心タクマップ`,
    images: [{ url: article.thumbnail }],
  };

  // descriptionが登録されている場合、それをメタデータに注入
  if (article.description) {
    metadata.description = article.description; // ブラウザやGoogle向け
    metadata.openGraph.description = article.description; // SNSのカード向け。openGraphは、Nextで書くときの入れ物の名前
  }

  return metadata;
}

// URLアクセス時にHTMLを返す処理
export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params; // paramsからslugを受け取る
  const article = await getArticleBySlug(slug); // 記事データの取得

  if (!article) {
    notFound();
  }

  // 検索エンジンに向けた記事ページの札を作成する
  const baseUrl = "https://tokyotaximap-docs.pages.dev";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    image: [`${baseUrl}${article.thumbnail}`],
    ...(article.description ? { description: article.description } : {}),
  };

  // 廃止済みの記事用のラベルを作成する
  let abolishedLabel: string | null = null;
  if (article.status === "廃止" && article.abolishedAt) {
    const [year, month] = article.abolishedAt.split("-"); // "-"で分ける
    abolishedLabel = `${year}年${Number(month)}月に廃止されています。`;
  }

  return (
    <main className="mx-auto box-border w-full max-w-3xl min-w-0 overflow-x-auto px-6 py-12">
      {/* 検索エンジン向け */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />
      {/* Pagefindが索引する範囲(pagefindはHTMLを探索する) */}
      <div data-pagefind-body>
        {/* 廃止済みの場合はアラートを表示 */}
        {abolishedLabel && <p className="abolished-alert">{abolishedLabel}</p>}
        <h1 className="mb-3 text-2xl font-bold">{article.title}</h1>

        {/* キーワード情報は表示はしない */}
        {article.keywords.length > 0 && (
          <div hidden aria-hidden="true">
            <span data-pagefind-meta="keywords">
              {article.keywords.join(", ")} {/* "a, b, c"という文字列で出力 */}
            </span>
          </div>
        )}

        {/* メタ情報 */}
        <p className="mb-2 text-sm text-zinc-500" data-pagefind-ignore>
          {" "}
          {/* 日付のようなノイズはPagefindから除外 */}
          カテゴリ:{article.category} / 公開日:{article.publishedAt} / 更新日:{" "}
          {/* 改行時につぶれないように空白文字で */}
          {article.updatedAt}
        </p>
        {/* 注意書き */}
        <p className="mb-6 text-sm text-zinc-600" data-pagefind-ignore>
          この情報は記載の更新日時点のものです。現場での判断を最優先にお願いします。
        </p>
        {/* ディスクリプション */}
        {article.description && (
          <p className="mb-4 text-base">{article.description}</p>
        )}
        <img
          src={article.thumbnail}
          alt={article.title}
          className="mb-8 w-full"
        />
        <ArticleBody html={article.contentHtml} />
      </div>
    </main>
  );
}
