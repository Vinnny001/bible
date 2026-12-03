import { TRANSLATIONS } from '../lib/translations'

export default function Welcome({ onChoose }) {
  const sw = TRANSLATIONS.filter((t) => t.lang === 'sw').map((t) => t.short).join(' · ')
  const en = TRANSLATIONS.filter((t) => t.lang === 'en').map((t) => t.short).join(' · ')
  return (
    <div className="welcome">
      <div className="welcome-inner">
        <div className="welcome-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="72" height="72">
            <rect x="8" y="6" width="48" height="52" rx="7" fill="currentColor" />
            <path d="M32 16v30M22 26h20" stroke="var(--bg)" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="welcome-brand">BIBLE</h1>
        <p className="welcome-sub">
          Chagua lugha · <span>Choose a language</span>
        </p>

        <div className="lang-cards">
          <button className="lang-card" onClick={() => onChoose('sw')}>
            <span className="lang-card-title">Kiswahili</span>
            <span className="lang-card-sub">Biblia Takatifu</span>
            <span className="lang-card-tags">{sw}</span>
          </button>
          <button className="lang-card" onClick={() => onChoose('en')}>
            <span className="lang-card-title">English</span>
            <span className="lang-card-sub">The Holy Bible</span>
            <span className="lang-card-tags">{en}</span>
          </button>
        </div>
        <p className="welcome-foot">
          Unaweza kubadilisha wakati wowote · You can switch at any time
        </p>
      </div>
    </div>
  )
}
