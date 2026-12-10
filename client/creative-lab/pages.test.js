import test from 'node:test'
import assert from 'node:assert/strict'
import { pages, PAGE_ASPECT, cameraDistance } from './pages.js'

test('editorial has six nonempty pages and two covers', () => {
  assert.equal(pages.length, 6)
  assert.ok(pages.every(p => p.title && p.caption && p.color && p.accent))
  assert.equal(pages.filter(p => p.cover).length, 2)
  assert.ok(PAGE_ASPECT > 1)
})
test('portrait view zooms out and camera distances stay finite', () => {
  for (const top of [false, true]) {
    assert.ok(cameraDistance(.6, top) > cameraDistance(1.8, top))
    assert.ok(Number.isFinite(cameraDistance(0, top)))
    assert.ok(cameraDistance(2, top) > 0)
  }
})
