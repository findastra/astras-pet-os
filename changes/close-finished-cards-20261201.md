# Finished handoff cards closed, the rest given a short status · 2026-12-01

Card 511 (the agent workflow fixes, phase P1 "close the books"), findings A1 and A3. The verdicts come from card 511's
triage record, `tools/agent-workflow-audit-tool/agent-workflow-triage-20261201.md` in findastra/ai-doghouse (private),
sections "Cards 221-476", "Cards 001-071", "Questions for Astra" and "Questions from the cards". Each card's merged
pull requests were checked on GitHub before its reason was written.

Only the `status:` line of 93 cards changed, and `handoffs/README.md`. Nothing else in any card.

- **Closed, done (28):** 012, 029, 031, 032, 034, 036, 040, 051, 056, 064, 067, 068, 069, 070, 071, 221, 268, 273,
  277, 278, 279, 283, 287, 305, 316, 371, 389, 464. Each says `done (closed 2026-12-01 in the agent workflow cleanup,
  card 511: ...)` with the pull requests it merged as. Cards 305 and 389 had no `status:` line (their status was a
  sentence under the title, so the PetOS connector listed them as open): the line is added as their first line.
  Cards 051 and 069 said "done when ..." merges, which the connector reads as still open; both merges happened.
- **Closed, obsolete (7):** 001, 003, 005, 008, 018, 027, 030, each with its reason.
- **Closed, only Astra's own try left (7):** 026, 053, 055, 224, 239, 257, 269: `done (closed 2026-12-01, card 511;
  left for Astra to try: ...)`.
- **Still open, with what is left in one line (16):** 002, 021, 035, 046, 048, 063, 065, 242, 249, 271, 276, 313,
  332, 343, 364, 387: `open (triaged 2026-12-01, card 511: ...)`.
- **Still open and waiting on Astra (35):** 16 cards whose work left includes her decision or step (019, 025, 041,
  043, 059, 060, 282, 285, 299, 306, 311, 320, 373, 407, 451, 461: `open (waiting on Astra: ...; triaged 2026-12-01,
  card 511 ...)`), and the 19 question cards on the 2026-12-01 deck (004, 006, 007, 009, 011, 020, 024, 044, 047,
  050, 052, 054, 057, 058, 061, 319, 321, 325, 365: `open (waiting on Astra: <question>, on the 2026-12-01 deck)`).
  The wording "waiting on Astra" is the one GitHub Aquarium's outstanding-items and the Farmer's round read.
- **Not touched:** 372 and 460 (their own chats), 476 (already current), 511 (this work's own card), 066 (its status
  already starts with "done"), 386 (not in the triage's card lists; its pull request merged on 2026-12-01), and the
  23 cards already done (010, 017, 028, 033, 038, 039, 042, 045, 049, 301, 303, 304, 309, 312, 318, 336, 338, 344,
  347, 357, 361, 369, 370).
- **handoffs/README.md:** the status table, frozen since 2026-10-21 (card 069), is replaced by a short pointer: each
  card's own first lines hold its status, and open work and its owners are listed in card 511's triage record until
  the board moves to GitHub Issues. Cards 001 to 012, 033 and 065, which only that table named, are linked in the
  pointer so `test/handoff-numbers-test-20261017.mjs` still finds every card numbered before 2026-10-22; the
  "Card numbers" section's three mentions of the old table now point there. The rest of the README is unchanged.

Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
