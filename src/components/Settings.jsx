import Sheet from './Sheet'
import { IconDownload, IconChevronRight } from './Icons'

function Segmented({ value, options, onChange }) {
  return (
    <div className="segmented">
      {options.map(([id, label]) => (
        <button key={id} className={value === id ? 'on' : ''} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export default function Settings({ settings, update, uiLang, setUiLang, onDownloads, onClose, t }) {
  return (
    <Sheet title={t('settings')} onClose={onClose} closeLabel={t('close')}>
      <div className="setting">
        <label>{t('appLanguage')}</label>
        <Segmented
          value={uiLang}
          options={[
            ['sw', 'Kiswahili'],
            ['en', 'English'],
          ]}
          onChange={setUiLang}
        />
      </div>

      <div className="setting">
        <label>{t('theme')}</label>
        <Segmented
          value={settings.theme}
          options={[
            ['light', t('light')],
            ['sepia', t('sepia')],
            ['dark', t('dark')],
          ]}
          onChange={(theme) => update({ theme })}
        />
      </div>

      <div className="setting">
        <label>
          {t('fontSize')} <span className="muted">{settings.fontSize}px</span>
        </label>
        <div className="size-row">
          <span className="size-a small">A</span>
          <input
            type="range"
            min="14"
            max="30"
            step="1"
            value={settings.fontSize}
            onChange={(e) => update({ fontSize: Number(e.target.value) })}
          />
          <span className="size-a large">A</span>
        </div>
      </div>

      <div className="setting">
        <label>{t('font')}</label>
        <Segmented
          value={settings.font}
          options={[
            ['serif', t('serif')],
            ['sans', t('sans')],
          ]}
          onChange={(font) => update({ font })}
        />
      </div>

      <div className="setting">
        <label>{t('lineSpacing')}</label>
        <Segmented
          value={settings.lineHeight}
          options={[
            [1.5, '1.5'],
            [1.7, '1.7'],
            [1.9, '1.9'],
          ]}
          onChange={(lineHeight) => update({ lineHeight })}
        />
      </div>

      <div className="setting">
        <label>{t('verseNumbers')}</label>
        <Segmented
          value={settings.verseNumbers}
          options={[
            [true, t('show')],
            [false, t('hide')],
          ]}
          onChange={(verseNumbers) => update({ verseNumbers })}
        />
      </div>

      <button className="list-link" onClick={onDownloads}>
        <IconDownload /> <span>{t('downloads')}</span> <IconChevronRight />
      </button>

      <div className="about">
        <h3 className="group-label">{t('about')}</h3>
        <p className="muted small">{t('aboutText')}</p>
        <p className="muted small">BIBLE v1.0.0</p>
      </div>
    </Sheet>
  )
}
