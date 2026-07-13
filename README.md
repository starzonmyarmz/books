# Books

A minimal personal book tracker. Add books to a Google Sheet by scanning a barcode or entering an ISBN — metadata and cover art auto-fill from OpenLibrary.

## Setup

```bash
npm install
```

Create `src/config.js` from the template:

```bash
cp src/config.example.js src/config.js
```

Then fill in your values:

| Variable | Where to get it |
|---|---|
| `CLIENT_ID` | [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials → OAuth 2.0 Client ID (Web application). Add `http://localhost:5173` to Authorized JavaScript origins. |
| `SPREADSHEET_ID` | Create a Google Sheet, copy the ID from the URL (`https://docs.google.com/spreadsheets/d/{ID}/edit`). Must have a tab named `books`. |

The Sheet's `books` tab expects columns: isbn, title, author, openlibrary_id, pages, genre, status, date_added, date_finished, rating, notes.

Status values: `want` | `read`

## Run

```bash
npm run dev
```

Sign in with Google. On mobile you'll get a camera barcode scanner; on desktop, manual ISBN entry. Either way, the rest fills itself in from OpenLibrary.

## Stack

Vite + Preact + @preact/signals, hand-authored CSS, Google Sheets as database, OpenLibrary for metadata/covers. Ships as an installable PWA with cover images cached by the service worker.
