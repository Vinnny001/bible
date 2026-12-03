const ENTITIES = { '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' }

/**
 * Turn the source markup into plain verse text:
 * removes Strong's numbers (<S>123</S>), translator footnotes (<sup>…</sup>)
 * and any other tags, then tidies whitespace.
 */
export function cleanVerse(text) {
  return String(text || '')
    .replace(/<S>\s*\d+\s*<\/S>/gi, '')
    .replace(/<sup>[\s\S]*?<\/sup>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(lt|gt|amp|quot|#39|nbsp);/g, (m) => ENTITIES[m])
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/** Normalise an API verse list into sorted [verseNumber, text] pairs. */
export function normalizeVerses(list) {
  return (list || [])
    .filter((v) => v && v.verse)
    .sort((a, b) => a.verse - b.verse)
    .map((v) => [v.verse, cleanVerse(v.text)])
    .filter((v) => v[1])
}
