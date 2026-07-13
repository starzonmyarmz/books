import { useSignal } from "@preact/signals"
import { useRef } from "preact/hooks"

import { MissingBook } from "./MissingBook.jsx"
import { BarcodeScanner } from "./BarcodeScanner.jsx"

import { appendRow } from "../sheets.js"
import { coverURL, lookupISBN } from "../books.js"

// step: "scan" | "found" | "notfound" | "manual"

const isMobile = /Android|iPhone|iPod/i.test(navigator.userAgent)

export function BookForm({ onClose }) {
  const step = useSignal(isMobile ? "scan" : "manual")
  const isbnInput = useSignal("")
  const loading = useSignal(false)
  const lookupError = useSignal(null)
  const lookupTimer = useRef(null)

  // book fields
  const scannedISBN = useSignal("")
  const title = useSignal("")
  const author = useSignal("")
  const pages = useSignal("")
  const genre = useSignal("")
  const googleId = useSignal("")
  const status = useSignal("want")
  const rating = useSignal("")

  async function doLookup(raw) {
    const clean = raw.replace(/[^0-9X]/gi, "")
    if (clean.length < 10) return

    loading.value = true
    lookupError.value = null

    try {
      const book = await lookupISBN(clean)
      scannedISBN.value = clean

      if (book) {
        title.value = book.title
        author.value = book.authors
        pages.value = book.pages
        genre.value = book.genre
        googleId.value = book.google_id
        if (book.google_id) {
          new Image().src = coverURL(book.google_id, 2)
        }
        step.value = "found"
      } else {
        title.value = ""
        author.value = ""
        pages.value = ""
        genre.value = ""
        googleId.value = ""
        step.value = "notfound"
      }
    } catch {
      lookupError.value = "Lookup failed. Try again."
    } finally {
      loading.value = false
    }
  }

  function handleISBNInput(e) {
    isbnInput.value = e.currentTarget.value
    if (lookupTimer.current) clearTimeout(lookupTimer.current)
    lookupTimer.current = setTimeout(() => {
      const raw = isbnInput.value.trim()
      if (raw) doLookup(raw)
    }, 600)
  }

  function handleISBNBlur() {
    if (lookupTimer.current) {
      clearTimeout(lookupTimer.current)
      lookupTimer.current = null
    }
    const raw = isbnInput.value.trim()
    if (raw) doLookup(raw)
  }

  function handleBarcodeScan(isbn) {
    isbnInput.value = isbn
    doLookup(isbn)
  }

  function goManual() {
    title.value = ""
    author.value = ""
    pages.value = ""
    genre.value = ""
    googleId.value = ""
    rating.value = ""
    status.value = "want"
    step.value = "manual"
  }

  function goScan() {
    isbnInput.value = ""
    lookupError.value = null
    step.value = "scan"
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const now = new Date().toISOString().split("T")[0]
      await appendRow("books", {
        isbn: scannedISBN.value,
        title: title.value,
        author: author.value,
        google_id: googleId.value,
        pages: pages.value,
        genre: genre.value,
        status: status.value,
        date_added: now,
        date_finished: "",
        rating: rating.value || "",
        notes: "",
      })
      onClose()
    } catch (err) {
      alert("Failed to save: " + err.message)
    }
  }

  return (
    <dialog open class="bookform">
      {step.value === "scan" && (
        <div class="bookform-content bookform-scan">
          <h2>Add a Book</h2>

          <BarcodeScanner onDetected={handleBarcodeScan} />

          <p class="bookform-or">or enter ISBN manually</p>

          <div class="field">
            <input
              type="text"
              value={isbnInput}
              onInput={handleISBNInput}
              onBlur={handleISBNBlur}
              placeholder="978…"
              inputmode="numeric"
            />
          </div>

          {loading.value && <p class="hint">Looking up…</p>}
          {lookupError.value && (
            <p class="hint hint-error">{lookupError.value}</p>
          )}

          <div class="field-actions">
            <button class="btn" type="button" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {step.value === "notfound" && (
        <div class="bookform-content bookform-notfound">
          <MissingBook />
          <div class="bookform-info">
            <h2>Book not found</h2>
            <p class="hint">No results for ISBN {scannedISBN.value}</p>
            <div class="field-actions">
              <button class="btn" type="button" onClick={goManual}>
                Add manually
              </button>
              <button class="btn" type="button" onClick={goScan}>
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {(step.value === "found" || step.value === "manual") && (
        <form class="bookform-content" onSubmit={handleSubmit}>
          {googleId.value ? (
            <img
              src={coverURL(googleId.value, 2)}
              alt={`Cover of ${title}`}
              class="bookdetail-cover"
              loading="lazy"
            />
          ) : (
            <MissingBook />
          )}

          <div class="bookform-info">
            <h2>{step.value === "found" ? "Confirm Book" : "Add a Book"}</h2>

            <div class="fields">
              {step.value === "manual" && (
                <div class="field">
                  <label for="isbn">ISBN</label>
                  <input
                    type="text"
                    id="isbn"
                    value={scannedISBN}
                    onInput={(e) => (scannedISBN.value = e.currentTarget.value)}
                    placeholder="978…"
                    inputmode="numeric"
                  />
                </div>
              )}

              <div class="field">
                <label for="title">Title</label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onInput={(e) => (title.value = e.currentTarget.value)}
                  placeholder="Book title"
                  required
                />
              </div>

              <div class="field">
                <label for="author">Author</label>
                <input
                  type="text"
                  id="author"
                  value={author}
                  onInput={(e) => (author.value = e.currentTarget.value)}
                  placeholder="Author name"
                />
              </div>

              <div class="field">
                <label for="genre">Genre</label>
                <input
                  type="text"
                  id="genre"
                  value={genre}
                  onInput={(e) => (genre.value = e.currentTarget.value)}
                  placeholder="Fiction, non-fiction, etc."
                />
              </div>

              <div class="field">
                <label for="status">Status</label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => (status.value = e.currentTarget.value)}
                >
                  <option value="want">Want to Read</option>
                  <option value="read">Read</option>
                </select>
              </div>

              <div class="field">
                <label for="rating">Rating (1-5)</label>
                <input
                  type="number"
                  id="rating"
                  min="1"
                  max="5"
                  value={rating}
                  onInput={(e) => (rating.value = e.currentTarget.value)}
                  placeholder=""
                />
              </div>
            </div>

            <div class="field-actions">
              <button class="btn" type="submit">
                Save book
              </button>
              <button
                class="btn"
                type="button"
                onClick={isMobile ? goScan : onClose}
              >
                {isMobile ? "Back" : "Cancel"}
              </button>
            </div>
          </div>
        </form>
      )}
    </dialog>
  )
}
