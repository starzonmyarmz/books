import { useSignal } from "@preact/signals"

import { addBook } from "../appsScript.js"
import { clearCache } from "../sheets.js"

export function BookForm({ onClose }) {
  const isbnInput = useSignal("")
  const status = useSignal("want")
  const loading = useSignal(false)
  const message = useSignal(null)

  async function handleSubmit(e) {
    e.preventDefault()
    const isbn = isbnInput.value.replace(/[^0-9Xx]/g, "")
    if (!isbn) return

    loading.value = true
    message.value = null

    try {
      const result = await addBook(isbn, status.value)
      if (result.error) {
        message.value = result.error
      } else if (result.status === "exists") {
        message.value = "Already on your shelf"
      } else {
        clearCache("books")
        onClose()
      }
    } catch {
      message.value = "Failed to add book. Try again."
    } finally {
      loading.value = false
    }
  }

  return (
    <dialog open class="bookform">
      <div class="bookform-content bookform-scan">
        <h2>Add a Book</h2>

        <form onSubmit={handleSubmit}>
          <div class="field">
            <label for="isbn">ISBN</label>
            <input
              type="text"
              id="isbn"
              value={isbnInput}
              onInput={(e) => (isbnInput.value = e.currentTarget.value)}
              placeholder="978…"
              inputmode="numeric"
              autofocus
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

          {loading.value && <p class="hint">Adding…</p>}
          {message.value && <p class="hint hint-error">{message.value}</p>}

          <div class="field-actions">
            <button class="btn" type="submit" disabled={loading.value}>
              Add book
            </button>
            <button class="btn" type="button" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
