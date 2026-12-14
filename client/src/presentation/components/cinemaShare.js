// A self-contained, portrait PNG. No network calls, tracking, or external image dependencies.
export async function downloadRecapCard(stats, edition) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponible')
  if (document.fonts) {
    await Promise.allSettled([document.fonts.load('700 110px "Porky\'s"'), document.fonts.load('800 90px "League Spartan"'), document.fonts.load('500 32px Poppins')])
  }
  const cream = '#F8E7CC', red = '#D71920', black = '#17131A'
  ctx.fillStyle = black
  ctx.fillRect(0, 0, 1080, 1920)
  ctx.fillStyle = red
  ctx.fillRect(0, 0, 1080, 28)
  ctx.fillRect(0, 1892, 1080, 28)
  for (let y = 55; y < 1860; y += 84) {
    ctx.fillStyle = cream
    ctx.fillRect(24, y, 24, 45)
    ctx.fillRect(1032, y, 24, 45)
  }
  function line(value, x, y, size, font, color, max = 864, weight = 700) {
    ctx.font = weight + ' ' + size + 'px ' + font
    ctx.fillStyle = color
    const text = String(value)
    while (ctx.measureText(text).width > max && size > 22) {
      size -= 2
      ctx.font = weight + ' ' + size + 'px ' + font
    }
    ctx.fillText(text, x, y, max)
  }
  const display = '"Porky\'s", "League Spartan", sans-serif'
  const numbers = '"League Spartan", sans-serif'
  const body = 'Poppins, sans-serif'
  line('KOLOINA PRÉSENTE', 108, 155, 32, body, cream, 864, 500)
  line('Ciné’Wrap', 100, 320, 145, display, cream)
  line(edition, 108, 430, 88, numbers, red)
  ctx.strokeStyle = '#F8E7CC70'
  ctx.setLineDash([12, 12])
  ctx.beginPath(); ctx.moveTo(108, 505); ctx.lineTo(972, 505); ctx.stroke()
  ctx.setLineDash([])
  const time = stats.analytics?.cinemaTime
  const topGenre = stats.genres[0]?.name
  const topActor = stats.analytics?.actors?.ranking?.[0]
  const tied = (stats.analytics?.actors?.leaders?.length ?? 0) > 1
  const rows = [
    [stats.sessions, 'VISIONNAGES'],
    [stats.filmCount, 'FILMS DISTINCTS'],
    [stats.cinema, 'SÉANCES AU CINÉMA'],
    [time?.known ? (time.estimated ? '≈ ' : '') + Math.floor(time.minutes / 60) + ' h ' + String(time.minutes % 60).padStart(2, '0') : '—', 'TEMPS EN SALLE'],
    [topGenre ?? '—', 'GENRE LE PLUS VU'],
    [topActor ? topActor.name + (tied ? ' (ex æquo)' : '') : '—', 'CASTING LE PLUS VU'],
  ]
  rows.forEach(([value, label], index) => {
    const y = 625 + index * 190
    line(value, 108, y, index < 4 ? 100 : 70, numbers, index % 2 === 0 ? cream : '#F7A8A9')
    line(label, 110, y + 45, 28, body, cream, 864, 500)
  })
  line('Une année. Autant d’histoires.', 108, 1815, 37, display, cream)
  line('Sources : mon journal cinéma · TMDb', 110, 1862, 23, body, cream, 864, 400)
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Export PNG impossible')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'cinewrap-' + edition.replace(/[^\w-]/g, '-').toLowerCase() + '.png'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
