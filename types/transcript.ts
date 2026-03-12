export type SourceType = "youtube" | "bilibili" | "douyin" | "upload" | "unknown";

export interface VocabularyItem {
  word: string;
  meaning: string;
}

export interface PhraseItem {
  phrase: string;
  meaning: string;
}

export interface TranscriptSegment {
  id: number;
  start: number;
  end: number;
  text: string;
  translation: string;
  vocabulary: VocabularyItem[];
  phrases: PhraseItem[];
  notes: string;
}

export interface Transcript {
  id: string;
  createdAt: string;
  sourceType: SourceType;
  sourceUrl?: string;
  title: string;
  language: "en";
  mediaUrl: string;
  mediaType: "audio" | "video";
  segments: TranscriptSegment[];
  metadata?: Record<string, string | number | boolean | null>;
}

export interface ProcessApiResponse {
  transcript: Transcript;
  logs: string[];
}
