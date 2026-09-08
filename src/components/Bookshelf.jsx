import { useSignal, useSignalEffect } from "@preact/signals"
import { getRows, clearCache } from "../sheets.js"
import { Plus } from "lucide-preact"

import { BookDetail } from "./BookDetail.jsx"
import { BookCover } from "./BookCover.jsx"
import { coverURL } from "../books.js"
import { CATEGORIES } from "../genres.js"

const DATE_FIELDS = new Set(["date_added", "date_finished"])

// Sheets stores dates as a serial number (days since 1899-12-30) once
// USER_ENTERED parses our ISO string; UNFORMATTED_VALUE reads give us that
// serial back instead of formatted text, so convert it to ISO for <input type="date">.
function cellValue(header, raw) {
  if (DATE_FIELDS.has(header) && typeof raw === "number") {
    return new Date(Math.round((raw - 25569) * 86400000))
      .toISOString()
      .split("T")[0]
  }
  return raw
}

export function Bookshelf() {
  const rows = useSignal(null)
  const page = useSignal("shelf")
  const filterStatus = useSignal("read")
  const filterGenre = useSignal("")
  const selectedBook = useSignal(null)

  function loadRows() {
    return getRows("books")
      .then((data) => {
        const values = data.values

        if (!values || values.length < 2) {
          rows.value = []
          return
        }

        const headers = values[0]

        rows.value = values.slice(1).map((row, i) => ({
          ...Object.fromEntries(
            headers.map((h, j) => [h, cellValue(h, row[j] ?? "")]),
          ),
          _rowIndex: i + 2,
        }))
      })
      .catch(() => {})
  }

  useSignalEffect(loadRows)

  // Adding a book happens in the Shortcuts app, outside this page, so refresh
  // when the user comes back — we have no other signal that a book was added.
  useSignalEffect(() => {
    function onVisible() {
      if (document.visibilityState !== "visible") return
      clearCache("books")
      loadRows()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => document.removeEventListener("visibilitychange", onVisible)
  })

  return (
    <main id={page}>
      <header>
        <h1>My Bookshelf</h1>

        <button
          class="btn"
          id="add-book-button"
          onClick={() => {
            location.href = "shortcuts://run-shortcut?name=Add%20Book"
          }}
        >
          <Plus />
        </button>

        <div id="filters">
          {page.value === "shelf" && (
            <>
              <select
                value={filterStatus.value}
                onChange={(e) => (filterStatus.value = e.target.value)}
              >
                <button>
                  <selectedcontent></selectedcontent>
                </button>

                <option value="read">Read</option>
                <option value="want">Want to Read</option>
              </select>

              <select
                value={filterGenre.value}
                onChange={(e) => (filterGenre.value = e.target.value)}
              >
                <option value="">Any genre</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      </header>

      {page.value === "detail" && selectedBook.value && (
        <BookDetail
          book={selectedBook.value}
          onClose={() => {
            page.value = "shelf"
            selectedBook.value = null
          }}
          onSave={(updated) => {
            selectedBook.value = updated
            rows.value = rows.value.map((b) =>
              b._rowIndex === updated._rowIndex ? updated : b,
            )
          }}
        />
      )}

      {page.value === "shelf" && (
        <section class="bookshelf">
          {rows.value ? (
            <>
              {rows.value.map((book, i) => {
                const hidden =
                  (filterStatus.value && book.status !== filterStatus.value) ||
                  (filterGenre.value && book.genre !== filterGenre.value)
                return (
                  <button
                    key={i}
                    class="bookshelf-book"
                    hidden={hidden}
                    onClick={() => {
                      const img = new Image()
                      img.src = coverURL(book.isbn, "L")
                      page.value = "detail"
                      selectedBook.value = book
                    }}
                  >
                    <BookCover
                      isbn={book.isbn}
                      title={book.title}
                      klass="bookshelf-cover"
                    />
                    <div class="bookshelf-title">{book.title}</div>
                    <div class="bookshelf-author">{book.author}</div>
                  </button>
                )
              })}
            </>
          ) : (
            <p>Loading books…</p>
          )}
        </section>
      )}
    </main>
  )
}
