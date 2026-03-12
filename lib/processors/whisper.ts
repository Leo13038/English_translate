import path from "path";
import { readFile } from "fs/promises";
import { runCommand } from "@/lib/processors/command";
import { AppError } from "@/lib/errors";

interface WhisperSegment {
  start: number;
  end: number;
  text: string;
}

interface WhisperJson {
  segments?: WhisperSegment[];
}

export async function transcribeWithWhisper(audioPath: string, outputDir: string): Promise<WhisperSegment[]> {
  const command = process.env.WHISPER_COMMAND?.trim() || "whisper";
  const model = process.env.WHISPER_MODEL?.trim() || "base";

  await runCommand(
    command,
    [audioPath, "--model", model, "--language", "en", "--output_format", "json", "--output_dir", outputDir],
    "Whisper 转写失败。请确认已安装 whisper（或配置 WHISPER_COMMAND）且模型可用。"
  );

  const jsonPath = path.join(outputDir, `${path.parse(audioPath).name}.json`);
  let payload: WhisperJson;
  try {
    const raw = await readFile(jsonPath, "utf8");
    payload = JSON.parse(raw) as WhisperJson;
  } catch {
    throw new AppError("Whisper 执行成功，但未读取到 JSON 输出文件。", 500, "WHISPER_OUTPUT_MISSING");
  }

  if (!payload.segments || payload.segments.length === 0) {
    throw new AppError("未识别到有效字幕内容，请更换清晰音频后重试。", 422, "EMPTY_TRANSCRIPT");
  }

  return payload.segments.map((seg) => ({ start: seg.start, end: seg.end, text: seg.text }));
}
