import { PERSONAL_PHOTOS } from './personalPhotos'

export function PersonalPortrait({ index = 0, className = '', eager = false }) {
  const photo = PERSONAL_PHOTOS[index] ?? PERSONAL_PHOTOS[0]
  return <img className={`personal-portrait ${className}`} src={photo.src} alt={`Koloina · ${photo.label.toLowerCase()}`} style={{ objectPosition: photo.position }} loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

export function TopographicArt() {
  return <svg className="recap-topography" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(720 390) rotate(-20)">{Array.from({ length: 20 }, (_, line) => {
    const radius = 65 + line * 24
    const points = Array.from({ length: 121 }, (_, point) => {
      const a = point / 120 * Math.PI * 2
      const r = radius * (1 + .13 * Math.sin(a * 3) + .05 * Math.cos(a * 5))
      return `${point ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * .8).toFixed(1)}`
    }).join(' ') + ' Z'
    return <path key={line} d={points} fill="none" stroke="currentColor" strokeWidth="1.3" />
  })}</g></svg>
}
