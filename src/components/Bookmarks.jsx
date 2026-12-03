import { bookName } from '../lib/books'
import { getTranslation } from '../lib/translations'
import Sheet from './Sheet'
import { IconTrash } from './Icons'
import { formatVerses } from '../lib/format'

export default function Bookmarks({ bookmarks, onOpen, onRemove, onClose, t }) {
  return (
    <Sheet title={t('bookmarks')} onClose={onClose} variant="full" closeLabel={t('close')}>
      {bookmarks.length === 0 ? (
        <div className="empty">
          <p>{t('noBookmarks')}</p>
        </div>
      ) : (
        <ul className="result-list">
          {bookmarks.map((bm) => {
            const tr = getTranslation(bm.t)
            return (
              <li key={bm.id} className="bm-item">
                <button className="result" onClick={() => onOpen(bm)}>
                  <span className="result-ref">
                    {bookName(bm.b, tr.lang)} {bm.c}:{formatVerses(bm.v)} <span className="muted">· {tr.short}</span>
                  </span>
                  <span className="result-text clamp">{bm.text}</span>
                </button>
                <button className="icon-btn danger" onClick={() => onRemove(bm.id)} aria-label={t('remove')}>
                  <IconTrash width={20} height={20} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Sheet>
  )
}
