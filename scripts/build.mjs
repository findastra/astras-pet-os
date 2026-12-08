// npm run build. Everything that is generated from pets.json and the pets' sheets:
//
//   art/frames/<id>/<mood>.png   each pet's nine moods, 256px, transparent  (build-frames.mjs)
//   art/frames/index.json        what was built, and which pets are still placeholders
//   art/moods/<folder>/<mood>.png  each desktop-art pet's moods with the shared mood stickers (build-mood-stickers-20261024.mjs)
//   art/icons/<id>-YYYYMMDD.png  every pet's 96px icon, from the calm picture its page shows, and the record of what each
//                                was made from, art/icons/icon-sources-20261120.json (make-icons-20261012.mjs)
//   art/latest/                  every dated picture at a name that never changes, the newest drawing (one-picture-home-20261024.mjs)
//   ROSTER.md                    the running list of who lives here
//   README.md                    the pet table between the pets:start / pets:end markers, and the pet stages chart
//                                between stages:start / stages:end (pet-stages-20261102.mjs)
//   art/roster.png               every pet in every mood on one labelled sheet
//   RELATIONS.md, MOOD-KEY.md   how the pets relate, and what each mood means for each pet (relations-20261009.mjs)
//   system-map-20261012.html       the 3D map of Astra's PetOS, from pets.json, pet-programs.json and system-map.json (system-map-20261012.mjs)
//   PROTECTION-RINGS.md          the rings and grants tables, from system-map.json (system-map-20261012.mjs)
//   apps/pet-programs/           a pet program page for every registered and pipeline pet (pet-program-pages-20261018.mjs)
//   markdown-pets/               every pet as one Markdown file, for computers that cannot install (markdown-pets-20261019.mjs)
//   pet-teams/                   several Markdown pets that work together, as one folder to give someone (pet-teams-20261120.mjs)
//   apps/developer-words-20261019.js  developer mode's words for every page: agents and control hubs (developer-words-20261019.mjs)
//   build-info-20261208.json     the build stamp: version, commit and day, written when package.json's version changes;
//                                the installer, Startup Star and the pet chat helper read it (build-info-20261208.mjs)
//
// This replaces build-art.mjs, which drew the original 32x32 pets by hand.
// Generating new art is separate and costs money: see generate-pets.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { buildPetProgramsPage } from './pet-programs-20261014.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildFrames } from './build-frames.mjs';
import { buildMoodStickers } from './build-mood-stickers-20261024.mjs';
import { buildIcons } from './make-icons-20261012.mjs';
import { buildLatestArt } from './one-picture-home-20261024.mjs';
import { buildRoster } from './roster.mjs';
import { applyTable } from './lib.mjs';
import { MOODS } from './sheet-to-sprites.mjs';
import { buildRelations, buildMoodKey } from './relations-20261009.mjs';
import { buildSystemMap, readSystemMapSources, applyAccessDoc, applyPartsDoc, SYSTEM_MAP } from './system-map-20261012.mjs';
import { redactData, assertPublic } from './public-safety-20261014.mjs';
import { writePetProgramPages } from './pet-program-pages-20261018.mjs';
import { writeMarkdownPets } from './markdown-pets-20261019.mjs';
import { writePetTeams } from './pet-teams-20261120.mjs';
import { writeDeveloperWords } from './developer-words-20261019.mjs';
import { applyStages } from './pet-stages-20261102.mjs';
import { writeDraftList } from './prepare-desktop-drafts-20261011.mjs';
import { writeBuildInfo, buildLine, BUILD_INFO } from './build-info-20261208.mjs';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));

// The build stamp (Astra, 2026-12-08, #623 part B): a new version in package.json is a new build.
{ const { info, written } = writeBuildInfo('.');
  if (written) console.log(`Build stamp: ${buildLine(info)} in ${BUILD_INFO}.`); }

const metadataOnly = process.argv.includes('--metadata-only');
// The desktop pets' draft list: every pet on the Friendly Farmer's list (Astra, 2026-11-27: "make sure all 85 or so
// are showing"), first, so everything below reads the same pets. Written again after the pages, so a new pet's two
// clicks open the page this build makes for it.
writeDraftList();
const { index, missing } = metadataOnly
  ? { index: JSON.parse(readFileSync('art/frames/index.json', 'utf8')), missing: [] }
  : buildFrames({ log: () => {} });
