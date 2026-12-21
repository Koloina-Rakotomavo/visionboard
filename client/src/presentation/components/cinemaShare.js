// A self-contained, portrait PNG. No network calls, tracking, or external image dependencies.
export async function downloadRecapCard(stats, edition) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponible')
  const cream = '#f2f4f6', red = '#00e054', black = '#14181c'
  ctx.fillStyle = black
  ctx.fillRect(0, 0, 1080, 1920)
  const dots = ['#ff8000', '#00e054', '#40bcf4']
  dots.forEach((color, i) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(120 + i * 27, 105, 13, 0, Math.PI * 2); ctx.fill() })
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
  const display = 'Arial, sans-serif'
  const numbers = 'Arial, sans-serif'
  const body = 'Arial, sans-serif'
  line('mon journal cinéma', 220, 116, 35, body, cream, 750, 600)
  line('mon année au cinéma', 108, 320, 106, display, cream)
  line(edition, 108, 430, 88, numbers, red)
  ctx.strokeStyle = '#445566'
  ctx.setLineDash([12, 12])
  ctx.beginPath(); ctx.moveTo(108, 505); ctx.lineTo(972, 505); ctx.stroke()
  ctx.setLineDash([])
  const time = stats.analytics?.cinemaTime
  const topGenre = stats.genres[0]?.name
  const topActor = stats.analytics?.actors?.ranking?.[0]
  const tied = (stats.analytics?.actors?.leaders?.length ?? 0) > 1
  const rows = [
    [stats.sessions, 'MES VISIONNAGES'],
    [stats.filmCount, 'MES FILMS'],
    [stats.cinema, 'SÉANCES AU CINÉMA'],
    [time?.known ? (time.estimated ? '≈ ' : '') + Math.floor(time.minutes / 60) + ' h ' + String(time.minutes % 60).padStart(2, '0') : '—', 'MON TEMPS EN SALLE'],
    [topGenre ?? '—', 'MON GENRE LE PLUS VU'],
    [topActor ? topActor.name + (tied ? ' (ex æquo)' : '') : '—', 'MON CASTING LE PLUS VU'],
  ]
  rows.forEach(([value, label], index) => {
    const y = 625 + index * 190
    line(value, 108, y, index < 4 ? 100 : 70, numbers, index % 2 === 0 ? cream : '#00e054')
    line(label, 110, y + 45, 28, body, cream, 864, 500)
  })
  line('à bientôt au cinéma.', 108, 1815, 37, display, cream)
  line('Sources : mon journal cinéma · TMDb', 110, 1862, 23, body, cream, 864, 400)
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Export PNG impossible')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'my-year-in-films-' + edition.replace(/[^\w-]/g, '-').toLowerCase() + '.png'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
