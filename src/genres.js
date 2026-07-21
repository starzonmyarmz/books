// Maps OpenLibrary's raw subject tags (e.g. "Private investigators",
// "nyt:hardcover-fiction=2022-10-30") down to a small set of shelf genres.
// Order matters: more specific categories are checked before generic ones.

export const CATEGORIES = [
  "Mystery & Thriller",
  "Sci-Fi & Fantasy",
  "Christian & Religious",
  "Memoir & Biography",
  "Psychology & Self-Help",
  "Business & Technology",
  "Fiction",
  "Nonfiction",
  "Uncategorized",
]

const RULES = [
  [
    "Mystery & Thriller",
    [
      "murder",
      "mystery",
      "thriller",
      "detective",
      "assassin",
      "homicide",
      "crime",
      "investigat",
      "suspense",
      "corruption",
      "death row",
      "drug traffic",
      "prisoner",
      "public defender",
      "judges",
      "police",
    ],
  ],
  [
    "Sci-Fi & Fantasy",
    [
      "science fiction",
      "science-fiction",
      "sci-fi",
      "fantasy",
      "space ship",
      "genetic engineering",
      "bioterrorism",
    ],
  ],
  [
    "Christian & Religious",
    ["christian", "religio", "gospel", "theology", "spiritual life"],
  ],
  ["Memoir & Biography", ["biography", "autobiography", "memoir"]],
  [
    "Psychology & Self-Help",
    [
      "interpersonal relations",
      "co-dependence",
      "post-traumatic stress",
      "addiction",
      "alcoholism",
      "family & relationships",
      "sociology",
      "dysfunctional families",
      "mental disabilities",
      "infertility",
      "suicide",
    ],
  ],
  [
    "Business & Technology",
    [
      "computers",
      "business",
      "accountant",
      "law schools",
      "technology",
      "user-centered design",
      "programmer",
      "web sites",
      "book design",
    ],
  ],
  ["Fiction", ["fiction", "literature"]],
  ["Nonfiction", ["nonfiction"]],
]

export function categorize(subjects) {
  const text = (subjects || [])
    .map((s) => s.name)
    .join(" | ")
    .toLowerCase()

  for (const [category, keywords] of RULES) {
    if (keywords.some((k) => text.includes(k))) return category
  }
  return "Uncategorized"
}
