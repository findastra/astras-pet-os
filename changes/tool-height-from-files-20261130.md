# Tool boxes fit their tools on pages opened from a file (2026-11-30)

Astra, 2026-11-30, on Light Hive's dbd-sync box opened from file:///: "got rid of scroll but now some are missing".
Chrome gives a file page's messages the origin "file://" while a file URL's origin reads "null", so the pet program page
never accepted its tool's height: the box scrolled inside, and once dbd-sync hid its scroll bar the last rows were cut
off. Files are now matched as files (the message must still come from that frame's own window).

Claude Opus 5.5 (claude-opus-5-5), 2026-11-30.
