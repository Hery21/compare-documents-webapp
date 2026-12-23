# Plan and progress

Single source of truth for what is done and what is next. Update it in the same piece of work
that changes it: tick the box, add what you learned, keep "Next up" current.

Last updated: 2026-12-23 (UI redesign)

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

## Decisions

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

- The translation file has an unclosed `<div class="book">` (line 689), so Format refuses it.
  The fix is `</div>` before `</body>`; it is the owner's document, so ask before editing it.
- Its images live in `images/compressed/`, which is not in this folder.
- The page scripts (`src/main.js`, `src/viewers/`, `src/editor/`) have no automated tests.
- The main JavaScript bundle is about 1.2 MB; split it if loading on the iPad is slow.
- `npm audit`: moderate advisories under `htmlhint`, apparently from its command-line tool.
