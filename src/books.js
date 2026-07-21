import { categorize } from "./genres.js"

const API = "https://openlibrary.org/api/books"

export function coverURL(isbn, size = "M") {
  return `https://covers.openlibrary.org/b/isbn/${isbn}-${size}.jpg`
}

export async function lookupISBN(isbn) {
  const clean = isbn.replace(/[^0-9X]/gi, "")
  if (clean.length < 10) return null

  const url = `${API}?bibkeys=ISBN:${clean}&format=json&jscmd=data`
  const resp = await fetch(url)

  if (!resp.ok) {
    throw new Error("Failed to look up ISBN")
  }

  const data = await resp.json()
  const info = data[`ISBN:${clean}`]
  if (!info) return null

  return {
    title: info.title || "",
    authors: info.authors ? info.authors.map((a) => a.name).join(", ") : "",
    pages: info.number_of_pages ? String(info.number_of_pages) : "",
    genre: categorize(info.subjects),
    openlibrary_id: info.identifiers?.openlibrary?.[0] || "",
  }
}
