import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { Transcript } from "@/types/transcript";

const ROOT = process.cwd();
const TRANSCRIPT_DIR = path.join(ROOT, "data", "transcripts");
const MEDIA_ROOT = path.join(ROOT, "public", "media");

export function createJobId(): string {
  return randomUUID();
}

export async function ensureRuntimeDirs(): Promise<void> {
  await mkdir(TRANSCRIPT_DIR, { recursive: true });
  await mkdir(MEDIA_ROOT, { recursive: true });
}

export function getMediaDir(jobId: string): string {
  return path.join(MEDIA_ROOT, jobId);
}

export async function saveTranscript(transcript: Transcript): Promise<void> {
  await ensureRuntimeDirs();
  const target = path.join(TRANSCRIPT_DIR, `${transcript.id}.json`);
  await writeFile(target, JSON.stringify(transcript, null, 2), "utf8");
}

export async function getTranscript(id: string): Promise<Transcript | null> {
  try {
    const target = path.join(TRANSCRIPT_DIR, `${id}.json`);
    const raw = await readFile(target, "utf8");
    return JSON.parse(raw) as Transcript;
  } catch {
    return null;
  }
}
