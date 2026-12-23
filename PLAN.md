# Plan and progress

Single source of truth for what is done and what is next. Update it in the same piece of work
that changes it: tick the box, add what you learned, keep "Next up" current.

Last updated: 2026-12-23 (Save Room look built into the app)

## Goal

Review a translation next to its source and fix the translation, on a laptop or an iPad.

## Next up

Live at https://hery21.github.io/compare-documents-webapp/ since 2026-12-23. Every push to `main`
tests, builds and publishes it, so ask the owner before pushing.

1. The live page opens on the owner's iPad 3 (iOS 9.3.6) and the file picker now opens, Google Drive
   included. The "helper application" error came from the iPad itself. Not yet confirmed there: a
   whole import, editing, and copying the full translation out with Export.
2. Owner: check that https://api.github.com/zen opens on the iPad 3. Then push, create the private
   repository and a fine-grained key (that repository only, Contents: read and write), and connect.
3. Work through the real iPad checks under "Get it onto the iPad".

## Decisions

- A real file picker lies over each Import button. Do not open a hidden one by script: the owner's
  Safari ignored it. An empty side shows one Import button; the one by the name appears after import.
- File pickers have no `accept` filter: Safari ignores file endings but obeys types, so the old
  filter probably allowed only pictures. The app checks the kind itself after picking.
- Folder: documents can live in a separate **private** GitHub repository, chosen by the owner so the
  iPad 3 can save. Every Save is a commit. The app checks that the repository is private before each
  listing and save, and never overwrites a version it did not open. The version list is GitHub's own.
- Must run on an iPad 3 (32-bit, iOS 9.3.6) and on modern machines: two builds from one source.
- Look: "Save Room, lived in" (`docs/mockups/concepts.html`), chosen by the owner after a crowded and
  a too simple version. Detail stays on the page frames and the shelf, none near the text. The lamp
  is the theme switch. It replaced the Y2K diary look.
- Pixel lettering is drawn from a small built-in font (space to z). Names with other letters, such
  as accents, are shown in the normal font.

- Source pane is read-only and accepts PDF, DOCX, HTML, Markdown and TXT.
- Translation pane edits HTML (preview and code), Markdown and TXT (code). No DOCX editing:
  saving it back from a browser loses formatting.
- HTML stays the translation's format. Preview edits rewrite only the edited block.
- Format runs only on request, never automatically.
- Everything runs in the browser. No backend of our own; Folder talks to GitHub directly.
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
- [x] Save Room look: pixel letters and sprites, shelf with status, lamp and Export
- [x] Light and dark theme: follows the device until chosen, then remembered
- [x] Colour-coded code on both builds (CodeMirror 6, and 5 for iOS 9), one palette in styles.css
- [x] Buttons say Import instead of Open
- [x] UI redesign: a header per side, empty states, save state, missing picture notice

## To do

### 1. Get it onto the iPad

- [x] Choose hosting: GitHub Pages
- [x] Deploy workflow (`.github/workflows/pages.yml`)
- [x] Create the repository and push
- [x] Enable Pages and confirm the page loads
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

- [x] Add to Home Screen, which opens full screen
- [ ] Offline use
- [x] Sync between devices (Folder)

## Known issues

- Folder was tested only against a stand-in for GitHub, not the real service or a real iPad.
- The Folder access key is kept in the browser's storage, readable by any page on the same
  `github.io` address. Use a key limited to the one repository, with an expiry date.
- Documents look the same in both themes, so the preview stays true. Only the room and code change.
- `npm run build` takes about 80 seconds, nearly all of it transpiling for iOS 9. Use `npm run dev`
  for quick checks of the modern version.

- **iPad 3 and GitHub Pages:** the certificate problem expected on iOS 9 did not stop the owner.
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
