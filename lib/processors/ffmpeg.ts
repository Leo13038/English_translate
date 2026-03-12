import path from "path";
import { runCommand } from "@/lib/processors/command";
import { assertFileExists } from "@/lib/processors/fs-utils";

const VIDEO_EXTS = new Set([".mp4", ".mov", ".mkv", ".webm"]);

export function isVideoFile(fileName: string): boolean {
  return VIDEO_EXTS.has(path.extname(fileName).toLowerCase());
}

export async function convertToWav(inputPath: string, outputDir: string): Promise<string> {
  const outputPath = path.join(outputDir, "audio.wav");
  await runCommand(
    "ffmpeg",
    ["-y", "-i", inputPath, "-ac", "1", "-ar", "16000", outputPath],
    "无法调用 ffmpeg。请确认已安装 ffmpeg 并加入 PATH。"
  );
  await assertFileExists(outputPath, "音轨提取失败，未找到输出音频。请检查输入文件格式。");
  return outputPath;
}
