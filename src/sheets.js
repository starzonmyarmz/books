import { token, clearToken } from "./auth.js"
import { SPREADSHEET_ID } from "./config.js"

const BASE = "https://sheets.googleapis.com/v4/spreadsheets"

function headers() {
  return {
    Authorization: `Bearer ${token.value}`,
    "Content-Type": "application/json",
  }
}

async function handleResponse(resp) {
  if (resp.status === 401) {
    clearToken()
    throw new Error("Session expired")
  }
  if (!resp.ok) {
    const err = await resp.json()
    throw new Error(err.error?.message || "Request failed")
  }
  return resp.json()
}

function colLetter(index) {
  let n = index + 1
  let s = ""
  while (n > 0) {
    const rem = (n - 1) % 26
    s = String.fromCharCode(65 + rem) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

// Column order in the sheet isn't guaranteed to match our schema, so writes
// look up the actual header row and map fields by name instead of position.
async function getColumns(sheetName) {
  const range = `'${sheetName}'!1:1`
  const url = `${BASE}/${SPREADSHEET_ID}/values/${range}`
  const resp = await fetch(url, { headers: headers() })
  const data = await handleResponse(resp)
  return data.values?.[0] ?? []
}

export async function appendRow(sheetName, fields) {
  const columns = await getColumns(sheetName)
  const values = columns.map((col) => fields[col] ?? "")
  const range = `'${sheetName}'!A:${colLetter(columns.length - 1)}`
  const url = `${BASE}/${SPREADSHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`
  const resp = await fetch(url, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ values: [values] }),
  })
  return handleResponse(resp)
}

export async function getRows(sheetName) {
  const range = `'${sheetName}'!A:K`
  const url = `${BASE}/${SPREADSHEET_ID}/values/${range}?valueRenderOption=UNFORMATTED_VALUE`
  const resp = await fetch(url, { headers: headers() })
  return handleResponse(resp)
}

export async function updateRow(sheetName, rowIndex, fields) {
  const columns = await getColumns(sheetName)
  const values = columns.map((col) => fields[col] ?? "")
  const range = `'${sheetName}'!A${rowIndex}:${colLetter(columns.length - 1)}${rowIndex}`
  const url = `${BASE}/${SPREADSHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`
  const resp = await fetch(url, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ range, values: [values] }),
  })
  return handleResponse(resp)
}
