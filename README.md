# Compare Document

Review a translation next to its source and fix it in the browser, on a laptop or an iPad.

| Pane        | Formats                                    |
| ----------- | ------------------------------------------ |
| Source      | PDF, DOCX, HTML, Markdown, TXT (read-only) |
| Translation | HTML, Markdown, TXT                        |

## Use

1. **Import** the original on the left and your translation on the right. Select the translation's
   pictures together with it, or use **Add pictures** afterwards.
2. HTML: tap text in **Preview** to fix wording. Use **Code** for structure, then **Format**.
3. **Export** to download the corrected file.

Edits autosave in the browser, but Safari may clear that storage after about a week without a
visit, so export when you finish. Images and the source file must be reopened after a reload.

## Folder: save to GitHub

**Folder** opens documents from a private GitHub repository, and **Export** becomes **Save**: each
save is a commit. Pictures in the repository are found by file name.

1. Create a **private** repository and upload the documents. The app refuses a public one.
2. On GitHub, open Settings, Developer settings, Fine-grained tokens. Create a token for only that
   repository with the permission Contents: read and write.
3. In the app, tap **Folder** and enter the repository and the token. They stay on that device.

If a file changed elsewhere since you opened it, Save stops instead of overwriting it.

## Old iPads (iOS 9)

`npm run build` also makes a second build for Safari 9, which newer browsers never load. There, the
code view uses an older editor, PDFs use an older viewer, and **Export** shows the text to copy,
because that Safari cannot save files. See PLAN.md for what is still unverified.

## Develop

```sh
npm install
npm run dev     # local server
npm test        # unit tests (core logic)
npm run lint    # ESLint and Prettier check
npm run build   # static site in dist/, can be hosted anywhere
```
