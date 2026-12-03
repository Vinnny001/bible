const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const make = (paths) => {
  const Icon = (props) => (
    <svg {...base} {...props}>
      {paths}
    </svg>
  )
  return Icon
}

export const IconChevronDown = make(<path d="m6 9 6 6 6-6" />)
export const IconChevronLeft = make(<path d="m15 18-6-6 6-6" />)
export const IconChevronRight = make(<path d="m9 18 6-6-6-6" />)
export const IconClose = make(<path d="M18 6 6 18M6 6l12 12" />)
export const IconSearch = make(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </>,
)
export const IconBookmark = make(<path d="M6 3h12v18l-6-4.5L6 21z" />)
export const IconBookmarkFilled = (props) => (
  <svg {...base} {...props}>
    <path d="M6 3h12v18l-6-4.5L6 21z" fill="currentColor" />
  </svg>
)
export const IconSettings = make(
  <>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </>,
)
export const IconDownload = make(
  <>
    <path d="M12 4v11" />
    <path d="m7 10 5 5 5-5" />
    <path d="M5 20h14" />
  </>,
)
export const IconCheck = make(<path d="m5 12 5 5 9-10" />)
export const IconCopy = make(
  <>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 0 1 2-2h8" />
  </>,
)
export const IconShare = make(
  <>
    <path d="M12 3v13" />
    <path d="m7 8 5-5 5 5" />
    <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
  </>,
)
export const IconCompare = make(
  <>
    <rect x="3" y="4" width="7" height="16" rx="1.5" />
    <rect x="14" y="4" width="7" height="16" rx="1.5" />
  </>,
)
export const IconTrash = make(
  <>
    <path d="M4 7h16M9 7V4h6v3" />
    <path d="M6 7l1 13h10l1-13" />
  </>,
)
export const IconGlobe = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </>,
)
export const IconCloudOff = make(
  <>
    <path d="M3 3l18 18" />
    <path d="M7.5 7.6A5 5 0 0 0 7 17h10.5M20.3 15.5A4 4 0 0 0 17 10h-.5A6 6 0 0 0 10.6 5.2" />
  </>,
)
export const IconBook = make(
  <>
    <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
    <path d="M4 21V5M9 7h6" />
  </>,
)
