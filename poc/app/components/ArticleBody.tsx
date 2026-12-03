"use client";

import { useEffect, useState } from "react";

export default function ArticleBody({ html }: { html: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [alt, setAlt] = useState("");

  useEffect(() => {
    if (!src) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSrc(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [src]);

  function onClick(e: React.MouseEvent<HTMLElement>) {
    const t = e.target;
    // figure内のimgだけを対象とする
    if (!(t instanceof HTMLImageElement)) return;
    if (!t.closest("figure")) return;
    setSrc(t.currentSrc || t.src);
    setAlt(t.alt ?? "");
  }

  return (
    <>
      <article
        className="prose prose-zinc max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={onClick}
      />
      {src && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="画像の拡大表示"
          onClick={() => setSrc(null)}
          className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/70 p-4"
        >
          <button
            type="button"
            className="absolute right-4 top-4 text-white"
            onClick={() => setSrc(null)}
          >
            閉じる
          </button>
          <img
            src={src}
            alt={alt}
            onClick={(e) =>
              e.stopPropagation()
            } /* 画像クリックで幕が閉じないようにする */
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}
    </>
  );
}
