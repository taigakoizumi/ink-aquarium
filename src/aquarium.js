export const MAX_TEXT_LENGTH = 30_000;
export const TANK_CAPACITY = 12;

const HAS_LETTER = /\p{L}/u;
const WORDS = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu;

// The first nine slots make a spacious school. The last three fill its gaps.
const SLOTS = [4, 0, 8, 6, 2, 1, 7, 5, 3, 9, 10, 11];

function* wordTokens(text) {
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter("und", { granularity: "word" });
    for (const { segment, isWordLike } of segmenter.segment(text)) {
      if (isWordLike) yield segment;
    }
  } else {
    yield* text.match(WORDS) ?? [];
  }
}

function wordHash(word) {
  let hash = 0;
  for (const character of word) {
    hash = (Math.imul(hash, 31) + character.codePointAt(0)) >>> 0;
  }
  return hash;
}

export function buildAquarium(text) {
  let end = text.length;
  if (end > MAX_TEXT_LENGTH) {
    end = 0;
    let characters = 0;
    for (const character of text) {
      if (characters === MAX_TEXT_LENGTH) break;
      end += character.length;
      characters++;
    }
  }
  const excerpt = text.slice(0, end);
  const truncated = end < text.length;

  const counts = new Map();
  let total = 0;

  for (const token of wordTokens(excerpt)) {
    if (!HAS_LETTER.test(token)) continue;
    const key = token.normalize("NFKC").toLowerCase().replaceAll("’", "'");
    const existing = counts.get(key);
    if (existing) {
      existing.count++;
    } else {
      counts.set(key, { key, label: token, count: 1 });
    }
    total++;
  }

  // Stable sorting keeps first appearance as the tie-breaker.
  const ranked = [...counts.values()].sort((first, second) => second.count - first.count);
  const biggest = ranked[0]?.count ?? 0;
  const fish = ranked.slice(0, TANK_CAPACITY).map((word, rank) => {
    const hash = wordHash(word.key);
    return {
      ...word,
      slot: SLOTS[rank],
      size: Math.round(4 * Math.log(word.count) / Math.log(Math.max(2, biggest))),
      palette: hash % 8,
      silhouette: (hash >>> 3) % 3,
      facesLeft: Boolean(hash & 64),
    };
  });

  return { fish, total, distinct: counts.size, truncated };
}
