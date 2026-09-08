export function coverURL(isbn, size = "M") {
  return `https://covers.openlibrary.org/b/isbn/${isbn}-${size}.jpg`
}