// The desktop-art pets' moods with the same shared mood stickers, for the pet program pages (2026-10-24).
if (!metadataOnly) buildMoodStickers('.');
// Every pet's icon from the calm picture its page shows, before anything reads art/icons (Astra, 2026-11-20: icons for
// all pets are the Farmer's job; they went stale while this ran by hand).
if (!metadataOnly) buildIcons('.');
// Every picture's address that never changes (Astra, 2026-10-24). It only copies files, so it runs on every build.
buildLatestArt('.');
const registry = JSON.parse(readFileSync('pets.json', 'utf8'));

const data = {
  frames: Object.fromEntries(Object.entries(index.pets).map(([id, p]) => [id, p.frames])),
  placeholders: Object.entries(index.pets).filter(([, p]) => p.placeholder).map(([id]) => id),
};
// Public pages never show operational details (scripts/public-safety-20261014.mjs): addresses, ports and personal
// paths in the data become plain descriptions, and a secret stops the build. (The old pets page's data file was removed
// with the hub, Astra 2026-10-18.)
const redacted = [];
const names = Object.fromEntries([
  ...(registry.pets || []).map((p) => [p.art, p.pet]),
  ...(registry.mascots || []).map((m) => [m.art, m.name]),
]);
writeFileSync('ROSTER.md', buildRoster(registry, MOODS, names, data.frames));
writeFileSync('RELATIONS.md', buildRelations(registry));
writeFileSync('MOOD-KEY.md', buildMoodKey(registry));
writeFileSync('PET-PROGRAMS.md', buildPetProgramsPage(JSON.parse(readFileSync('pet-programs.json', 'utf8')), { registry })); // every pet program and its mini-descriptor (2026-10-14)
{ const { extra, template, icons, programs } = readSystemMapSources();
  const map = buildSystemMap(redactData(registry, 'pets.json', redacted), redactData(extra, 'system-map.json', redacted), template, icons, programs);
  writeFileSync(SYSTEM_MAP.output, assertPublic(map, SYSTEM_MAP.output));
  // The rings and grants in PROTECTION-RINGS.md come from the same data as the map (Astra, 2026-10-17).
  const doc = readFileSync(SYSTEM_MAP.doc, 'utf8'), nextDoc = applyAccessDoc(doc, extra);
  if (nextDoc !== doc) writeFileSync(SYSTEM_MAP.doc, nextDoc);
  // Every native program, tool and trick, and the third-party programs, as one table on GitHub (Astra, 2026-10-19).
  const parts = readFileSync(SYSTEM_MAP.parts, 'utf8');
  const nextParts = assertPublic(applyPartsDoc(parts, redactData(registry, 'pets.json', []), redactData(extra, 'system-map.json', []), programs), SYSTEM_MAP.parts);
  if (nextParts !== parts) writeFileSync(SYSTEM_MAP.parts, nextParts); }
// Developer mode's words, which every page loads (Astra, 2026-10-19: "the agent and the agent control hub").
{ const words = writeDeveloperWords('.');
  if (words.missing.length) console.log(`Developer mode: no developer name yet for ${words.missing.join(', ')} (developer-words-20261019.json); they keep their farm names.`); }
// Every pet's pet program page, from the same sources as the map (the Friendly Farmer's pet program spawner, 2026-10-18).
writePetProgramPages('.');
writeDraftList();
// The same pets as Markdown, for locked-down computers that take only .md files (Astra, 2026-10-19).
writeMarkdownPets('.');
// Pet teams: several Markdown pets that work together, in one folder to give someone (Astra, 2026-11-20).
writePetTeams('.');
for (const { path, kind } of redacted) console.log(`Public safety: left out a ${kind} at ${path}; keep it on this PC (docs/local-services-20261014.md).`);

const readme = readFileSync('README.md', 'utf8');
// The pet stages chart, from each pet program's stage (Astra, 2026-11-02).
const nextReadme = applyStages(applyTable(readme, registry), JSON.parse(readFileSync('pet-programs.json', 'utf8')).programs, registry);
if (nextReadme !== readme) writeFileSync('README.md', nextReadme);

if (!metadataOnly) execFileSync(process.execPath, ['scripts/frames-sheet.mjs', '--thumb', '96'], { stdio: 'ignore' });

const placeholders = data.placeholders;
console.log(metadataOnly
  ? `Updated registry and docs for ${registry.pets.length} pets using existing ${index.size}px frames.`
  : `Built ${Object.keys(index.pets).length} pets x ${MOODS.length} moods at ${index.size}px: frames, ROSTER.md, README table, art/roster.png.`);
if (placeholders.length) console.log(`Placeholder art (regenerate when you can): ${placeholders.join(', ')}`);
if (missing.length) { console.error(`No art at all for: ${missing.join(', ')}`); process.exit(1); }
