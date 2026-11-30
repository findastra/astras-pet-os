# Pet Art and Size Update

By Astra. Implementation: OpenAI Codex, 2026-11-28.

Astra requested smaller pets in her highlighted desktop group, a male Friendly Farmer like the Pet Police Officer, a complete Pole Puff redesign, and equal canvas sizes.

State: READY_FOR_REVIEW. Implementer: Codex pet-art-size-20261128. Reviewer: art_review (read-only); no implementation blocker found. Astra's visual acceptance and merge are pending.
Writable scope: new dated farmer and pole-puff desktop art; scripts/pet-size-20261023.mjs; the size switch in scripts/desktop-pets-20261011.cs; focused art validation; a dated review gallery; generated art and pages through the existing build; this note and the PR handoff.

Plan: preserve the 256 by 256 transparent frame standard; reduce the 13 highlighted nonhuman pets to 80% of their former desktop dimensions; retain the Farmer's existing scale. Generate two nine-expression sheets with the built-in image tool. Preserve other faces, shared mood symbols, original Storage Stoat, Data Chip and private art. Show before/after at actual desktop size and nine moods on equal squares. Validate the art, existing page/desktop scale contract, build and registry; obtain independent review. No live merge or desktop restart before Astra approves the completed proposal.

Delivered: both source sheets, exact prompts and provenance, 18 sliced frames, generated shared moods/icons/stable paths, matching desktop/page size metadata, and docs/pet-art-review-20261128.html. Existing art remains. All 756 newest desktop frames were already 256-square; no unrelated artwork was rewritten.

Validation: build and registry check pass; focused art/gutter/page/draft/symbol suite 51/51 pass; Windows candidate compiles and native self-test passes. The native desktop preview and all 18 new expressions with and without symbols were inspected. Independent reviewer confirmed the scale contract, frame selection, unchanged unrelated artwork and exact shared-symbol composition. Full Windows suite: 572 tests, 544 pass, 12 fail, 16 skipped. Failures are outside edited art/sizing code (existing skills/developer-word/installer assertions, Windows installer behavior and Mine Mole module paths); baseline comparison recorded in the handoff. No live install, restart or merge.
