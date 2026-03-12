export interface FavoriteSentence {
  favoriteId: string;
  transcriptId: string;
  title: string;
  segmentId: number;
  text: string;
  translation: string;
  start: number;
  end: number;
}

const KEY = "mvp_favorite_sentences";

export function getFavorites(): FavoriteSentence[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FavoriteSentence[]) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(items: FavoriteSentence[]): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(KEY, JSON.stringify(items));
}

export function toggleFavorite(item: FavoriteSentence): FavoriteSentence[] {
  const current = getFavorites();
  const exists = current.some((entry) => entry.favoriteId === item.favoriteId);
  const next = exists ? current.filter((entry) => entry.favoriteId !== item.favoriteId) : [item, ...current];
  saveFavorites(next);
  return next;
}

export function isFavorite(favoriteId: string): boolean {
  return getFavorites().some((entry) => entry.favoriteId === favoriteId);
}
