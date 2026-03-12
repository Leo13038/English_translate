import { Transcript } from "@/types/transcript";

function ts(value: number): string {
  const totalMs = Math.floor(value * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const sec = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const min = totalMin % 60;
  const hour = Math.floor(totalMin / 60);
  return `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function toTxt(transcript: Transcript): string {
  return transcript.segments
    .map((segment) => `[${segment.id}] (${segment.start.toFixed(2)}-${segment.end.toFixed(2)}) ${segment.text}`)
    .join("\n");
}

export function toSrt(transcript: Transcript): string {
  return transcript.segments
    .map(
      (segment) =>
        `${segment.id}\n${ts(segment.start)} --> ${ts(segment.end)}\n${segment.text}\n${segment.translation || ""}`
    )
    .join("\n\n");
}

export function toJson(transcript: Transcript): string {
  return JSON.stringify(transcript, null, 2);
}
