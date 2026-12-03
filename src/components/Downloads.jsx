import { LANGUAGES, TRANSLATIONS } from '../lib/translations'
import Sheet from './Sheet'
import { IconCheck, IconDownload, IconTrash } from './Icons'

export default function Downloads({ downloads, progress, onDownload, onCancel, onRemove, onClose, t }) {
  return (
    <Sheet title={t('downloads')} onClose={onClose} closeLabel={t('close')}>
      <p className="muted hint">{t('downloadsHint')}</p>
      {LANGUAGES.map((lang) => (
        <section key={lang.id} className="tr-group">
          <h3 className="group-label">{lang.id === 'sw' ? t('swahili') : t('english')}</h3>
          {TRANSLATIONS.filter((tr) => tr.lang === lang.id).map((tr) => {
            const done = downloads[tr.id]
            const p = progress[tr.id]
            return (
              <div key={tr.id} className="dl-row">
                <span className="tr-badge">{tr.short}</span>
                <span className="tr-meta">
                  <span className="tr-name">{tr.name}</span>
                  {p ? (
                    <>
                      <span className="muted small">
                        {p.phase === 'install' ? t('installing') : t('downloading')}{' '}
                        {Math.round(p.progress * 100)}%
                      </span>
                      <span className="progress">
                        <span style={{ width: `${Math.round(p.progress * 100)}%` }} />
                      </span>
                    </>
                  ) : done ? (
                    <span className="small ok">
                      <IconCheck width={14} height={14} /> {t('downloaded')} · {(done.bytes / 1048576).toFixed(1)} MB
                    </span>
                  ) : (
                    <span className="muted small">{tr.size}</span>
                  )}
                </span>
                {p ? (
                  <button className="btn btn-small btn-ghost" onClick={() => onCancel(tr.id)} disabled={p.phase === 'install'}>
                    {t('cancel')}
                  </button>
                ) : done ? (
                  <button className="icon-btn danger" onClick={() => onRemove(tr.id)} aria-label={t('remove')}>
                    <IconTrash />
                  </button>
                ) : (
                  <button className="btn btn-small btn-primary" onClick={() => onDownload(tr.id)}>
                    <IconDownload width={18} height={18} /> {t('download')}
                  </button>
                )}
              </div>
            )
          })}
        </section>
      ))}
    </Sheet>
  )
}
