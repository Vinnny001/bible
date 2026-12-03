import { useEffect, useRef, useState } from 'react'
import { searchTranslation } from '../lib/store'
import { bookName } from '../lib/books'
import { getTranslation } from '../lib/translations'
import Sheet from './Sheet'
import { IconDownload } from './Icons'

function Highlighted({ text, query }) {
  const q = query.trim()
  if (!q) return text
  const lower = text.toLowerCase()
  const ql = q.toLowerCase()
  const parts = []
  let i = 0
  for (;;) {
    const j = lower.indexOf(ql, i)
    if (j < 0) break
    parts.push(text.slice(i, j), <mark key={j}>{text.slice(j, j + q.length)}</mark>)
    i = j + q.length
  }
  parts.push(text.slice(i))
  return parts
}

export default function Search({ translation, downloaded, state, setState, onOpen, onDownloads, onClose, t }) {
  const { query, scope } = state
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)
  const tr = getTranslation(translation)
  const active = downloaded && query.trim().length >= 2

  useEffect(() => {
    if (downloaded) inputRef.current?.focus()
  }, [downloaded])

  useEffect(() => {
    if (!downloaded || query.trim().length < 2) return
    let cancelled = false
    const timer = setTimeout(() => {
      setBusy(true)
      searchTranslation(translation, query, { scope }).then((r) => {
        if (cancelled) return
        setResult(r)
        setBusy(false)
      })
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [translation, query, scope, downloaded])

  return (
    <Sheet title={`${t('search')} · ${tr.short}`} onClose={onClose} variant="full" closeLabel={t('close')}>
      {!downloaded ? (
        <div className="empty">
          <p>{t('searchNeedsDownload')}</p>
          <button className="btn btn-primary" onClick={onDownloads}>
            <IconDownload /> {t('download')} {tr.short}
          </button>
        </div>
      ) : (
        <>
          <div className="picker-tools">
            <input
              ref={inputRef}
              className="input"
              type="search"
              placeholder={t('searchPlaceholder')}
              value={query}
              onChange={(e) => setState({ ...state, query: e.target.value })}
            />
            <div className="segmented">
              {[
                ['all', t('all')],
                ['ot', t('oldTestament')],
                ['nt', t('newTestament')],
              ].map(([id, label]) => (
                <button key={id} className={scope === id ? 'on' : ''} onClick={() => setState({ ...state, scope: id })}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {active && busy && <div className="loading-bar inline" />}
          {active && result && (
            <p className="muted small result-count">
              {result.total === 0
                ? t('noResults')
                : result.total > result.results.length
                  ? `${result.total} ${t('results')} · ${t('showingFirst')} ${result.results.length}`
                  : `${result.total} ${t('results')}`}
            </p>
          )}
          <ul className="result-list">
            {active && result?.results.map((r) => (
              <li key={`${r.book}-${r.chapter}-${r.verse}`}>
                <button className="result" onClick={() => onOpen(r.book, r.chapter, r.verse)}>
                  <span className="result-ref">
                    {bookName(r.book, tr.lang)} {r.chapter}:{r.verse}
                  </span>
                  <span className="result-text">
                    <Highlighted text={r.text} query={query} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  )
}
