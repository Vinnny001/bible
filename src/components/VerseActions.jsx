import { IconBookmark, IconBookmarkFilled, IconClose, IconCompare, IconCopy, IconShare } from './Icons'

const HIGHLIGHT_COLORS = ['yellow', 'green', 'blue', 'pink']

export default function VerseActions({ label, isBookmarked, onCopy, onShare, onBookmark, onCompare, onHighlight, onClear, t }) {
  return (
    <div className="verse-actions" role="toolbar">
      <div className="va-head">
        <span className="va-label">{label}</span>
        <button className="icon-btn" onClick={onClear} aria-label={t('clear')}>
          <IconClose width={20} height={20} />
        </button>
      </div>
      <div className="va-colors">
        {HIGHLIGHT_COLORS.map((c) => (
          <button key={c} className={`swatch hl-${c}`} onClick={() => onHighlight(c)} aria-label={`${t('highlight')} ${c}`} />
        ))}
        <button className="swatch swatch-none" onClick={() => onHighlight(null)} aria-label={t('clear')} />
      </div>
      <div className="va-buttons">
        <button onClick={onCopy}>
          <IconCopy />
          <span>{t('copy')}</span>
        </button>
        <button onClick={onShare}>
          <IconShare />
          <span>{t('share')}</span>
        </button>
        <button onClick={onBookmark}>
          {isBookmarked ? <IconBookmarkFilled /> : <IconBookmark />}
          <span>{isBookmarked ? t('bookmarked') : t('bookmark')}</span>
        </button>
        <button onClick={onCompare}>
          <IconCompare />
          <span>{t('compare')}</span>
        </button>
      </div>
    </div>
  )
}
