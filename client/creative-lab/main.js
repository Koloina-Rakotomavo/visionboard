import * as THREE from 'three'
import { LeafThroughObject } from 'leafthrough'
import { PAGE_ASPECT, pages, createPageCanvases, cameraDistance } from './pages.js'

const stage = document.querySelector('#stage')
const status = document.querySelector('#status')
const prev = document.querySelector('#prev')
const next = document.querySelector('#next')
const view = document.querySelector('#view')
const reset = document.querySelector('#reset')
const sources = createPageCanvases()
let cleanup = () => {}

function showFallback(error) {
  console.warn('Creative Lab 3D unavailable', error)
  cleanup()
  stage.hidden = true
  document.querySelector('#fallback').hidden = false
  sources.forEach((canvas, i) => {
    const item = document.createElement('figure')
    item.style.margin = '0'
    const caption = document.createElement('figcaption')
    caption.textContent = pages[i].title + ' — ' + pages[i].caption
    item.append(canvas, caption)
    document.querySelector('#flat-pages').append(item)
  })
  for (const button of [prev, next, view, reset]) button.disabled = true
  status.textContent = 'Flat view · 6 sample pages'
}

function init() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.2, 60)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  scene.background = new THREE.Color('#d7d0bc')
  renderer.domElement.tabIndex = 0
  renderer.domElement.setAttribute('aria-label', 'Interactive paper magazine; use previous and next buttons to turn pages')
  stage.append(renderer.domElement)
  let magazine, observer
  const disposables = []
  function mesh(geometry, material) {
    disposables.push(geometry, material)
    const object = new THREE.Mesh(geometry, material)
    scene.add(object)
    return object
  }
  cleanup = () => {
    renderer.setAnimationLoop(null)
    observer?.disconnect()
    magazine?.dispose()
    disposables.forEach(resource => resource.dispose())
    renderer.dispose()
    renderer.domElement.remove()
  }
  const floor = mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#d8d1bd', roughness: .88 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(new THREE.HemisphereLight('#fff8e4', '#676e60', 2.0))
  const sun = new THREE.DirectionalLight('#fff3dc', 2.7)
  sun.position.set(-3, 5, 2)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 15 })
  sun.shadow.bias = -.00015
  sun.shadow.normalBias = .008
  scene.add(sun)
  // Two simple original desk props. They are outside the interactive paper area.
  const card = mesh(new THREE.BoxGeometry(.52, .035, .74), new THREE.MeshStandardMaterial({ color: '#b66b4c', roughness: .78 }))
  card.position.set(-1.48, .026, -.65)
  card.rotation.y = .23
  card.castShadow = card.receiveShadow = true
  const pencil = mesh(new THREE.CylinderGeometry(.027, .027, .82, 6), new THREE.MeshStandardMaterial({ color: '#566d58', roughness: .6 }))
  pencil.rotation.z = Math.PI / 2
  pencil.rotation.y = .55
  pencil.position.set(1.48, .037, .7)
  pencil.castShadow = true

  magazine = new LeafThroughObject({ renderer, camera }, {
    pages: sources.map((src, i) => ({ src, alt: pages[i].title, text: pages[i].caption })),
    layout: 'spread', pageAspect: PAGE_ASPECT,
    paper: { grain: true, sheetGap: .0015, roughness: .74 },
    lighting: { shadows: true },
    motion: { speed: reduced ? 3 : 1, jitter: !reduced },
    interaction: { keyboard: true },
  })
  magazine.rotation.x = -Math.PI / 2
  magazine.position.y = .045
  scene.add(magazine)

  let top = false
  const target = new THREE.Vector3()
  function frame() {
    const w = Math.max(stage.clientWidth, 1), h = Math.max(stage.clientHeight, 1)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    const distance = cameraDistance(camera.aspect, top)
    target.set(top ? 0 : .22, distance * (top ? .999 : .79), distance * (top ? .025 : .61))
  }
  frame()
  camera.position.copy(target)
  camera.lookAt(0, 0, 0)
  observer = new ResizeObserver(frame)
  observer.observe(stage)
  function syncStatus() {
    status.textContent = 'Page ' + (Number(magazine.page || 0) + 1) + ' / ' + sources.length + ' · Drag to turn'
  }
  magazine.addEventListener('pagechange', syncStatus)
  magazine.addEventListener('error', () => { status.textContent = 'A page could not be loaded.' })
  prev.addEventListener('click', () => magazine.prev())
  next.addEventListener('click', () => magazine.next())
  view.addEventListener('click', () => {
    top = !top
    view.setAttribute('aria-pressed', String(top))
    view.textContent = top ? 'Angled view' : 'Top view'
    frame()
  })
  reset.addEventListener('click', () => {
    magazine.goTo(0)
    top = false
    view.setAttribute('aria-pressed', 'false')
    view.textContent = 'Top view'
    frame()
  })
  for (const button of [prev, next, view, reset]) button.disabled = false
  syncStatus()
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    showFallback(new Error('WebGL context lost'))
  }, { once: true })
  renderer.setAnimationLoop(now => {
    if (reduced) camera.position.copy(target)
    else camera.position.lerp(target, .09)
    camera.lookAt(0, 0, 0)
    magazine.tick(now)
    renderer.render(scene, camera)
  })
}

try { init() } catch (error) { showFallback(error) }
window.addEventListener('pagehide', event => { if (!event.persisted) cleanup() }, { once: true })
