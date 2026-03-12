import { TranscriptSegment } from "@/types/transcript";

const COMMON_PHRASES = ["welcome back", "as well as", "in order to", "a lot of", "kind of", "out of"];

function uniqueWords(text: string): string[] {
  const words = (text.toLowerCase().match(/[a-z]{6,}/g) || []).filter((value, index, arr) => arr.indexOf(value) === index);
  return words.slice(0, 3);
}

function detectPhrases(text: string): string[] {
  const lowered = text.toLowerCase();
  return COMMON_PHRASES.filter((phrase) => lowered.includes(phrase)).slice(0, 2);
}

export function enrichTranscriptSegments(segments: Array<{ start: number; end: number; text: string }>): TranscriptSegment[] {
  return segments
    .map((segment, index) => {
      const words = uniqueWords(segment.text);
      const phrases = detectPhrases(segment.text);
      return {
        id: index + 1,
        start: Number(segment.start.toFixed(2)),
        end: Number(segment.end.toFixed(2)),
        text: segment.text.trim(),
        translation: "",
        vocabulary: words.map((word) => ({ word, meaning: "待补充" })),
        phrases: phrases.map((phrase) => ({ phrase, meaning: "待补充" })),
        notes: "MVP 占位讲解：后续可替换为真实 AI 表达讲解。"
      };
    })
    .filter((segment) => segment.text.length > 0);
}
