// Original editorial content; no assets copied from the upstream demo.
export const PAGE_ASPECT = 1.377
export const pages = Object.freeze([
  { title: 'Objects in motion', kicker: 'VISION BOARD / 001', caption: 'An experiment in tactile digital design.', color: '#253d34', accent: '#e6b684', cover: true },
  { title: 'A new perspective', kicker: '01 / CAREER', caption: 'Build skills. Explore possibilities. Make room for the unexpected.', color: '#d9cdb5', accent: '#9e533d' },
  { title: 'Moving forward', kicker: '02 / TRAVEL', caption: 'Collect places, moments and new ways of seeing.', color: '#a9b5a2', accent: '#314b43' },
  { title: 'The cinema club', kicker: '03 / CINEMA', caption: 'Stories worth remembering.', color: '#d9a18a', accent: '#493b37' },
  { title: 'Little experiments', kicker: '04 / CREATIVE LAB', caption: 'Play, make, refine, repeat.', color: '#e5d8b8', accent: '#4e685d' },
  { title: 'To be continued.', kicker: 'VISION BOARD / 001', caption: 'The next chapter is yours.', color: '#253d34', accent: '#e6b684', cover: true },
])

export function cameraDistance(aspect, top = false) {
  return Math.max(top ? 4.1 : 4.5, (top ? 3.2 : 3.6) / Math.max(aspect, 0.25))
}

export function createPageCanvases(doc = document) {
  return pages.map((p, index) => {
    const canvas = doc.createElement('canvas')
    canvas.width = 768
    canvas.height = Math.round(canvas.width * PAGE_ASPECT)
    const ctx = canvas.getContext('2d')
    const { width: w, height: h } = canvas
    ctx.fillStyle = p.color
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = p.cover ? '#f5eddc' : '#27372e'
    ctx.font = 'bold 22px Arial'
    ctx.fillText(p.kicker, 48, 65)
    // Graphic made entirely of procedural lines and shapes.
    ctx.save()
    ctx.translate(w / 2, h * 0.36)
    ctx.rotate(index * 0.14 - 0.2)
    ctx.strokeStyle = p.accent
    ctx.lineWidth = 3
    for (let i = 0; i < 13; i++) {
      ctx.beginPath()
      ctx.ellipse(0, 0, 55 + i * 18, 30 + i * 13, i * 0.12, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
    ctx.fillStyle = p.cover ? '#f5eddc' : '#27372e'
    ctx.font = '72px Georgia'
    let line = '', y = h * 0.66
    for (const word of p.title.split(' ')) {
      if (ctx.measureText(line + word).width > w - 96 && line) {
        ctx.fillText(line.trim(), 48, y); y += 78; line = ''
      }
      line += word + ' '
    }
    ctx.fillText(line.trim(), 48, y)
    ctx.font = '25px Arial'
    let captionLine = '', captionY = h - 110
    for (const word of p.caption.split(' ')) {
      if (ctx.measureText(captionLine + word).width > w - 96 && captionLine) {
        ctx.fillText(captionLine.trim(), 48, captionY); captionY += 34; captionLine = ''
      }
      captionLine += word + ' '
    }
    ctx.fillText(captionLine.trim(), 48, captionY)
    ctx.fillText(String(index + 1).padStart(2, '0'), w - 90, h - 35)
    return canvas
  })
}
