import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-[1em] text-2xl font-bold">ページが見つかりません</h1>
      <p className="mb-[1em]">
        お探しのページは移動したか、削除された可能性があります。
      </p>
      <Link href="/" className="text-link underline">
        トップへ戻る
      </Link>
    </main>
  );
}
