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
1. Sign in with Google OAuth → OAuth token stored in `auth.js` signal
2. Enter ISBN → `books.js` looks up metadata via OpenLibrary API
3. Form submit → `sheets.js` appends row to Google Sheet

### Key modules
- `auth.js` — Google Identity Services OAuth (token client)
- `sheets.js` — Google Sheets v4 API (appendRow, getRows)
- `books.js` — OpenLibrary API (lookupISBN)
- `config.js` — gitignored; holds CLIENT_ID, SPREADSHEET_ID

### Component tree
- `SignInPage` — shown when not signed in
- `Bookshelf` — main form + (future) shelf view

### State
- Module-level signals for auth: `token`, `isSignedIn`
- Component-level `useSignal()` for form fields
- `useRef()` for debounce timers

### Google Sheet schema (`books` tab)
isbn, title, author, openlibrary_id, pages, genre, status, date_added, date_finished, rating, notes

### APIs (no auth needed for reads)
- OpenLibrary: `GET https://openlibrary.org/api/books?bibkeys=ISBN:{ISBN}&format=json&jscmd=data`
- OpenLibrary covers: `https://covers.openlibrary.org/b/isbn/{ISBN}-M.jpg`

### Barcode scanning (planned)
`@zxing/browser` for EAN-13 ISBN scanning via camera.
