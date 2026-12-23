# Working on this project

Read [PLAN.md](PLAN.md) first: it holds the progress, decisions and next step. Keep it current.

## Conventions

- Ponytail principle: build only what is needed; prefer the platform, then an installed
  dependency, then the least code.
- TDD: write the failing test first. Commit it as `test:`, then the code as `feat:` or `fix:`.
- Commit all work, one concern per commit: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`.
- The app must run on iOS 9 Safari (iPad 3): no flex `gap` or grid, and check newer browser APIs.
- Look: Save Room, a quiet pixel room (see `src/styles.css`, `src/pixels/`). Keep decoration on the
  frames and the shelf, never near the text. Original motifs only, no band logos or characters.
- Before committing: `npm test` and `npm run lint`.
- The documents in the project root are personal. Never commit or publish them.
