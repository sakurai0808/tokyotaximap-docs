"use client";

import { useState } from "react";
import { useEffect } from "react";
import Link from "next/link";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";

import type { SuggestItem } from "@/lib/articles";
import SuggestBox from "../search/SuggestBox";
import { cities, cityPaths, categories, categoryPaths } from "@/lib/schema";

export default function SiteHeader({ items }: { items: SuggestItem[] }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    // 両方とも閉じているときはリターン
    if (!isSearchOpen && !isMenuOpen) return;

    // Escが押されたとき、閉じる
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsMenuOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown); //1つめはkeydownイベント、2つめは自作の関数のこと
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSearchOpen, isMenuOpen]);

  return (
    <header className="sticky top-0 z-[100] flex items-center justify-between bg-white px-6 py-3 border-b border-border">
      <Link href="/">東京都心タクマップ</Link>
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="メニュー"
          onClick={() => setIsMenuOpen(true)}
        >
          <FontAwesomeIcon icon={faBars} />
        </button>
        <button
          type="button"
          aria-label="検索"
          onClick={() => setIsSearchOpen(true)}
        >
          <FontAwesomeIcon icon={faMagnifyingGlass} />
        </button>
      </div>

      {/* 検索ボタンを押したとき */}
      {isSearchOpen && (
        <div
          onClick={() => setIsSearchOpen(false)}
          className="fixed inset-0 z-[1100] bg-black/40 p-4 pt-16"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto max-w-3xl rounded-lg bg-white p-4 shadow-lg text-zinc-900"
          >
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="px-2 py-1 text-sm text-zinc-600"
              >
                閉じる
              </button>
            </div>
            <SuggestBox
              items={items}
              onAfterSubmit={() => setIsSearchOpen(false)}
            />
          </div>
        </div>
      )}

      {/* ハンバーガーメニューを押したとき */}
      {isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          className="fixed inset-0 z-[1100] bg-black/40 p-4 pt-16"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto max-w-3xl rounded-lg bg-white p-4 shadow-lg text-zinc-900"
          >
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="px-2 py-1 text-sm text-zinc-600"
              >
                閉じる
              </button>
            </div>
            {/* トップへのリンク */}
            <Link href="/" onClick={() => setIsMenuOpen(false)}>
              トップ
            </Link>
            {/* 新着記事一覧へのリンク */}
            <Link href="/articles/" onClick={() => setIsMenuOpen(false)}>
              新着・記事一覧
            </Link>
            {/* ジャンル分類へのリンク */}
            <h2>ジャンルから探す</h2>
            {categories.map((c) => (
              <Link
                key={categoryPaths[c]}
                href={`/genre/${categoryPaths[c]}/`}
                onClick={() => setIsMenuOpen(false)}
              >
                {c}
              </Link>
            ))}
            {/* エリア分類へのリンク */}
            <h2>エリアから探す</h2>
            {cities.map((c) => (
              <Link
                key={cityPaths[c]}
                href={`/area/${cityPaths[c]}/`}
                onClick={() => setIsMenuOpen(false)}
              >
                {c}
              </Link>
            ))}
            {/* その他（ページ未移設・準備中） */}
            <h2>その他</h2>
            <p>このウェブサイトの使い方（準備中）</p>
            <p>「東京都心タクマップ」を作った経緯（準備中）</p>
            <p>プライバシーポリシー（準備中）</p>
          </div>
        </div>
      )}
    </header>
  );
}
