import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { AppError } from "@/lib/errors";
import { detectPlatform, isValidHttpUrl } from "@/lib/platform";
import { enrichTranscriptSegments } from "@/lib/transcript";
import { createJobId, ensureRuntimeDirs, getMediaDir, saveTranscript } from "@/lib/data-store";
import { convertToWav, isVideoFile } from "@/lib/processors/ffmpeg";
import { downloadAudioByUrl } from "@/lib/processors/downloader";
import { transcribeWithWhisper } from "@/lib/processors/whisper";
import { ProcessApiResponse, SourceType, Transcript } from "@/types/transcript";

const AUDIO_EXTS = new Set([".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg"]);

function extAllowed(name: string): boolean {
  const ext = path.extname(name).toLowerCase();
  return AUDIO_EXTS.has(ext) || isVideoFile(name);
}

export async function processUrl(url: string): Promise<ProcessApiResponse> {
  const logs: string[] = [];
  if (!isValidHttpUrl(url)) {
    throw new AppError("请输入合法的 URL（需以 http:// 或 https:// 开头）。", 400, "INVALID_URL");
  }

  logs.push("正在识别平台");
  const sourceType = detectPlatform(url);
  if (sourceType === "unknown") {
    throw new AppError("暂不支持该链接平台，仅支持 YouTube、Bilibili、抖音。", 400, "UNSUPPORTED_PLATFORM");
  }

  const jobId = createJobId();
  await ensureRuntimeDirs();
  const mediaDir = getMediaDir(jobId);
  await mkdir(mediaDir, { recursive: true });

  logs.push("正在下载音频");
  const downloaded = await downloadAudioByUrl(url, mediaDir);

  logs.push("正在提取音轨");
  const wavPath = await convertToWav(downloaded.mediaPath, mediaDir);

  logs.push("正在生成字幕");
  const rawSegments = await transcribeWithWhisper(wavPath, mediaDir);

  logs.push("正在生成学习内容");
  const segments = enrichTranscriptSegments(rawSegments);

  const transcript: Transcript = {
    id: jobId,
    createdAt: new Date().toISOString(),
    sourceType,
    sourceUrl: url,
    title: downloaded.title,
    language: "en",
    mediaUrl: `/media/${jobId}/audio.wav`,
    mediaType: "audio",
    segments,
    metadata: {
      segmentCount: segments.length
    }
  };

  await saveTranscript(transcript);
  return { transcript, logs };
}

export async function processUploadedFile(file: File): Promise<ProcessApiResponse> {
  const logs: string[] = [];
  const fileSizeMb = file.size / 1024 / 1024;
  const maxMb = Number(process.env.MAX_UPLOAD_MB || "300");

  if (fileSizeMb > maxMb) {
    throw new AppError(`文件过大，当前限制为 ${maxMb}MB。`, 413, "FILE_TOO_LARGE");
  }

  if (!extAllowed(file.name)) {
    throw new AppError("上传文件格式不支持，请使用 mp3/wav/m4a/mp4/mov。", 400, "UNSUPPORTED_FILE");
  }

  const jobId = createJobId();
  await ensureRuntimeDirs();
  const mediaDir = getMediaDir(jobId);
  await mkdir(mediaDir, { recursive: true });

  const ext = path.extname(file.name).toLowerCase() || ".bin";
  const sourcePath = path.join(mediaDir, `source${ext}`);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(sourcePath, buffer);

  logs.push("正在提取音轨");
  const wavPath = await convertToWav(sourcePath, mediaDir);

  logs.push("正在生成字幕");
  const rawSegments = await transcribeWithWhisper(wavPath, mediaDir);

  logs.push("正在生成学习内容");
  const segments = enrichTranscriptSegments(rawSegments);

  const transcript: Transcript = {
    id: jobId,
    createdAt: new Date().toISOString(),
    sourceType: "upload" as SourceType,
    title: file.name,
    language: "en",
    mediaUrl: `/media/${jobId}/audio.wav`,
    mediaType: "audio",
    segments,
    metadata: {
      originalName: file.name,
      segmentCount: segments.length
    }
  };

  await saveTranscript(transcript);
  return { transcript, logs };
}
