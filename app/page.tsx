"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ProcessApiResponse } from "@/types/transcript";

const STEPS = ["正在识别平台", "正在下载音频", "正在提取音轨", "正在生成字幕", "正在生成学习内容"];

export default function HomePage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const progress = useMemo(() => {
    const currentStep = logs.length === 0 ? -1 : STEPS.findIndex((step) => step === logs[logs.length - 1]);
    return currentStep;
  }, [logs]);

  async function handleProcessUrl() {
    setError("");
    setLogs([STEPS[0]]);
    setLoading(true);
    try {
      const res = await fetch("/api/process-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });
      const data = (await res.json()) as ProcessApiResponse & { message?: string };
      if (!res.ok) {
        throw new Error(data.message || "处理链接失败");
      }
      setLogs(data.logs);
      router.push(`/learn/${data.transcript.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "处理失败");
    } finally {
      setLoading(false);
    }
  }

  async function handleProcessFile() {
    if (!file) {
      setError("请先选择文件。");
      return;
    }
    setError("");
    setLogs([STEPS[2]]);
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/process-file", { method: "POST", body: form });
      const data = (await res.json()) as ProcessApiResponse & { message?: string };
      if (!res.ok) {
        throw new Error(data.message || "处理文件失败");
      }
      setLogs(data.logs);
      router.push(`/learn/${data.transcript.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "处理失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="card p-6 md:p-8">
        <h1 className="text-2xl font-semibold tracking-tight">AI 英语听力与口语练习</h1>
        <p className="mt-2 text-sm text-mutedInk">支持 YouTube / Bilibili / 抖音链接，或本地音视频上传。MVP 优先跑通自动字幕与跟读训练。</p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold">链接输入</h2>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none ring-0 focus:border-gray-400"
          />
          <button
            type="button"
            onClick={handleProcessUrl}
            disabled={loading || !url.trim()}
            className="soft-btn w-full bg-black text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "开始解析链接"}
          </button>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold">本地文件上传</h2>
          <input
            type="file"
            accept=".mp3,.wav,.m4a,.mp4,.mov"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"
          />
          <button
            type="button"
            onClick={handleProcessFile}
            disabled={loading || !file}
            className="soft-btn w-full bg-black text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "上传并转写"}
          </button>
        </div>
      </section>

      <section className="card p-6">
        <h3 className="text-sm font-semibold text-gray-700">处理进度</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {STEPS.map((step, idx) => (
            <li key={step} className={idx <= progress ? "text-ink" : "text-mutedInk"}>
              {idx <= progress ? "●" : "○"} {step}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-2 text-xs text-mutedInk">
          <span className="rounded-full bg-gray-100 px-3 py-1">youtube.com / youtu.be</span>
          <span className="rounded-full bg-gray-100 px-3 py-1">bilibili.com / b23.tv</span>
          <span className="rounded-full bg-gray-100 px-3 py-1">douyin.com / iesdouyin.com</span>
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
      </section>

      <div className="flex justify-end">
        <button className="soft-btn bg-white border border-gray-200" onClick={() => router.push("/favorites")}>进入收藏页</button>
      </div>
    </div>
  );
}
