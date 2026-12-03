import { IconClose } from './Icons'

/**
 * Overlay panel. `variant` is 'bottom' (slides up, partial height) or 'full'.
 * It never locks or touches the page scroll, so the reading position is kept.
 */
export default function Sheet({ title, onClose, children, variant = 'bottom', headerExtra, closeLabel = 'Close' }) {
  return (
    <div className={`sheet-root sheet-${variant}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet-panel">
        {variant === 'bottom' && <div className="sheet-grip" />}
        <div className="sheet-head">
          <h2>{title}</h2>
          {headerExtra}
          <button className="icon-btn" onClick={onClose} aria-label={closeLabel}>
            <IconClose />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}
