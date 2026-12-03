import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePersistent } from './lib/usePersistent'
import { makeT } from './lib/i18n'
import { DEFAULT_TRANSLATION, getTranslation } from './lib/translations'
import { bookName, getBook, stepChapter } from './lib/books'
import { deleteTranslation, downloadTranslation, listDownloads, peekChapter } from './lib/store'
import { copyText, onBackButton, setSystemBars, shareText } from './lib/native'
import Welcome from './components/Welcome'
import TopBar from './components/TopBar'
import Reader from './components/Reader'
import BookPicker from './components/BookPicker'
import TranslationSheet from './components/TranslationSheet'
import Downloads from './components/Downloads'
import Search from './components/Search'
import Bookmarks from './components/Bookmarks'
import { formatVerses } from './lib/format'
import Settings from './components/Settings'
import VerseActions from './components/VerseActions'
import Compare from './components/Compare'
import { IconDownload, IconClose } from './components/Icons'

const DEFAULT_SETTINGS = { theme: 'light', fontSize: 19, font: 'serif', lineHeight: 1.7, verseNumbers: true }
const THEME_COLORS = { light: '#fbfaf7', sepia: '#f3ead7', dark: '#141414' }

export default function App() {
  const [uiLang, setUiLang] = usePersistent('uiLang', null)
  const [translation, setTranslation] = usePersistent('translation', 'SUV')
  const [pos, setPos] = usePersistent('position', { book: 1, chapter: 1, verse: 0 })
  const [settings, setSettings] = usePersistent('settings', DEFAULT_SETTINGS)
  const [highlights, setHighlights] = usePersistent('highlights', {})
  const [bookmarks, setBookmarks] = usePersistent('bookmarks', [])
  const [dismissed, setDismissed] = usePersistent('bannerDismissed', {})

  const [downloads, setDownloads] = useState({})
  const [progress, setProgress] = useState({})
  const [overlay, setOverlay] = useState(null)
  const [selected, setSelected] = useState(() => new Set())
  const [target, setTarget] = useState(() => (pos.verse ? { book: pos.book, chapter: pos.chapter, verse: pos.verse } : null))
  const [toast, setToast] = useState(null)
  const [searchState, setSearchState] = useState({ query: '', scope: 'all' })
  const aborters = useRef({})

  const t = useMemo(() => makeT(uiLang || 'en'), [uiLang])
  const tr = getTranslation(translation)
  const s = { ...DEFAULT_SETTINGS, ...settings }

  // Apply appearance settings.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = s.theme
    root.style.setProperty('--reading-size', `${s.fontSize}px`)
    root.style.setProperty('--reading-leading', s.lineHeight)
    root.dataset.font = s.font
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[s.theme])
    setSystemBars(s.theme === 'dark')
  }, [s.theme, s.fontSize, s.lineHeight, s.font])

  useEffect(() => {
    listDownloads().then(setDownloads)
  }, [])

  const showToast = useCallback((message) => {
    setToast({ message, id: Date.now() })
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  // ---- Navigation ------------------------------------------------------
  const clearSelection = useCallback(() => setSelected(new Set()), [])

  const navigate = useCallback(
    (dir) => {
      const next = stepChapter(pos.book, pos.chapter, dir)
      if (!next) return
      setPos({ ...next, verse: 0 })
      setTarget(null)
      clearSelection()
    },
    [pos.book, pos.chapter, setPos, clearSelection],
  )

  const goTo = useCallback(
    (book, chapter, verse = 0) => {
      setPos({ book, chapter, verse })
      setTarget(verse ? { book, chapter, verse, flash: true, n: Date.now() } : null)
      clearSelection()
      setOverlay(null)
    },
    [setPos, clearSelection],
  )

  const onPositionChange = useCallback(
    (verse) => setPos((p) => (p.verse === verse ? p : { ...p, verse })),
    [setPos],
  )

  const pickTranslation = useCallback(
    (id) => {
      setTranslation(id)
      setOverlay(null)
    },
    [setTranslation],
  )

  const onTranslationFailed = useCallback(
    (previous) => {
      setTranslation(previous)
      showToast(t('loadFailed'))
    },
    [setTranslation, showToast, t],
  )

  // ---- Downloads -------------------------------------------------------
  const startDownload = useCallback(
    async (id) => {
      const controller = new AbortController()
      aborters.current[id] = controller
      setProgress((p) => ({ ...p, [id]: { phase: 'download', progress: 0 } }))
      let last = 0
      try {
        const info = await downloadTranslation(
          id,
          (p) => {
            const now = Date.now()
            if (now - last < 120 && p.progress < 1) return
            last = now
            setProgress((prev) => ({ ...prev, [id]: p }))
          },
          controller.signal,
        )
        setDownloads((d) => ({ ...d, [id]: info }))
        showToast(`${id}: ${t('downloadDone')}`)
      } catch (e) {
        if (e?.name !== 'AbortError') showToast(t('downloadFailed'))
      } finally {
        delete aborters.current[id]
        setProgress((p) => {
          const n = { ...p }
          delete n[id]
          return n
        })
      }
    },
    [showToast, t],
  )

  const cancelDownload = useCallback((id) => aborters.current[id]?.abort(), [])

  const removeDownload = useCallback(
    async (id) => {
      if (!window.confirm(`${t('removeConfirm')} (${id})`)) return
      await deleteTranslation(id)
      setDownloads((d) => {
        const n = { ...d }
        delete n[id]
        return n
      })
      showToast(`${id}: ${t('removed')}`)
    },
    [showToast, t],
  )

  // ---- Verse selection -------------------------------------------------
  const toggleVerse = useCallback((v) => {
    setSelected((prev) => {
      const n = new Set(prev)
      if (n.has(v)) n.delete(v)
      else n.add(v)
      return n
    })
  }, [])

  const selectedList = useMemo(() => [...selected].sort((a, b) => a - b), [selected])
  const refLabel = `${bookName(pos.book, tr.lang)} ${pos.chapter}:${formatVerses(selectedList)}`

  const selectedText = () => {
    const verses = peekChapter(translation, pos.book, pos.chapter) || []
    const picked = verses.filter(([v]) => selected.has(v))
    const body =
      picked.length === 1 ? picked[0][1] : picked.map(([v, text]) => `${v} ${text}`).join('\n')
    return { body, full: `${body}\n— ${refLabel} (${tr.short})` }
  }

  const sameVerses = (a, b) => a.length === b.length && a.every((x, i) => x === b[i])
  const currentBookmark = bookmarks.find(
    (bm) => bm.b === pos.book && bm.c === pos.chapter && sameVerses(bm.v, selectedList),
  )

  const bookmarkedVerses = useMemo(() => {
    const set = new Set()
    for (const bm of bookmarks) if (bm.b === pos.book && bm.c === pos.chapter) bm.v.forEach((v) => set.add(v))
    return set
  }, [bookmarks, pos.book, pos.chapter])

  const actions = {
    onCopy: async () => {
      if (await copyText(selectedText().full)) showToast(t('copied'))
      clearSelection()
    },
    onShare: async () => {
      const r = await shareText(refLabel, selectedText().full)
      if (r === 'copied') showToast(t('copied'))
      clearSelection()
    },
    onBookmark: () => {
      if (currentBookmark) {
        setBookmarks((list) => list.filter((bm) => bm.id !== currentBookmark.id))
      } else {
        const bm = {
          id: `${Date.now()}`,
          b: pos.book,
          c: pos.chapter,
          v: selectedList,
          t: translation,
          text: selectedText().body,
          at: Date.now(),
        }
        setBookmarks((list) => [bm, ...list])
        showToast(t('bookmarked'))
      }
      clearSelection()
    },
    onCompare: () => setOverlay('compare'),
    onHighlight: (color) => {
      setHighlights((h) => {
        const n = { ...h }
        for (const v of selected) {
          const key = `${pos.book}|${pos.chapter}|${v}`
          if (color) n[key] = color
          else delete n[key]
        }
        return n
      })
      clearSelection()
    },
    onClear: clearSelection,
  }

  // ---- Android back button ---------------------------------------------
  const backState = useRef({})
  useEffect(() => {
    backState.current = { overlay, selected }
  })
  useEffect(
    () =>
      onBackButton(() => {
        const st = backState.current
        if (st.overlay) {
          setOverlay(null)
          return true
        }
        if (st.selected.size) {
          setSelected(new Set())
          return true
        }
        return false
      }),
    [],
  )

  // ---- First launch: choose a language ----------------------------------
  if (!uiLang) {
    return (
      <Welcome
        onChoose={(lang) => {
          setUiLang(lang)
          setTranslation(DEFAULT_TRANSLATION[lang])
        }}
      />
    )
  }

  const close = () => setOverlay(null)
  const showBanner = !downloads[translation] && !progress[translation] && !dismissed[translation] && selected.size === 0

  return (
    <div className="app">
      <TopBar
        lang={tr.lang}
        book={pos.book}
        chapter={pos.chapter}
        translation={tr.short}
        offline={!!downloads[translation]}
        onBooks={() => setOverlay('books')}
        onTranslations={() => setOverlay('translations')}
        onSearch={() => setOverlay('search')}
        onBookmarks={() => setOverlay('bookmarks')}
        onSettings={() => setOverlay('settings')}
        t={t}
      />

      <Reader
        translation={translation}
        lang={tr.lang}
        book={pos.book}
        chapter={Math.min(pos.chapter, getBook(pos.book).chapters)}
        target={target}
        highlights={highlights}
        selected={selected}
        bookmarkedVerses={bookmarkedVerses}
        showNumbers={s.verseNumbers}
        onToggleVerse={toggleVerse}
        onNavigate={navigate}
        onTranslationFailed={onTranslationFailed}
        onPositionChange={onPositionChange}
        t={t}
      />

      {selected.size > 0 && !overlay && (
        <VerseActions label={refLabel} isBookmarked={!!currentBookmark} t={t} {...actions} />
      )}

      {showBanner && !overlay && (
        <div className="banner">
          <IconDownload width={20} height={20} />
          <button className="banner-text" onClick={() => setOverlay('downloads')}>
            {t('downloadBanner', { t: tr.short })}
          </button>
          <button className="btn btn-small btn-primary" onClick={() => startDownload(translation)}>
            {t('download')}
          </button>
          <button
            className="icon-btn"
            aria-label={t('later')}
            onClick={() => setDismissed((d) => ({ ...d, [translation]: true }))}
          >
            <IconClose width={18} height={18} />
          </button>
        </div>
      )}

      {overlay === 'books' && (
        <BookPicker lang={tr.lang} book={pos.book} chapter={pos.chapter} onPick={(b, c) => goTo(b, c)} onClose={close} t={t} />
      )}
      {overlay === 'translations' && (
        <TranslationSheet
          current={translation}
          downloads={downloads}
          onPick={pickTranslation}
          onManage={() => setOverlay('downloads')}
          onClose={close}
          t={t}
        />
      )}
      {overlay === 'downloads' && (
        <Downloads
          downloads={downloads}
          progress={progress}
          onDownload={startDownload}
          onCancel={cancelDownload}
          onRemove={removeDownload}
          onClose={close}
          t={t}
        />
      )}
      {overlay === 'search' && (
        <Search
          translation={translation}
          downloaded={!!downloads[translation]}
          state={searchState}
          setState={setSearchState}
          onOpen={goTo}
          onDownloads={() => setOverlay('downloads')}
          onClose={close}
          t={t}
        />
      )}
      {overlay === 'bookmarks' && (
        <Bookmarks
          bookmarks={bookmarks}
          onOpen={(bm) => goTo(bm.b, bm.c, bm.v[0])}
          onRemove={(id) => setBookmarks((list) => list.filter((bm) => bm.id !== id))}
          onClose={close}
          t={t}
        />
      )}
      {overlay === 'settings' && (
        <Settings
          settings={s}
          update={(patch) => setSettings((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...patch }))}
          uiLang={uiLang}
          setUiLang={setUiLang}
          onDownloads={() => setOverlay('downloads')}
          onClose={close}
          t={t}
        />
      )}
      {overlay === 'compare' && (
        <Compare
          book={pos.book}
          chapter={pos.chapter}
          verses={selectedList}
          uiLang={tr.lang}
          onPick={(id) => {
            clearSelection()
            pickTranslation(id)
          }}
          onClose={close}
          t={t}
        />
      )}

      {toast && (
        <div className="toast" key={toast.id} role="status">
          {toast.message}
        </div>
      )}
    </div>
  )
}
