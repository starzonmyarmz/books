# Books

## Project
- Vite + Preact + @preact/signals
- Hand-authored CSS
- Minimal AI-generated code — prefer writing your own

## Conventions
- No semicolons
- Double quotes
- Formatted with Prettier

## Architecture

### Data flow
1. Sign in with Google OAuth → OAuth token stored in `auth.js` signal (persisted to localStorage)
2. Add a book: the `+` button in `Bookshelf` opens `shortcuts://run-shortcut?name=Add%20Book`,
   handing off to a macOS/iOS Shortcut named "Add Book" that runs entirely outside this app
   (lookup, dedupe, and appending the row are the Shortcut's problem, not the client's). The
   app has no visibility into whether the Shortcut succeeded — it just refreshes the cached
   sheet data (`clearCache` + reload) on `visibilitychange` when the user returns to the page
3. Edit an existing book (rating, genre, pages, etc.) → `BookDetail` → `sheets.js` `updateRow`

### Key modules
- `auth.js` — Google Identity Services OAuth (token client), token persisted in localStorage
- `sheets.js` — Google Sheets v4 API (getRows, updateRow); getRows responses are cached in localStorage for a week, invalidated on any update or on returning to the page after an add
- `books.js` — OpenLibrary covers (coverURL)
- `config.js` — gitignored; holds CLIENT_ID, SPREADSHEET_ID, SCOPES

### Component tree
- `SignInPage` — shown when not signed in
- `Bookshelf` — shelf grid + status/genre filters + `+` button that launches the "Add Book" Shortcut
  - `BookDetail` — full book view/edit dialog
    - `BookDetailMeta` — labeled read-only field
  - `BookCover` — renders a cover `<img>`, falling back to `MissingBook` if OpenLibrary has no cover art for that isbn (see below)
  - `MissingBook` — placeholder icon for missing covers

### State
- Module-level signals for auth: `token`, `isSignedIn`
- Component-level `useSignal()` for form fields

### Google Sheet schema (`books` tab)
isbn, title, author, openlibrary_id, pages, genre, status, date_added, date_finished, rating, notes

Status values: `want` | `read`

The Apps Script add path only writes isbn/title/author/genre/status/date_added — pages, openlibrary_id, and rating are left blank and filled in later via `BookDetail`'s edit form.

Reads use `valueRenderOption=UNFORMATTED_VALUE` — Sheets auto-detects long numeric-looking strings (13-digit isbns) and date strings, and the default formatted read returns lossy display strings (e.g. scientific notation) instead of the real value. `Bookshelf.jsx`'s `cellValue()` converts the date columns' serial numbers back to ISO strings for `<input type="date">`.

### APIs (no auth needed)
- OpenLibrary covers: `https://covers.openlibrary.org/b/isbn/{ISBN}-M.jpg`
  - Returns `200` with a 1x1 placeholder gif (not `404`) when there's no cover for that isbn — `BookCover` detects this via `naturalWidth` on load, not via response status
  - Cached by the service worker (`vite.config.js` workbox `runtimeCaching`, CacheFirst, 30 days) — only applies to a production build (`npm run build` + serve `dist`), not `vite dev`
