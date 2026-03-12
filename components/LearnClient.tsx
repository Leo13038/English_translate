"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Heart, Play, Search } from "lucide-react";
import { Transcript } from "@/types/transcript";
import { FavoriteSentence, isFavorite, toggleFavorite } from "@/lib/storage";
import { formatClock } from "@/lib/time";

interface Props {
  transcript: Transcript;
}

export default function LearnClient({ transcript }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [query, setQuery] = useState("");
  const [showTranslation, setShowTranslation] = useState(true);
  const [onlyEnglish, setOnlyEnglish] = useState(false);
  const [, setTick] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transcript.segments;
    return transcript.segments.filter((seg) => seg.text.toLowerCase().includes(q) || seg.translation.includes(q));
  }, [query, transcript.segments]);

  function playSegment(start: number, end: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = start;
    audio.play().catch(() => null);
    const stopAfter = Math.max(300, (end - start) * 1000 + 120);
    window.setTimeout(() => {
      if (audio.currentTime >= end - 0.02) {
        audio.pause();
      }
    }, stopAfter);
  }

  function onToggleFavorite(segmentId: number) {
    const seg = transcript.segments.find((item) => item.id === segmentId);
    if (!seg) return;
    const item: FavoriteSentence = {
      favoriteId: `${transcript.id}_${seg.id}`,
      transcriptId: transcript.id,
      title: transcript.title,
      segmentId: seg.id,
      text: seg.text,
      translation: seg.translation,
      start: seg.start,
      end: seg.end
    };
    toggleFavorite(item);
    setTick((n) => n + 1);
  }

  return (
    <div className="space-y-6">
      <section className="card p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{transcript.title}</h1>
            <p className="mt-1 text-sm text-mutedInk">来源: {transcript.sourceType} · 句子数: {transcript.segments.length}</p>
          </div>
          <div className="flex gap-2 text-sm">
            <a className="soft-btn border border-gray-200 bg-white" href={`/api/export?id=${transcript.id}&format=txt`}>导出 TXT</a>
            <a className="soft-btn border border-gray-200 bg-white" href={`/api/export?id=${transcript.id}&format=srt`}>导出 SRT</a>
            <a className="soft-btn border border-gray-200 bg-white" href={`/api/export?id=${transcript.id}&format=json`}>导出 JSON</a>
          </div>
        </div>
        <audio ref={audioRef} controls src={transcript.mediaUrl} className="w-full" />
      </section>

      <section className="card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-gray-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索句子关键词"
              className="w-56 bg-transparent text-sm outline-none"
            />
          </div>
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setOnlyEnglish((v) => !v)}>
            {onlyEnglish ? "仅英文: 开" : "仅英文: 关"}
          </button>
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setShowTranslation((v) => !v)}>
            {showTranslation ? "中文显示: 开" : "中文显示: 关"}
          </button>
          <Link className="soft-btn bg-black text-white" href="/favorites">查看收藏</Link>
        </div>
      </section>

      <section className="space-y-4">
        {filtered.map((segment) => {
          const fav = isFavorite(`${transcript.id}_${segment.id}`);
          return (
            <article key={segment.id} className="card p-5">
              <div className="flex items-center justify-between text-xs text-mutedInk">
                <span>#{segment.id}</span>
                <span>{formatClock(segment.start)} - {formatClock(segment.end)}</span>
              </div>
              <p className="mt-3 text-base leading-relaxed">{segment.text}</p>
              {!onlyEnglish && showTranslation && <p className="mt-2 text-sm text-gray-600">{segment.translation || "(MVP 占位翻译)"}</p>}
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {segment.vocabulary.map((v) => <span key={v.word} className="rounded-full bg-gray-100 px-2 py-1">{v.word}: {v.meaning}</span>)}
                {segment.phrases.map((p) => <span key={p.phrase} className="rounded-full bg-gray-100 px-2 py-1">{p.phrase}: {p.meaning}</span>)}
              </div>
              <p className="mt-3 text-xs text-mutedInk">{segment.notes}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="soft-btn border border-gray-200 bg-white" onClick={() => playSegment(segment.start, segment.end)}>
                  <Play className="mr-1 inline h-4 w-4" /> 播放该句
                </button>
                <button className="soft-btn border border-gray-200 bg-white" onClick={() => onToggleFavorite(segment.id)}>
                  <Heart className={`mr-1 inline h-4 w-4 ${fav ? "fill-red-500 text-red-500" : "text-gray-500"}`} /> 收藏
                </button>
                <Link className="soft-btn bg-black text-white" href={`/shadow/${transcript.id}/${segment.id - 1}`}>进入跟读</Link>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
