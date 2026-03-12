import { SourceType } from "@/types/transcript";

const PLATFORM_RULES: Array<{ match: RegExp; type: SourceType }> = [
  { match: /(?:youtube\.com|youtu\.be)/i, type: "youtube" },
  { match: /(?:bilibili\.com|b23\.tv)/i, type: "bilibili" },
  { match: /(?:douyin\.com|iesdouyin\.com)/i, type: "douyin" }
];

export function detectPlatform(url: string): SourceType {
  for (const rule of PLATFORM_RULES) {
    if (rule.match.test(url)) {
      return rule.type;
    }
  }
  return "unknown";
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
