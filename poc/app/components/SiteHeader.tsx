"use client";

import { useState } from "react";
import { useEffect } from "react";
import Link from "next/link";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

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

  useEffect(() => {
    // 両方とも閉じていればなにもしない
    if (!isSearchOpen && !isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isSearchOpen, isMenuOpen]);

  return (
    <header className="sticky h-[70px] top-0 z-[1100] bg-white border-b border-border">
      <div className="flex h-full items-center justify-between px-6 mx-auto max-w-[1200px]">
        <Link href="/" className="inline-flex items-center">
          <img
            src="/images/logo.svg"
            alt="東京都心タクマップ"
            width={176}
            height={40}
            className="h-6 w-auto"
          />
        </Link>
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
                  className="inline-flex items-center px-2 py-1 text-sm text-zinc-600"
                >
                  <FontAwesomeIcon
                    icon={faXmark}
                    aria-hidden="true"
                    className="relative top-[0.075em]"
                  />
                  とじる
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
          // メニューの幕
          <div
            onClick={() => setIsMenuOpen(false)}
            className="fixed inset-0 z-[1100] bg-black/40 p-4 pt-16"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto max-w-3xl max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-lg bg-white p-4 shadow-lg text-zinc-900"
            >
              <div className="mb-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex items-center px-2 py-1 text-sm text-zinc-600"
                >
                  <FontAwesomeIcon
                    icon={faXmark}
                    aria-hidden="true"
                    className="relative top-[0.075em]"
                  />
                  とじる
                </button>
              </div>
              <nav className="flex flex-col gap-6">
                <div className="flex flex-col gap-2 text-lg">
                  {/* トップへのリンク */}
                  <Link
                    href="/"
                    onClick={() => setIsMenuOpen(false)}
                    className=""
                  >
                    トップ
                  </Link>
                  {/* 新着記事一覧へのリンク */}
                  <Link
                    href="/articles/"
                    onClick={() => setIsMenuOpen(false)}
                    className=""
                  >
                    新着・記事一覧
                  </Link>
                </div>
                {/* カテゴリ分類へのリンク */}
                <div className="border-t border-border">
                  <h2 className="my-3 text-xl font-bold">カテゴリから探す</h2>
                  <div className="flex flex-col gap-2 ml-2">
                    {categories.map((c) => (
                      <Link
                        key={categoryPaths[c]}
                        href={`/genre/${categoryPaths[c]}/`}
                        onClick={() => setIsMenuOpen(false)}
                        className=""
                      >
                        {c}
                      </Link>
                    ))}
                  </div>
                </div>
                {/* エリア分類へのリンク */}
                <div className="border-t border-border">
                  <h2 className="my-3 text-xl font-bold">エリアから探す</h2>
                  <div className="flex flex-col gap-2 ml-2">
                    {cities.map((c) => (
                      <Link
                        key={cityPaths[c]}
                        href={`/area/${cityPaths[c]}/`}
                        onClick={() => setIsMenuOpen(false)}
                        className=""
                      >
                        {c}
                      </Link>
                    ))}
                  </div>
                </div>
                {/* その他 */}
                <div className="border-t border-border">
                  <h2 className="my-3 text-xl font-bold">サイトについて</h2>
                  <div className="flex flex-col gap-2 ml-2">
                    <Link
                      href="/howtouse/"
                      onClick={() => setIsMenuOpen(false)}
                      className=""
                    >
                      このウェブサイトの使い方
                    </Link>
                    <Link
                      href="/what-is-tokyotaximap/"
                      onClick={() => setIsMenuOpen(false)}
                      className=""
                    >
                      「東京都心タクマップ」を作った経緯
                    </Link>
                    <Link
                      href="/privacy-policy-2/"
                      onClick={() => setIsMenuOpen(false)}
                      className=""
                    >
                      プライバシーポリシー
                    </Link>
                  </div>
                </div>
                {/* 外部リンク */}
                <div className="border-t border-border">
                  <h2 className="my-3 text-xl font-bold">リンク</h2>
                  <div className="flex flex-col gap-2 ml-2">
                    <a
                      href="https://x.com/tokyotaximap"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMenuOpen(false)}
                      className=""
                    >
                      X(旧Twitter)
                      <span className="sr-only">（新しいタブで開く）</span>
                    </a>
                    <a
                      href="https://youtube.com/channel/UCFMNxlCpwclhzRsF-aZp7IA?si=ws9oOJNCH5gJ4dQn"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMenuOpen(false)}
                      className=""
                    >
                      YouTube
                      <span className="sr-only">（新しいタブで開く）</span>
                    </a>
                  </div>
                </div>
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
