import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { normalizeFilms, filterYear, recapSummary } from './cinemaRecap.js'
import { timeSummary } from './cinemaAnalytics.js'
const snapshot = JSON.parse(readFileSync(new URL('../../data/cinema-sheet.json', import.meta.url), 'utf8'))
test('2026 confirmed cinema records are reconciled without duplicates', () => {
  const records = filterYear(normalizeFilms(snapshot.records), '2026')
  const cinema = records.filter(r => r.viewing_mode === 'Cinéma')
  assert.equal(cinema.length, 18)
  assert.equal(new Set(cinema.map(r => r.title)).size, 18)
  assert.equal(cinema.filter(r => r.letterboxd_rating === 5).length, 5)
  assert.equal(cinema.find(r => r.title === 'Avengers: Doomsday').premium, 'Premium')
  assert.equal(cinema.find(r => r.title === 'Avengers: Doomsday').premium_provisional, undefined)
  assert.equal(cinema.find(r => r.title.startsWith('All In Blue')).company, 'Seule')
  assert.equal(records.find(r => r.title === 'Love in Disguise').viewing_mode, 'Streaming')
  assert.equal(recapSummary(records, {}).cinema, 18)
})
test('Letterboxd runtimes are estimates, not measured durations', () => {
  const result = timeSummary([{ title:'Example', release_year:'2026', letterboxd_runtime_minutes:95 }], {})
  assert.equal(result.estimatedMinutes,95)
  assert.equal(result.confirmedMinutes,0)
})
