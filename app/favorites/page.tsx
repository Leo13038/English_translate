"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FavoriteSentence, getFavorites, saveFavorites } from "@/lib/storage";
import { formatClock } from "@/lib/time";

export default function FavoritesPage() {
  const [items, setItems] = useState<FavoriteSentence[]>([]);

  useEffect(() => {
    setItems(getFavorites());
  }, []);

  function removeFavorite(favoriteId: string) {
    const next = items.filter((item) => item.favoriteId !== favoriteId);
    setItems(next);
    saveFavorites(next);
  }

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">收藏句子</h1>
          <Link href="/" className="soft-btn border border-gray-200 bg-white">回首页</Link>
        </div>
      </section>

      {items.length === 0 ? (
        <section className="card p-6 text-sm text-mutedInk">暂无收藏，去学习页添加句子收藏。</section>
      ) : (
        <section className="space-y-4">
          {items.map((item) => (
            <article key={item.favoriteId} className="card p-5">
              <p className="text-xs text-mutedInk">{item.title} · #{item.segmentId} · {formatClock(item.start)}-{formatClock(item.end)}</p>
              <p className="mt-2 text-base">{item.text}</p>
              <p className="mt-1 text-sm text-gray-600">{item.translation || "(MVP 占位翻译)"}</p>
              <div className="mt-4 flex gap-2">
                <Link href={`/shadow/${item.transcriptId}/${item.segmentId - 1}`} className="soft-btn bg-black text-white">去跟读</Link>
                <button className="soft-btn border border-gray-200 bg-white" onClick={() => removeFavorite(item.favoriteId)}>取消收藏</button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
