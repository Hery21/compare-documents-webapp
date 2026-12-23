# Prompt for a sample design

Paste everything below into another session.

---

Design a sample UI for a web app I use to proofread a book translation. Give me one
self-contained HTML file (a clickable static mockup, no build step, no external assets).
Do not build real file handling.

**Who and what.** One translator, mostly on an iPad with touch, sometimes on a laptop. They read
the original on one side (read-only: PDF, Word, HTML) and fix their translation on the other
(HTML). Sessions are long, so it must be easy on the eyes, and the two documents should get
almost all of the screen.

**Screens to show**, with a switcher to move between them:

1. Nothing opened yet: each side tells me what to open and lets me open it.
2. Both open, landscape (1180x820): side by side, editing text directly on the formatted page.
3. Both open, portrait (820x1180): one side at a time, quick switching.
4. Code view of the translation, with a Format button and a list of markup problems.
5. Unexported changes, and pictures missing from the translation with a way to add them.

**Actions:** open source, open translation, switch Preview and Code, Format (code view only),
Export the corrected file. Edits autosave in the browser, but exporting is what produces the file,
so it must be obvious when there is something not yet exported.

**Constraints.** Touch targets at least 44px, visible keyboard focus, WCAG AA contrast, system
fonts, text in inputs at least 16px. Use invented sample text in English and Indonesian.

**What I don't want:** the generic AI look. No gradients, glassmorphism, purple accents, cream with
terracotta, card grids, all-caps eyebrow labels, emoji icons, or decorative animation. No features
beyond the list above. Make it feel like a quiet, well-made reading tool.

Before writing code, give me the palette, type and layout in a few lines, say what would make it
look like every other app, and change that.
