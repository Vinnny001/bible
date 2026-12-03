import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getChapter, peekChapter, prefetchChapter } from '../lib/store'
import { bookName, stepChapter } from '../lib/books'
import { IconChevronLeft, IconChevronRight, IconCloudOff } from './Icons'

/** Bottom edge of the fixed top bar: the line text scrolls under. */
function readingTop() {
  const bar = document.querySelector('.topbar')
  return (bar ? bar.getBoundingClientRect().bottom : 0) + 6
}

function verseElements() {
  return document.querySelectorAll('.reader [data-v]')
}

/** Find the element for a verse, or the closest verse before it. */
function findVerse(verse) {
  let best = null
  for (const el of verseElements()) {
    const v = Number(el.dataset.v)
    if (v === verse) return el
    if (v < verse) best = el
  }
  return best
}

/**
 * Which verse is at the top of the screen, and how far into it we have scrolled.
 * Returns null when the reader is at the very top of the chapter.
 */
function captureTopVerse() {
  if (window.scrollY < 8) return null
  const top = readingTop()
  for (const el of verseElements()) {
    const r = el.getBoundingClientRect()
    if (r.bottom > top) {
      return { verse: Number(el.dataset.v), frac: Math.min(1, Math.max(0, (top - r.top) / r.height)) }
    }
  }
  return null
}

function scrollToVerse(verse, { frac = 0, flash = false } = {}) {
  const el = findVerse(verse)
  if (!el) return
  const r = el.getBoundingClientRect()
  const y = window.scrollY + r.top + frac * r.height - readingTop()
  window.scrollTo({ top: Math.max(0, y), behavior: 'instant' })
  if (flash) {
    el.classList.remove('flash')
    void el.offsetWidth
    el.classList.add('flash')
  }
}

