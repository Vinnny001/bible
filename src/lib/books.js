import BOOKS from '../data/books.json'

export { BOOKS }

export const OT_COUNT = 39

export function getBook(id) {
  return BOOKS[id - 1]
}

/** Book name in the language of the given translation. */
export function bookName(id, lang) {
  const b = getBook(id)
  if (!b) return ''
  return lang === 'sw' ? b.sw : b.en
}

/** The chapter before/after the given one, crossing book boundaries. */
export function stepChapter(book, chapter, dir) {
  const b = getBook(book)
  if (dir > 0) {
    if (chapter < b.chapters) return { book, chapter: chapter + 1 }
    if (book < BOOKS.length) return { book: book + 1, chapter: 1 }
    return null
  }
  if (chapter > 1) return { book, chapter: chapter - 1 }
  if (book > 1) return { book: book - 1, chapter: getBook(book - 1).chapters }
  return null
}
