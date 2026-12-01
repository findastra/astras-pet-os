// Astra, 2026-11-30: "you should not be able to open anything on another page, so get rid of all of that too" and
// "Get rid of EVERYWHERE it says 'Open it in full screen'". No pet program page has an Open it or Open it full screen
// that leaves the page (GitHub, a website, a device's page, a new tab).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(import.meta.dirname, '..', 'apps', 'pet-programs');
const pages = fs.readdirSync(dir).filter((f) => f.endsWith('.html'));

test('no Open it leaves a pet program page', () => {
  for (const f of pages) {
    const html = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.ok(!/Open it full screen/.test(html), `${f} still says "Open it full screen"`);
    const away = html.match(/<a [^>]*href="(?:https?:)?\/\/[^"]*"[^>]*>\s*Open it\s*</g) || [];
    assert.deepEqual(away, [], `${f} has an Open it that leaves the page`);
    const tab = html.match(/<a [^>]*target="_blank"[^>]*>\s*(?:Open it|Use it below)\s*</g) || [];
    assert.deepEqual(tab, [], `${f} has an Open it in a new tab`);
  }
});
