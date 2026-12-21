// Words that must never reach a committed file: Astra's legal name and the like (her rule of 2026-10-13 and
// 2026-10-20; skills/farm-security, section 5). The list lives only on her PC, outside every repo and outside the
// folders the preview tool serves: %USERPROFILE%\.astras-pet-os\private-words-20261203.json, as {"words": ["..."]}.
// Scripts that copy outside text into this repo (the portfolio's SEO sweep) replace each word with "[name]", and
// test/private-words-test-20261203.mjs checks every committed file on her PC. Nothing here names a word.
// Finding K5 in AI Dashund's agent workflow list (card 511). Claude Opus 5.5 (claude-opus-5-5), 2026-12-03.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const PRIVATE_WORDS_FILE = process.env.ASTRAS_PET_OS_PRIVATE_WORDS
  || join(homedir(), '.astras-pet-os', 'private-words-20261203.json');
export const PRIVATE_WORDS_SHOWN = '%USERPROFILE%\\.astras-pet-os\\private-words-20261203.json';

/** The private words, or null on a computer or account without the list (CI, Codex's sandbox account). */
export function loadPrivateWords(file = PRIVATE_WORDS_FILE) {
  if (!existsSync(file)) return null;
  const words = JSON.parse(readFileSync(file, 'utf8')).words;
  if (!Array.isArray(words)) throw new Error('the private words file needs a "words" list');
  return words.map((w) => String(w).trim()).filter((w) => w.length >= 2);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** One pattern for all the words: whole words only, any case. */
export function wordPattern(words) {
  return new RegExp(`(?<![A-Za-z0-9])(?:${words.map(escape).join('|')})(?![A-Za-z0-9])`, 'gi');
}

/** The text with every private word replaced by "[name]". */
export function redactPrivate(text, words) {
  if (!words || !words.length) return String(text);
  return String(text).replace(wordPattern(words), '[name]');
}
