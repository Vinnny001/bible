import { bookName } from '../lib/books'
import { IconChevronDown, IconSearch, IconSettings, IconBookmark } from './Icons'

export default function TopBar({ lang, book, chapter, translation, offline, onBooks, onTranslations, onSearch, onBookmarks, onSettings, t }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button className="ref-btn" onClick={onBooks} aria-label={t('books')}>
          <span className="ref-text">
            {bookName(book, lang)} {chapter}
          </span>
          <IconChevronDown width={18} height={18} />
        </button>

        <button
          className={`tr-pill ${offline ? 'is-offline' : ''}`}
          onClick={onTranslations}
          aria-label={t('translation')}
          title={offline ? t('offline') : t('online')}
        >
          {translation}
          <IconChevronDown width={16} height={16} />
        </button>

        <div className="topbar-actions">
          <button className="icon-btn" onClick={onSearch} aria-label={t('search')}>
            <IconSearch />
          </button>
          <button className="icon-btn" onClick={onBookmarks} aria-label={t('bookmarks')}>
            <IconBookmark />
          </button>
          <button className="icon-btn" onClick={onSettings} aria-label={t('settings')}>
            <IconSettings />
          </button>
        </div>
      </div>
    </header>
  )
}
