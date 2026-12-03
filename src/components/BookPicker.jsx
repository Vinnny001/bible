import { useEffect, useMemo, useRef, useState } from 'react'
import { BOOKS, OT_COUNT } from '../lib/books'
import Sheet from './Sheet'

export default function BookPicker({ lang, book, chapter, onPick, onClose, t }) {
  const [testament, setTestament] = useState(book > OT_COUNT ? 'nt' : 'ot')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(book)
  const activeRef = useRef(null)

  const name = (b) => (lang === 'sw' ? b.sw : b.en)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q) return BOOKS.filter((b) => b.sw.toLowerCase().includes(q) || b.en.toLowerCase().includes(q))
    return testament === 'ot' ? BOOKS.slice(0, OT_COUNT) : BOOKS.slice(OT_COUNT)
  }, [query, testament])

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'center' })
  }, [])

  return (
    <Sheet title={t('books')} onClose={onClose} variant="full" closeLabel={t('close')}>
      <div className="picker-tools">
        <input
          className="input"
          type="search"
          placeholder={t('searchBooks')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {!query && (
          <div className="segmented">
            <button className={testament === 'ot' ? 'on' : ''} onClick={() => setTestament('ot')}>
              {t('oldTestament')}
            </button>
            <button className={testament === 'nt' ? 'on' : ''} onClick={() => setTestament('nt')}>
              {t('newTestament')}
            </button>
          </div>
        )}
      </div>

      <ul className="book-list">
        {list.map((b) => {
          const isOpen = open === b.id || (list.length === 1 && query)
          return (
            <li key={b.id} ref={b.id === book ? activeRef : null}>
              <button
                className={`book-row ${b.id === book ? 'current' : ''}`}
                onClick={() => setOpen(isOpen ? null : b.id)}
                aria-expanded={!!isOpen}
              >
                <span>{name(b)}</span>
                <span className="muted small">{b.chapters}</span>
              </button>
              {isOpen && (
                <div className="chapter-grid">
                  {Array.from({ length: b.chapters }, (_, i) => i + 1).map((c) => (
                    <button
                      key={c}
                      className={b.id === book && c === chapter ? 'current' : ''}
                      onClick={() => onPick(b.id, c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}
