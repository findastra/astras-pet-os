# rgb-experimenter: the spiral rainbow kind · 2026-12-07

Light Hive with OpenRGB 1.10.0 (rgbee#43, from the K65 keyboard chat) adds a `spiral-rainbow` kind to the
experimenter: a rainbow turning around the middle, one turn per period, with the colors ignored. Astra asked that chat on
2026-12-07 to keep the keyboard's rainbow in the experimenter, and the server's "Spiral Rainbow (like iCUE)" ready-made
look uses it.

The page didn't know the kind. A look of that kind would show another kind in its menu and the wrong preview, and
saving it from the page could change its kind. Now `apps/rgbee-rgb-experimenter-20261130.html`:

- offers "Spiral rainbow" in the kind menu, after "Rainbow wave";
- draws it in the previews with the server's own formula, and shows the rainbow swatch for it;
- names it in "The kinds".

`test/rgbee-experimenter-types-test-20261207.mjs` checks that every kind the page offers has its own drawing, and that
the spiral turns the way the server draws it.

It lands with the 1.10.1 install (rgbee#43): the installed 1.9.0 doesn't know the kind.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-07.
