# v0.4.0-beta is published (2026-12-05)

Astra, 2026-12-03, answer 11 of the 2026-12-01 deck ("all recommended"): publish v0.4.0-beta after one test install
from the zip in a scratch folder (cards 050, 060 and 325). It waited for #540, so her legal name never reaches a release
asset (finding K5).

- [v0.4.0-beta](https://github.com/findastra/astras-pet-os/releases/tag/v0.4.0-beta) is the Latest release, made from
  `main` at `a2b0433d` with `node scripts/installer-zip-20261018.mjs v0.4.0-beta`: `astras-pet-os-installer.zip`,
  531,241,473 bytes, SHA-256 `ac884e72011bab2f1f34c98f49e4985237700812f302d1ef3627eb6ef6e8af71` (also in the release
  notes). 84 pets to choose from (v0.3.0-beta had 37).
- Checked before publishing: `npm test` on that commit (634 tests, 618 pass, 0 fail, 16 skipped); one test install from
  the zip into scratch folders on Windows 11 (`-ListPets` 84 pets; `-Farm Scratch` with four pets plus the one they need,
  built from source, the pets load, nothing running afterwards, nothing set to start with Windows); every unzipped file
  scanned for the private words, the Windows user name in a path and iCloud addresses (6,035 files, none).
- Checked after: the download from `releases/latest/download/astras-pet-os-installer.zip` into a new empty folder is byte
  for byte the upload (same SHA-256, `fc /b` finds no differences), and its `-ListPets` lists 84 pets.
- INSTALL.md says the zip is about 530 MB (it said about 100 MB; every pet's pictures and moods are inside now).
- Cards 325 and 050 are done; card 060 still waits on Astra's review of the developer names.

Claude Opus 5.5 (`claude-opus-5-5`), the third card 511 chat (finding: the release step of card 511's Next list).
