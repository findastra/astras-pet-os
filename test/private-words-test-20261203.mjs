// No committed file holds a private word (Astra's legal name and the like), checked on her PC, where the list is.
// The list is never in this repo (scripts/private-words-20261203.mjs says where it lives); this test uses made-up
// words for the rule itself and skips the scan where there is no list (CI, other accounts).
// Finding K5 in AI Dashund's agent workflow list (card 511). Claude Opus 5.5 (claude-opus-5-5), 2026-12-03.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPrivateWords, redactPrivate, wordPattern } from '../scripts/private-words-20261203.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

test('private words are replaced whole, in any case, never inside other words', () => {
  const words = ['Zelda', 'Quornby'];
  assert.equal(redactPrivate('Zelda Quornby, a.k.a. Astra', words), '[name] [name], a.k.a. Astra');
  assert.equal(redactPrivate('https://shop.zelda-QUORNBY-1606.example.site', words), 'https://shop.[name]-[name]-1606.example.site');
  assert.equal(redactPrivate('Zeldas and Quornbyish stay as they are', words), 'Zeldas and Quornbyish stay as they are');
  assert.equal(redactPrivate('nothing to hide', []), 'nothing to hide');
  assert.equal(redactPrivate('nothing to hide', null), 'nothing to hide');
});

const words = loadPrivateWords();
test('no committed file holds a private word', { skip: !words && 'no private words list on this computer (CI or another account)' }, () => {
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean)
    .filter((f) => !/\.(png|gif|jpe?g|ico|webp|zip|exe|dll|wav|mp3|ogg|ttf|woff2?|pdf|blend|fbx|unitypackage)$/i.test(f));
  const pattern = wordPattern(words);
  const hits = files.filter((f) => {
    let text;
    try { text = readFileSync(`${root}${f}`, 'utf8'); } catch { return false; }
    pattern.lastIndex = 0;
    return pattern.test(text);
  });
  // Only the file names are shown, never the words.
  assert.deepEqual(hits, [], `committed files holding a private word: ${hits.join(', ')}`);
});
