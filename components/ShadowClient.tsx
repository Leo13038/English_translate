"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Transcript } from "@/types/transcript";
import { formatClock } from "@/lib/time";

interface Props {
  transcript: Transcript;
  initialIndex: number;
}

export default function ShadowClient({ transcript, initialIndex }: Props) {
  const [index, setIndex] = useState(Math.min(Math.max(initialIndex, 0), transcript.segments.length - 1));
  const [loopOne, setLoopOne] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [pauseSec, setPauseSec] = useState(2);
  const [showEn, setShowEn] = useState(true);
  const [showZh, setShowZh] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const current = useMemo(() => transcript.segments[index], [index, transcript.segments]);

  function playCurrent() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = slowMode ? 0.85 : 1;
    audio.currentTime = current.start;
    audio.play().catch(() => null);
    const duration = Math.max(300, (current.end - current.start) * 1000 + 120);
    window.setTimeout(() => {
      audio.pause();
      if (loopOne) {
        window.setTimeout(playCurrent, pauseSec * 1000);
      } else if (autoPlay && index < transcript.segments.length - 1) {
        window.setTimeout(() => setIndex((v) => v + 1), pauseSec * 1000);
      }
    }, duration);
  }

  useEffect(() => {
    if (autoPlay) {
      playCurrent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, autoPlay, slowMode, pauseSec]);

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold">跟读训练</h1>
          <span className="text-sm text-mutedInk">{index + 1} / {transcript.segments.length}</span>
        </div>
        <p className="mt-2 text-sm text-mutedInk">{transcript.title}</p>
        <audio ref={audioRef} src={transcript.mediaUrl} className="mt-4 w-full" controls />
      </section>

      <section className="card p-10 text-center">
        <p className="text-xs text-mutedInk">{formatClock(current.start)} - {formatClock(current.end)}</p>
        {showEn ? <p className="mt-4 text-2xl font-semibold leading-relaxed">{current.text}</p> : <p className="mt-4 text-lg text-gray-400">英文已隐藏</p>}
        {showZh ? <p className="mt-3 text-base text-gray-600">{current.translation || "(MVP 占位翻译)"}</p> : null}
      </section>

      <section className="card p-5 space-y-4">
        <div className="flex flex-wrap justify-center gap-2">
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setIndex((v) => Math.max(v - 1, 0))}>上一句</button>
          <button className="soft-btn bg-black text-white" onClick={playCurrent}>播放当前句</button>
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setIndex((v) => Math.min(v + 1, transcript.segments.length - 1))}>下一句</button>
        </div>
        <div className="flex flex-wrap justify-center gap-2 text-sm">
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setLoopOne((v) => !v)}>{loopOne ? "单句循环: 开" : "单句循环: 关"}</button>
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setSlowMode((v) => !v)}>{slowMode ? "慢速: 开" : "慢速: 关"}</button>
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setAutoPlay((v) => !v)}>{autoPlay ? "自动连播: 开" : "自动连播: 关"}</button>
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setShowEn((v) => !v)}>{showEn ? "隐藏英文" : "显示英文"}</button>
          <button className="soft-btn border border-gray-200 bg-white" onClick={() => setShowZh((v) => !v)}>{showZh ? "隐藏中文" : "显示中文"}</button>
          <select
            className="rounded-xl border border-gray-200 bg-white px-3 py-2"
            value={pauseSec}
            onChange={(e) => setPauseSec(Number(e.target.value))}
          >
            <option value={2}>暂停 2 秒</option>
            <option value={3}>暂停 3 秒</option>
            <option value={5}>暂停 5 秒</option>
          </select>
        </div>
        <div className="text-center">
          <Link href={`/learn/${transcript.id}`} className="soft-btn border border-gray-200 bg-white">返回学习页</Link>
        </div>
      </section>
    </div>
  );
}
