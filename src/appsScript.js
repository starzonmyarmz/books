import { APPS_SCRIPT_URL, APPS_SCRIPT_SECRET } from "./config.js"

export async function addBook(isbn, status) {
  const resp = await fetch(APPS_SCRIPT_URL, {
    // text/plain keeps this a "simple" request; Apps Script has no doOptions,
    // so an application/json preflight would fail. doPost still JSON.parses it.
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ isbn, status, secret: APPS_SCRIPT_SECRET }),
  })

  if (!resp.ok) throw new Error("Request failed")
  return resp.json()
}
