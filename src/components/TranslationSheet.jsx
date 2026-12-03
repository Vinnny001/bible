import { LANGUAGES, TRANSLATIONS } from '../lib/translations'
import Sheet from './Sheet'
import { IconCheck, IconDownload } from './Icons'

/**
 * Quick translation switcher. It opens over the text without moving it,
 * and the reader keeps the same verse at the top after switching.
 */
export default function TranslationSheet({ current, downloads, onPick, onManage, onClose, t }) {
  return (
    <Sheet title={t('translation')} onClose={onClose} closeLabel={t('close')}>
      {LANGUAGES.map((lang) => (
        <section key={lang.id} className="tr-group">
          <h3 className="group-label">{lang.id === 'sw' ? t('swahili') : t('english')}</h3>
          {TRANSLATIONS.filter((tr) => tr.lang === lang.id).map((tr) => (
            <button
              key={tr.id}
              className={`tr-row ${tr.id === current ? 'current' : ''}`}
              onClick={() => onPick(tr.id)}
            >
              <span className="tr-badge">{tr.short}</span>
              <span className="tr-meta">
                <span className="tr-name">{tr.name}</span>
                <span className="muted small">{downloads[tr.id] ? t('offline') : t('online')}</span>
              </span>
              {tr.id === current && <IconCheck className="tr-check" />}
            </button>
          ))}
        </section>
      ))}
      <button className="btn btn-ghost wide" onClick={onManage}>
        <IconDownload /> {t('downloads')}
      </button>
    </Sheet>
  )
}