export default function Reader({
  translation,
  lang,
  book,
  chapter,
  target,
  highlights,
  selected,
  bookmarkedVerses,
  showNumbers,
  onToggleVerse,
  onNavigate,
  onTranslationFailed,
  onPositionChange,
  t,
}) {
  const [shown, setShown] = useState(() => {
    const verses = peekChapter(translation, book, chapter)
    return verses ? { t: translation, b: book, c: chapter, verses } : null
  })
  const [status, setStatus] = useState(shown ? 'ok' : 'loading')
  const [reload, setReload] = useState(0)
  const shownRef = useRef(shown)
  const pending = useRef(shown ? { type: 'chapter' } : null)
  const targetRef = useRef(target)

  // Keep refs current before the restore effect below reads them.
  useLayoutEffect(() => {
    targetRef.current = target
    shownRef.current = shown
  })

  // Load whatever (translation, book, chapter) is requested.
  useEffect(() => {
    const cur = shownRef.current
    if (cur && cur.t === translation && cur.b === book && cur.c === chapter) {
      setStatus('ok')
      return
    }
    let cancelled = false
    setStatus('loading')
    getChapter(translation, book, chapter)
      .then((verses) => {
        if (cancelled) return
        const prev = shownRef.current
        const sameChapter = prev && prev.b === book && prev.c === chapter
        // Same chapter, new translation: remember the verse at the top of the
        // screen so the new text opens at exactly the same place.
        pending.current = sameChapter ? { type: 'anchor', anchor: captureTopVerse() } : { type: 'chapter' }
        setShown({ t: translation, b: book, c: chapter, verses })
        setStatus('ok')
        const next = stepChapter(book, chapter, 1)
        if (next) prefetchChapter(translation, next.book, next.chapter)
      })
      .catch(() => {
        if (cancelled) return
        const prev = shownRef.current
        if (prev && prev.b === book && prev.c === chapter && prev.t !== translation) {
          // Could not switch translation: stay on the current text and position.
          setStatus('ok')
          onTranslationFailed?.(prev.t)
        } else {
          setStatus('error')
        }
      })
    return () => {
      cancelled = true
    }
  }, [translation, book, chapter, reload, onTranslationFailed])

  // Restore the scroll position after new text is on screen, before paint.
  useLayoutEffect(() => {
    const p = pending.current
    if (!p || !shown) return
    pending.current = null
    if (p.type === 'anchor') {
      if (p.anchor) scrollToVerse(p.anchor.verse, { frac: p.anchor.frac })
      return
    }
    const tv = targetRef.current
    if (tv && tv.book === shown.b && tv.chapter === shown.c && tv.verse) {
      scrollToVerse(tv.verse, { frac: tv.frac || 0, flash: !!tv.flash })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [shown])

  // Jump to a verse inside the chapter that is already open.
  useEffect(() => {
    const s = shownRef.current
    if (!target || !s || target.book !== s.b || target.chapter !== s.c || !target.verse) return
    scrollToVerse(target.verse, { flash: !!target.flash })
  }, [target])

  // Report the verse at the top of the screen so the place can be restored on next launch.
  useEffect(() => {
    let timer = 0
    const onScroll = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const a = captureTopVerse()
        onPositionChange?.(a ? a.verse : 0)
      }, 250)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [onPositionChange])

  // Horizontal swipe changes chapter.
  const touch = useRef(null)
  const onTouchStart = useCallback((e) => {
    const p = e.touches[0]
    touch.current = { x: p.clientX, y: p.clientY, time: Date.now() }
  }, [])
  const onTouchEnd = useCallback(
    (e) => {
      const s = touch.current
      touch.current = null
      if (!s || window.getSelection()?.toString()) return
      const p = e.changedTouches[0]
      const dx = p.clientX - s.x
      const dy = p.clientY - s.y
      if (Date.now() - s.time < 600 && Math.abs(dx) > 90 && Math.abs(dy) < 50) onNavigate(dx < 0 ? 1 : -1)
    },
    [onNavigate],
  )

  const prev = stepChapter(book, chapter, -1)
  const next = stepChapter(book, chapter, 1)
  const showChapter = shown && shown.b === book && shown.c === chapter

  return (
    <main className="reader" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {status === 'loading' && <div className="loading-bar" />}

      {status === 'error' && !showChapter ? (
        <div className="reader-error">
          <IconCloudOff width={40} height={40} />
          <p className="reader-error-title">{t('loadFailed')}</p>
          <p className="muted">{t('loadFailedHint')}</p>
          <button className="btn btn-primary" onClick={() => setReload((n) => n + 1)}>
            {t('retry')}
          </button>
        </div>
      ) : !showChapter ? (
        <div className="skeleton" aria-busy="true">
          <div className="sk sk-title" />
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="sk" style={{ width: `${70 + ((i * 37) % 30)}%` }} />
          ))}
        </div>
      ) : (
        <article className="chapter" lang={lang}>
          <header className="chapter-head">
            <div className="chapter-book">{bookName(book, lang)}</div>
            <div className="chapter-num">{chapter}</div>
          </header>
          {shown.verses.map(([v, text]) => {
            const key = `${book}|${chapter}|${v}`
            const hl = highlights[key]
            const cls = [
              'verse',
              selected.has(v) ? 'selected' : '',
              hl ? `hl-${hl}` : '',
              bookmarkedVerses.has(v) ? 'marked' : '',
            ]
              .filter(Boolean)
              .join(' ')
            return (
              <p key={v} data-v={v} className={cls} onClick={() => onToggleVerse(v, text)}>
                {showNumbers && <sup className="vnum">{v}</sup>}
                {text}
              </p>
            )
          })}

          <nav className="chapter-nav">
            <button className="btn btn-ghost" disabled={!prev} onClick={() => onNavigate(-1)}>
              <IconChevronLeft /> {t('previous')}
            </button>
            <button className="btn btn-ghost" disabled={!next} onClick={() => onNavigate(1)}>
              {t('next')} <IconChevronRight />
            </button>
          </nav>
        </article>
      )}
    </main>
  )
}
