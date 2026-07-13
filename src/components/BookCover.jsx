import { useSignal } from "@preact/signals"
import { MissingBook } from "./MissingBook.jsx"
import { coverURL } from "../books.js"

// OpenLibrary returns a 200 with a 1x1 placeholder gif (not a 404) for
// isbns it has no cover art for, so a failed cover only shows up onLoad.
export function BookCover({ isbn, title, size, klass }) {
  const broken = useSignal(false)

  if (!isbn || broken.value) return <MissingBook klass={klass} />

  return (
    <img
      src={coverURL(isbn, size)}
      alt={`Cover of ${title}`}
      class={klass}
      loading="lazy"
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth <= 1) broken.value = true
      }}
      onError={() => (broken.value = true)}
    />
  )
}
