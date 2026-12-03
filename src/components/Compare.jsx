import { useEffect, useState } from 'react'
import { getChapter } from '../lib/store'
import { TRANSLATIONS } from '../lib/translations'
import { bookName } from '../lib/books'
import Sheet from './Sheet'
import { formatVerses } from '../lib/format'

/** Shows the selected verses side by side in every translation. */
export default function Compare({ book, chapter, verses, uiLang, onPick, onClose, t }) {
  const [texts, setTexts] = useState({})

  useEffect(() => {
    let cancelled = false
    for (const tr of TRANSLATIONS) {
      getChapter(tr.id, book, chapter)
        .then((list) => {
          if (cancelled) return
          const text = list
            .filter(([v]) => verses.includes(v))
            .map(([, s]) => s)
            .join(' ')
          setTexts((prev) => ({ ...prev, [tr.id]: text || null }))
        })
        .catch(() => !cancelled && setTexts((prev) => ({ ...prev, [tr.id]: null })))
    }
    return () => {
      cancelled = true
    }
  }, [book, chapter, verses])

  return (
    <Sheet
      title={`${bookName(book, uiLang)} ${chapter}:${formatVerses(verses)}`}
      onClose={onClose}
      closeLabel={t('close')}
    >
      <p className="muted small hint">{t('compareTitle')}</p>
      {TRANSLATIONS.map((tr) => (
        <button key={tr.id} className="compare-item" onClick={() => onPick(tr.id)}>
          <span className="tr-badge">{tr.short}</span>
          <span className="compare-text" lang={tr.lang}>
            {texts[tr.id] === undefined ? (
              <span className="sk" style={{ width: '90%' }} />
            ) : texts[tr.id] === null ? (
              <span className="muted">{t('notAvailable')}</span>
            ) : (
              texts[tr.id]
            )}
          </span>
        </button>
      ))}
    </Sheet>
  )
}
