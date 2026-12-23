# Plan and progress

Single source of truth for what is done and what is next. Update it in the same piece of work
that changes it: tick the box, add what you learned, keep "Next up" current.

Last updated: 2026-12-23 (theme toggle, coloured code, Import buttons)

## Goal

Review a translation next to its source and fix the translation, on a laptop or an iPad.

## Next up

Pushed to https://github.com/Hery21/compare-documents-webapp. Tests, lint and build pass in
GitHub Actions; the deploy step failed because Pages was not yet enabled.

1. Owner: repository Settings, Pages, Source: "GitHub Actions".
2. Push `main` (or re-run the workflow) and check https://hery21.github.io/compare-documents-webapp/
3. Test on the iPad.

The UI redesign is committed locally and not pushed: the owner reviews it first. A prompt for a
sample design from another session is in `docs/design-prompt.md`; compare that sample with the
current UI and adopt what is better.

## Design in progress

The owner's style is Soft Pixel Nostalgia. From four concepts in `docs/mockups/concepts.html` they
liked **Save Room** but found it too crowded, then found "Save Room, calmer" too simple. "Save Room,
lived in" is the middle version awaiting approval: detail on the shelf and page frames, none near the
text. The code view, missing pictures notice and portrait layout are not drawn yet. The app itself still has the earlier Y2K look.

## Decisions

- Must run on an iPad 3 (32-bit, iOS 9.3.6) and on modern machines: two builds from one source.
- Look: Y2K, in the spirit of NewJeans, with original motifs. Based on the owner's sample mockup.

- Source pane is read-only and accepts PDF, DOCX, HTML, Markdown and TXT.
- Translation pane edits HTML (preview and code), Markdown and TXT (code). No DOCX editing:
  saving it back from a browser loses formatting.
- HTML stays the translation's format. Preview edits rewrite only the edited block.
- Format runs only on request, never automatically.
- Everything runs in the browser. No backend until syncing by file becomes a nuisance.
- Source and translation scroll independently; no paragraph-by-paragraph alignment.

## Done

- [x] Project setup: Vite, ESLint, Prettier, `node --test`
- [x] Side-by-side layout, tabs on narrow screens
- [x] Source viewers (PDF, DOCX, HTML, Markdown, TXT)
- [x] Editable HTML preview, code view, Format, lint
- [x] Autosave, export, picking images together with the translation
- [x] Scripts in opened documents are blocked
- [x] README
- [x] Old Safari build, checked by `scripts/finish-legacy.mjs`
- [x] Y2K look
- [x] Light and dark theme: follows the device until chosen, then remembered
- [x] Colour-coded code on both builds (CodeMirror 6, and 5 for iOS 9), one palette in styles.css
- [x] Buttons say Import instead of Open
- [x] UI redesign: a header per side, empty states, save state, missing picture notice

## To do

### 1. Get it onto the iPad

- [x] Choose hosting: GitHub Pages
- [x] Deploy workflow (`.github/workflows/pages.yml`)
- [x] Create the repository and push
- [ ] Enable Pages and confirm the page loads
- [ ] Test on the real iPad: opening files from Files, typing in the preview, Export,
      portrait and landscape, a large PDF

### 2. Verify what is untested

- [ ] PDF viewer with a real document (only a blank two-page file so far)
- [ ] DOCX viewer: compare against the original for missing or reordered text
- [ ] Export saves a file (only its contents were checked)

### 3. Comfort while reviewing

- [ ] Keep the scroll position when switching between Preview and Code
- [ ] Keep undo history when switching views
- [ ] Remember the source file and images after a reload (likely IndexedDB)
- [ ] "Link this spot": jump between a source page and a place in the translation
- [ ] Highlight what changed since the file was opened

### 4. Later, only if needed

- [ ] Add to Home Screen and offline use
- [ ] Sync between devices (needs login and storage)

## Known issues

- The dark theme dims documents but keeps their own colours, so the preview stays true.
- `npm run build` takes about 80 seconds, nearly all of it transpiling for iOS 9. Use `npm run dev`
  for quick checks of the modern version.

- **iPad 3 and GitHub Pages:** the site's certificate chains to ISRG Root X1, which iOS 9 does not
  trust. Options: install that root certificate on the iPad (owner's decision), or another host.
- **Nothing is verified on a real iOS 9 device.** The old build was run in a current browser with
  newer features removed. Unknown: whether its file picker offers `.html`, `.pdf` or `.docx`.
- iOS 9 cannot save files; Export offers the text for copying. A whole book may be awkward to copy.
- The old PDF viewer (pdf.js 2.0.943) has a known code execution flaw; `isEvalSupported: false` is
  the mitigation. Open only PDFs you trust on the old iPad.

- The translation file has an unclosed `<div class="book">` (line 689), so Format refuses it.
  The fix is `</div>` before `</body>`; it is the owner's document, so ask before editing it.
- Its images live in `images/compressed/`, which is not in this folder.
- The page scripts (`src/main.js`, `src/viewers/`, `src/editor/`) have no automated tests.
- The main JavaScript bundle is about 1.2 MB; split it if loading on the iPad is slow.
- `npm audit`: moderate advisories under `htmlhint`, apparently from its command-line tool.
