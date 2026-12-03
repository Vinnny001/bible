import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Share } from '@capacitor/share'
import { App } from '@capacitor/app'

export const isNative = Capacitor.isNativePlatform()

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for WebViews without the async clipboard API.
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

/** Returns 'shared' | 'copied' | 'cancelled'. */
export async function shareText(title, text) {
  try {
    if (isNative) {
      await Share.share({ title, text, dialogTitle: title })
      return 'shared'
    }
    if (navigator.share) {
      await navigator.share({ title, text })
      return 'shared'
    }
  } catch {
    return 'cancelled'
  }
  return (await copyText(text)) ? 'copied' : 'cancelled'
}

export function setSystemBars(dark) {
  if (!isNative) return
  SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
}

/** Android hardware back button. Handler returns true if it handled the event. */
export function onBackButton(handler) {
  if (!isNative) return () => {}
  const sub = App.addListener('backButton', () => {
    if (!handler()) App.exitApp()
  })
  return () => {
    sub.then((s) => s.remove())
  }
}
