const STOP_WORDS = new Set([
  'a', 'an', 'and', 'any', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'from', 'has', 'have', 'i', 'in', 'is',
  'it', 'its', 'me', 'my', 'of', 'on', 'or', 'some', 'the', 'this', 'to', 'very', 'was', 'with', 'want', 'used',
])

const MAX_KEYWORDS = 120

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word))
}

function prefixes(word: string): string[] {
  const out: string[] = []
  for (let i = 3; i < word.length; i++) out.push(word.slice(0, i))
  return out
}

export function buildKeywords(parts: { title: string; description: string; category: string }): string[] {
  const titleWords = tokenize(parts.title)
  const set = new Set<string>()
  for (const word of titleWords) {
    set.add(word)
    for (const p of prefixes(word)) set.add(p)
  }
  for (const word of tokenize(parts.category)) set.add(word)
  for (const word of tokenize(parts.description)) {
    if (set.size >= MAX_KEYWORDS) break
    set.add(word)
  }
  return [...set].slice(0, MAX_KEYWORDS)
}

export function buildWantKeywords(wants: string): string[] {
  return [...new Set(tokenize(wants))].slice(0, 30)
}

export function primarySearchToken(query: string): string | null {
  const tokens = tokenize(query)
  if (tokens.length === 0) return null
  return tokens.reduce((longest, t) => (t.length > longest.length ? t : longest), tokens[0])
}
