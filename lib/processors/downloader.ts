import path from "path";
import { mkdir } from "fs/promises";
import { runCommand } from "@/lib/processors/command";
import { assertFileExists } from "@/lib/processors/fs-utils";

interface DownloadResult {
  title: string;
  mediaPath: string;
}

export async function downloadAudioByUrl(url: string, outputDir: string): Promise<DownloadResult> {
  await mkdir(outputDir, { recursive: true });
  const outputTemplate = path.join(outputDir, "source.%(ext)s");

  const info = await runCommand(
    "yt-dlp",
    ["--no-playlist", "--print", "title", "--extract-audio", "--audio-format", "m4a", "-o", outputTemplate, url],
    "无法调用 yt-dlp。请确认已安装 yt-dlp 并加入 PATH。"
  );

  const title = info.stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).at(-1) || "Untitled";
  const mediaPath = path.join(outputDir, "source.m4a");
  await assertFileExists(mediaPath, "下载完成但未找到音频文件，可能视频受限或下载失败。");

  return { title, mediaPath };
}
