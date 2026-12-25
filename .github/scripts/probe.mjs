// Render probe: opens the built app in headless Chromium (SwiftShader WebGL)
// and prints console output + scene statistics + a coarse pixel summary.
// Used only by .github/workflows/debug-render.yml.
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import fs from 'node:fs'

const URL = process.env.PROBE_URL ?? 'http://127.0.0.1:4173/'

const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })

const logs = []
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`))
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))

await page.goto(URL, { waitUntil: 'networkidle', timeout: 120000 })

// ————— Splash (static plaque) → main screen —————
await page.waitForTimeout(400)
const splash = await page.evaluate(() => ({
  hasTagline: document.body.innerText.toLowerCase().includes('homi 3d room builder'),
  hasStartButton: [...document.querySelectorAll('button')].some((b) =>
    (b.textContent || '').includes('Мой Homi'),
  ),
}))
await page.waitForTimeout(1500)
const menu = await page.evaluate(() => ({
  hasStartButton: [...document.querySelectorAll('button')].some((b) =>
    (b.textContent || '').includes('Мой Homi'),
  ),
  hasSettingsButton: [...document.querySelectorAll('button')].some((b) =>
    (b.textContent || '').includes('Настройки'),
  ),
  // the main screen must not mention photo compression at all
  hasPhotoNotice: document.body.innerText.includes('ужимается до'),
  hasNoticeCheckbox: !!document.querySelector('input[type="checkbox"]'),
}))

await page.waitForTimeout(8000)

// Close the main menu so the screenshot shows the room.
await page.evaluate(() => window.__rum?.settings?.getState?.().setMenuOpen?.(false))
await page.waitForTimeout(800)

const stats = await page.evaluate(() => (window).__rum?.stats?.() ?? null)
const canvasInfo = await page.evaluate(() => {
  const c = document.querySelector('canvas')
  return c ? { w: c.width, h: c.height, cssW: c.clientWidth, cssH: c.clientHeight } : null
})

// Recolour the first floor object's first part and confirm the store + mesh
// material both change (regression guard for "colour picker does nothing").
let recolour = null
try {
  const before = await page.evaluate(() => {
    const s = (window).__rum.store.getState()
    const obj = s.objects.find((o) => o.mount === 'floor')
    if (!obj) return null
    const partId = Object.keys(obj.parts)[0]
    return { id: obj.id, partId, color: obj.parts[partId].color }
  })
  if (before) {
    await page.evaluate(
      ({ id, partId }) => (window).__rum.store.getState().updatePart(id, partId, { color: '#ff2d55' }),
      before,
    )
    await page.waitForTimeout(1200)
    const after = await page.evaluate(
      ({ id, partId }) => {
        const obj = (window).__rum.store.getState().objects.find((o) => o.id === id)
        const group = (window).__rum.scene.getObjectByName(id)
        const colors = []
        let meshes = 0
        group?.traverse((child) => {
          if (!child.isMesh) return
          meshes += 1
          const material = child.material
          if (material && material.color && material.userData?.cozy) {
            colors.push(`#${material.color.getHexString()}`)
          }
        })
        return {
          color: obj.parts[partId].color,
          groupFound: !!group,
          meshes,
          cozyColors: colors,
          matched: colors.filter((c) => c === '#ff2d55').length,
        }
      },
      before,
    )
    recolour = { before, after }
  }
} catch (error) {
  recolour = { error: String(error) }
}

// ————— Model shapes: bar stool, pouf and wall clock must match the brief —————
let shapes = null
try {
  const measure = async (presetId, types) => {
    await page.evaluate((id) => window.__rum.store.getState().loadPreset(id), presetId)
    await page.waitForTimeout(900)
    return page.evaluate((wanted) => {
      const { scene, store, THREE } = window.__rum
      const out = {}
      wanted.forEach((type) => {
        const result = []
        store.getState().objects.forEach((obj) => {
          if (obj.type !== type) return
          const group = scene.getObjectByName(obj.id)
          if (!group) return
          const box = new THREE.Box3().setFromObject(group, true)
          const size = new THREE.Vector3()
          box.getSize(size)
          const entry = {
            id: obj.id,
            w: +size.x.toFixed(3),
            h: +size.y.toFixed(3),
            d: +size.z.toFixed(3),
            minY: +box.min.y.toFixed(3),
            minX: +box.min.x.toFixed(3),
            maxX: +box.max.x.toFixed(3),
            minZ: +box.min.z.toFixed(3),
            maxZ: +box.max.z.toFixed(3),
          }
          if (type === 'bar-stool') {
            const legs = []
            group.traverse((child) => {
              if (!child.isMesh) return
              const childBox = new THREE.Box3().setFromObject(child, true)
              if (childBox.max.y - childBox.min.y < 0.5) return // seat / rim
              const height = child.geometry?.parameters?.height ?? 0
              const top = new THREE.Vector3(0, height / 2, 0)
                .applyQuaternion(child.quaternion)
                .add(child.position)
              legs.push({
                topY: +top.y.toFixed(3),
                topRadius: +Math.hypot(top.x, top.z).toFixed(3),
                bottomY: +(childBox.min.y - group.position.y).toFixed(3),
              })
            })
            entry.legs = legs
          }
          result.push(entry)
        })
        out[type] = result
      })
      return out
    }, types)
  }
  const stool = await measure('nordic-kitchen', ['bar-stool'])
  const pouf = await measure('velora-bathroom', ['pouf'])
  const clock = await measure('detective', ['wall-clock'])
  shapes = { 'bar-stool': stool['bar-stool'], pouf: pouf.pouf, 'wall-clock': clock['wall-clock'] }
  const problems = []
  // legs must meet the seat: the top of every leg stays inside the seat radius
  ;(shapes['bar-stool'] || []).forEach((stool) => {
    ;(stool.legs || []).forEach((leg, index) => {
      if (leg.topRadius > 0.145) problems.push(`bar-stool ${stool.id} leg ${index} top radius ${leg.topRadius} outside the seat`)
      if (leg.topY < 0.7 || leg.topY > 0.76) problems.push(`bar-stool ${stool.id} leg ${index} top y ${leg.topY} not under the seat`)
      if (leg.bottomY < -0.005 || leg.bottomY > 0.02) problems.push(`bar-stool ${stool.id} leg ${index} bottom y ${leg.bottomY} off the floor`)
    })
    if (!stool.legs || stool.legs.length !== 4) problems.push(`bar-stool ${stool.id} has ${stool.legs ? stool.legs.length : 0} legs, expected 4`)
  })
  ;(shapes['bar-stool'] || []).forEach((b) => {
    if (b.h < 0.7 || b.h > 0.8) problems.push(`bar-stool ${b.id} height ${b.h} outside 0.70–0.80`)
    if (b.minY < -0.005) problems.push(`bar-stool ${b.id} floats/penetrates: minY ${b.minY}`)
    if (Math.max(b.w, b.d) > 0.48) problems.push(`bar-stool ${b.id} footprint ${b.w}×${b.d} too wide`)
  })
  ;(shapes.pouf || []).forEach((b) => {
    if (b.h < 0.28 || b.h > 0.38) problems.push(`pouf ${b.id} height ${b.h} outside 0.28–0.38`)
    const r = Math.max(b.w, b.d) / 2
    if (r < 0.22 || r > 0.3) problems.push(`pouf ${b.id} radius ${r.toFixed(3)} outside 0.22–0.30`)
    if (b.minY < -0.005) problems.push(`pouf ${b.id} below floor: minY ${b.minY}`)
  })
  ;(shapes['wall-clock'] || []).forEach((b) => {
    if (b.d > 0.09) problems.push(`wall-clock ${b.id} depth ${b.d} — rim not in the wall plane`)
    const r = Math.max(b.w, b.h) / 2
    if (r < 0.2 || r > 0.3) problems.push(`wall-clock ${b.id} radius ${r.toFixed(3)} outside 0.20–0.30`)
  })
  shapes = { ...shapes, problems }
} catch (error) {
  shapes = { error: String(error) }
}

// ————— Floor clamp: a door can never be pushed through the floor —————
let floorClamp = null
try {
  await page.evaluate(() => window.__rum.store.getState().loadPreset('alchemist'))
  await page.waitForTimeout(900)
  const readDoor = () =>
    page.evaluate(() => {
      const { store, scene, THREE } = window.__rum
      const door = store.getState().objects.find((o) => o.type === 'door')
      const group = scene.getObjectByName(door.id)
      if (!group) return { missing: true }
      group.updateWorldMatrix(true, true)
      const box = new THREE.Box3().setFromObject(group, true)
      return { y: +door.y.toFixed(3), minY: +box.min.y.toFixed(3), maxY: +box.max.y.toFixed(3) }
    })
  const preset = await readDoor()
  await page.evaluate(() => {
    const st = window.__rum.store.getState()
    const door = st.objects.find((o) => o.type === 'door')
    st.setObjectPosition(door.id, door.x, 0, door.z)
  })
  await page.waitForTimeout(400)
  const afterPosition = await readDoor()
  await page.evaluate(() => {
    const st = window.__rum.store.getState()
    const door = st.objects.find((o) => o.type === 'door')
    st.setObjectHeight(-1)
  })
  await page.waitForTimeout(400)
  const afterHeight = await readDoor()
  floorClamp = {
    preset,
    afterPosition,
    afterHeight,
    ok:
      preset.minY >= -0.005 &&
      afterPosition.minY >= -0.005 &&
      afterHeight.minY >= -0.005 &&
      Math.abs(afterPosition.y - afterHeight.y) < 1e-6,
  }
  await page.evaluate(() => window.__rum.store.getState().loadPreset('vintage'))
  await page.waitForTimeout(600)
} catch (error) {
  floorClamp = { error: String(error) }
}

// ————— Fit: a wall cabinet dropped onto a window wall must be pushed clear —————
let fitProbe = null
try {
  fitProbe = await page.evaluate(() => {
    const { store, fit } = window.__rum
    store.getState().loadPreset('nordic-kitchen')
    const objects = store.getState().objects.map((o) => ({ ...o }))
    const cabinet = objects.find((o) => o.type === 'kitchen-wall-cabinet')
    const win = objects.find((o) => o.type === 'window-classic')
    if (!cabinet || !win) return { error: 'missing objects' }
    // drop the cabinet on the window's wall, right on top of the window
    const moved = objects.map((o) =>
      o.id === cabinet.id
        ? { ...o, wall: win.wall, x: win.wall === 'left' ? o.x : win.x, z: win.wall === 'left' ? win.z : o.z }
        : o,
    )
    const result = fit(moved)
    const placed = result.objects.find((o) => o.id === cabinet.id)
    const strip = { min: win.x - 0.82, max: win.x + 0.82 }
    const along = placed.wall === 'left' ? placed.z : placed.x
    const cabinetHalf = 1.2
    const coversWindow = along - cabinetHalf < strip.max && strip.min < along + cabinetHalf
    return {
      changed: result.changed.length,
      along: +along.toFixed(3),
      coversWindow,
      violations: result.violations.length,
    }
  })
} catch (error) {
  fitProbe = { error: String(error) }
}

// ————— Artwork: give a painting a built-in picture, confirm it reaches a material —————
let artwork = null
try {
  const prepared = await page.evaluate(() => {
    const store = window.__rum.store.getState()
    let obj = store.objects.find((o) => o.type === 'painting')
    if (!obj) {
      store.addObject('painting')
      obj = window.__rum.store.getState().objects.find((o) => o.type === 'painting')
    }
    if (!obj) return null
    window.__rum.store
      .getState()
      .setObjectPartArtwork(obj.id, 'canvas', { artworkId: 'cat', photo: null })
    return { id: obj.id, partStyle: window.__rum.store.getState().objects.find((o) => o.id === obj.id).parts.canvas }
  })
  await page.waitForTimeout(1500)
  const after = await page.evaluate((id) => {
    let meshes = 0
    window.__rum.scene.traverse((child) => {
      const material = child.material
      const uniforms = material?.userData?.cozy
      if (uniforms?.uArtworkHasTex?.value > 0.5) meshes++
    })
    const obj = window.__rum.store.getState().objects.find((o) => o.id === id)
    return { artworkMeshes: meshes, storeArtworkId: obj?.parts.canvas?.artworkId ?? null }
  }, prepared?.id)
  artwork = { prepared, after }
} catch (error) {
  artwork = { error: String(error) }
}

// ————— Language switch: RU → EN —————
let language = null
try {
  await page.evaluate(() => window.__rum.settings.getState().setLanguage('en'))
  await page.waitForTimeout(400)
  language = await page.evaluate(() => ({
    language: window.__rum.settings.getState().language,
    documentTitle: document.title,
    englishSettingsButton: [...document.querySelectorAll('button[title]')].some(
      (button) => button.title === 'Settings',
    ),
    englishSaveButton: [...document.querySelectorAll('button[title]')].some((button) => button.title === 'Save'),
  }))
  // back to Russian so the screenshot / default state is unchanged
  await page.evaluate(() => window.__rum.settings.getState().setLanguage('ru'))
  await page.waitForTimeout(200)
} catch (error) {
  language = { error: String(error) }
}

// ————— Editor header: transparent wordmark only, no plaque / no text label —————
let header = null
try {
  header = await page.evaluate(() => {
    const el = document.querySelector('header')
    // SVG <text> nodes also show up in innerText, so measure text only outside
    // the logo to tell a real duplicate label from the wordmark itself.
    const clone = el?.cloneNode(true)
    clone?.querySelectorAll('svg').forEach((node) => node.remove())
    const text = (clone?.innerText ?? '').replace(/\s+/g, ' ').trim()
    const svg = el?.querySelector('svg[aria-label="Homi"]')
    const rect = svg?.getBoundingClientRect()
    return {
      text,
      hasTagline: /3d room builder/i.test(text),
      // a text label next to the logo would be a duplicate
      hasTextLabel: /\bHomi\b/.test(text),
      hasLogo: !!svg,
      logoSize: rect ? { w: Math.round(rect.width), h: Math.round(rect.height) } : null,
      // the header must not carry the cocoa plaque behind the letters
      // (the wordmark's sheen uses borderless <rect>s, the plaque has rx=24/18)
      plaqueRects: el
        ? [...el.querySelectorAll('svg[aria-label="Homi"] rect')].filter((r) => r.hasAttribute('rx')).length
        : 0,
    }
  })
} catch (error) {
  header = { error: String(error) }
}

// ————— Two-level catalog: zones → categories + search —————
let catalogUi = null
try {
  const meta = await page.evaluate(() => window.__rum.meta())
  const count = () => document.querySelectorAll('aside .grid.grid-cols-2 > button').length
  const titles = () =>
    [...document.querySelectorAll('aside .grid.grid-cols-2 > button')].map((b) => b.textContent.trim())
  const before = await page.evaluate(count)
  await page.evaluate(() => window.__rum.ui.getState().setZone('kitchen'))
  await page.waitForTimeout(250)
  const afterZone = await page.evaluate(() => ({
    zone: window.__rum.ui.getState().zone,
    subcategory: window.__rum.ui.getState().subcategory,
    cards: document.querySelectorAll('aside .grid.grid-cols-2 > button').length,
  }))
  await page.evaluate(() => window.__rum.ui.getState().setSubcategory('appliances'))
  await page.waitForTimeout(250)
  const afterCategory = await page.evaluate(() => ({
    subcategory: window.__rum.ui.getState().subcategory,
    cards: document.querySelectorAll('aside .grid.grid-cols-2 > button').length,
    titles: [...document.querySelectorAll('aside .grid.grid-cols-2 > button')].slice(0, 8).map((b) => b.textContent.trim()),
  }))
  await page.evaluate(() => window.__rum.ui.getState().setSearch('чайник'))
  await page.waitForTimeout(250)
  const afterSearch = await page.evaluate(() => ({
    search: window.__rum.ui.getState().search,
    cards: document.querySelectorAll('aside .grid.grid-cols-2 > button').length,
    titles: [...document.querySelectorAll('aside .grid.grid-cols-2 > button')].map((b) => b.textContent.trim()),
  }))
  await page.evaluate(() => {
    window.__rum.ui.getState().setSearch('')
    window.__rum.ui.getState().setZone('all')
    window.__rum.ui.getState().setSubcategory('all')
  })
  catalogUi = { meta, before, afterZone, afterCategory, afterSearch }
} catch (error) {
  catalogUi = { error: String(error) }
}

// ————— Audio engine: context starts, loops attach —————
let audio = null
try {
  audio = await page.evaluate(() => {
    const engine = window.__rum.audio
    const started = engine.ensureRunning()
    engine.setMusic(true, 0.5)
    engine.setSceneObjects({ fireplace: true, cauldron: true })
    return {
      started,
      state: engine.ctx?.state ?? null,
      musicOn: engine.musicOn,
      hasMusicTimer: engine.musicTimer !== null,
    }
  })
  await page.waitForTimeout(1200)
  audio = {
    ...audio,
    ...(await page.evaluate(() => ({
      state: window.__rum.audio.ctx?.state ?? null,
      fireplaceLoop: !!window.__rum.audio.fireplaceNodes,
      cauldronLoop: !!window.__rum.audio.cauldronNodes,
      musicBusGain: +window.__rum.audio.musicBus?.gain.value.toFixed(3),
    }))),
  }
  // stop the music so the oscillator guard only sees the room loops
  await page.evaluate(() => window.__rum.audio.setMusic(false))
  await page.waitForTimeout(200)

  // mute must silence the master bus (setTargetAtTime is asynchronous)
  audio.mute = await page.evaluate(async () => {
    const engine = window.__rum.audio
    engine.setMuted(true)
    await new Promise((resolve) => setTimeout(resolve, 250))
    const mutedGain = engine.master?.gain.value ?? null
    engine.setMuted(false)
    await new Promise((resolve) => setTimeout(resolve, 250))
    const unmutedGain = engine.master?.gain.value ?? null
    return { mutedGain, unmutedGain }
  })

  // structural check: no high-frequency oscillators (the old "pew-pew" bug)
  audio.oscillators = await page.evaluate(async () => {
    const engine = window.__rum.audio
    const ctx = engine.ctx
    const oscillators = []
    engine.setSceneObjects({ fireplace: false, cauldron: false })
    await new Promise((resolve) => setTimeout(resolve, 150))
    const original = ctx.createOscillator.bind(ctx)
    ctx.createOscillator = function wrappedOscillator() {
      const osc = original()
      oscillators.push(osc)
      return osc
    }
    engine.setSceneObjects({ fireplace: true, cauldron: true })
    await new Promise((resolve) => setTimeout(resolve, 2500))
    ctx.createOscillator = original
    engine.setSceneObjects({ fireplace: false, cauldron: false })
    // frequencies are assigned after creation, so read them at the end
    const frequencies = oscillators.map((osc) => +(osc.frequency.value.toFixed(1)))
    return { frequencies, maxFrequency: frequencies.length ? Math.max(...frequencies) : 0 }
  })
  await page.evaluate(() => {
    window.__rum.audio.setMusic(false)
    window.__rum.audio.setSceneObjects({ fireplace: false, cauldron: false })
  })
} catch (error) {
  audio = { error: String(error) }
}

// ————— Save button: the JSON download must actually start —————
let save = null
try {
  const downloadPromise = page.waitForEvent('download', { timeout: 8000 }).catch(() => null)
  await page.getByRole('button', { name: 'Сохранить' }).click()
  const download = await downloadPromise
  if (!download) {
    save = { error: 'no download event' }
  } else {
    const filePath = await download.path()
    const text = fs.readFileSync(filePath, 'utf8')
    const parsed = JSON.parse(text)
    save = {
      filename: download.suggestedFilename(),
      bytes: text.length,
      objects: Array.isArray(parsed.objects) ? parsed.objects.length : null,
      hasSurfaces: !!parsed.surfaces?.floor,
    }
  }
} catch (error) {
  save = { error: String(error) }
}

/** Solid-colour PNG buffer for the upload tests. */
function makeSolidPng(width, height, [r, g, b]) {
  const png = new PNG({ width, height })
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = r
    png.data[i + 1] = g
    png.data[i + 2] = b
    png.data[i + 3] = 255
  }
  return PNG.sync.write(png)
}

// ————— Photo upload: warning (with "don't show again") → cropper → apply —————
let photo = null
try {
  // select the painting so the inspector shows the artwork picker
  await page.evaluate(() => {
    const state = window.__rum.store.getState()
    const painting = state.objects.find((o) => o.type === 'painting')
    if (painting) state.selectObject(painting.id)
  })
  await page.waitForTimeout(500)

  // 900×600 solid image
  const buffer = makeSolidPng(900, 600, [120, 80, 60])
  const input = page.locator('input[type="file"][accept="image/*"]')
  await input.setInputFiles({ name: 'probe-photo.png', mimeType: 'image/png', buffer })
  await page.waitForTimeout(600)

  // 1) the compression warning must appear, with its checkbox
  const warning = await page.evaluate(() => ({
    text: document.body.innerText.includes('ужимается до'),
    checkboxes: document.querySelectorAll('input[type="checkbox"]').length,
    continueButton: [...document.querySelectorAll('button')].some((b) =>
      (b.textContent || '').includes('Продолжить'),
    ),
  }))

  // 2) dismiss it permanently, then continue → cropper
  await page.locator('input[type="checkbox"]').last().click()
  await page.getByRole('button', { name: 'Продолжить' }).click()
  await page.waitForTimeout(900)
  const flag = await page.evaluate(() => window.localStorage.getItem('homi_hide_photo_notice'))

  // 3) cropper: box must keep the frame aspect (0.9 / 0.67) and start centred
  const cropper = await page.evaluate(() => {
    const frame = [...document.querySelectorAll('div')].find((d) => d.style.cursor === 'grab')
    if (!frame) return { found: false }
    const img = frame.querySelector('img')
    const box = [...frame.querySelectorAll('div')].find((d) => d.style.boxShadow)
    const imageRect = img.getBoundingClientRect()
    const boxRect = box.getBoundingClientRect()
    return {
      found: true,
      aspect: +(boxRect.width / boxRect.height).toFixed(3),
      expectedAspect: +(0.9 / 0.67).toFixed(3),
      boxInsideImage:
        boxRect.left >= imageRect.left - 1 &&
        boxRect.top >= imageRect.top - 1 &&
        boxRect.right <= imageRect.right + 1 &&
        boxRect.bottom <= imageRect.bottom + 1,
      image: { width: img.naturalWidth, height: img.naturalHeight },
    }
  })

  // 4) drag the box far outside the photo — it must clamp inside
  let clamp = null
  if (cropper.found) {
    const frame = page.locator('div[style*="cursor: grab"]').first()
    const bounds = await frame.boundingBox()
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
    await page.mouse.down()
    await page.mouse.move(bounds.x + bounds.width + 120, bounds.y + bounds.height + 120, { steps: 6 })
    await page.mouse.up()
    await page.waitForTimeout(300)
    clamp = await page.evaluate(() => {
      const frame = [...document.querySelectorAll('div')].find((d) => d.style.cursor === 'grab')
      const img = frame.querySelector('img')
      const box = [...frame.querySelectorAll('div')].find((d) => d.style.boxShadow)
      const imageRect = img.getBoundingClientRect()
      const boxRect = box.getBoundingClientRect()
      return {
        boxInsideImage:
          boxRect.left >= imageRect.left - 1 &&
          boxRect.top >= imageRect.top - 1 &&
          boxRect.right <= imageRect.right + 1 &&
          boxRect.bottom <= imageRect.bottom + 1,
      }
    })
  }

  // 5) apply
  await page.getByRole('button', { name: 'Применить' }).click()
  await page.waitForTimeout(2500)

  photo = {
    warning,
    flag,
    cropper,
    clamp,
    result: await page.evaluate(async () => {
      const painting = window.__rum.store.getState().objects.find((o) => o.type === 'painting')
      const dataUrl = painting?.parts.canvas?.photo ?? null
      if (!dataUrl) return { photo: null }
      const size = await new Promise((resolve) => {
        const image = new Image()
        image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
        image.onerror = () => resolve(null)
        image.src = dataUrl
      })
      return { photoBytes: dataUrl.length, size }
    }),
  }
} catch (error) {
  photo = { error: String(error) }
}

// 6) second upload must NOT warn again (flag persisted)
try {
  const input = page.locator('input[type="file"][accept="image/*"]')
  await input.setInputFiles({
    name: 'probe-photo-2.png',
    mimeType: 'image/png',
    buffer: makeSolidPng(800, 800, [60, 120, 90]),
  })
  await page.waitForTimeout(800)
  const secondWarning = await page.evaluate(() => ({
    text: document.body.innerText.includes('ужимается до'),
    cropperOpen: !!document.querySelector('div[style*="cursor: grab"]') ||
      [...document.querySelectorAll('div')].some((d) => d.style.cursor === 'grab'),
  }))
  photo = { ...photo, secondWarning }
  // close the cropper left open by the second upload
  await page.getByRole('button', { name: 'Отмена' }).first().click().catch(() => {})
} catch (error) {
  photo = { ...photo, secondWarningError: String(error) }
}

// ————— New presets: load, stats, palette apply without scene reset —————
let presetsProbe = null
try {
  const presetIds = ['detective', 'nordic-kitchen', 'velora-bathroom', 'kyoto-zen']
  const results = []
  for (const id of presetIds) {
    await page.evaluate((presetId) => window.__rum.store.getState().loadPreset(presetId), id)
    await page.waitForTimeout(1200)
    // Screenshot the room so the report can judge exposure and composition.
    const shot = `/tmp/preset-${id}.png`
    await page.screenshot({ path: shot })
    // Real geometry check: Box3 of every object must stay inside the room.
    let probeGeometry = null
    try {
      const geometryResult = await page.evaluate(() => {
        const { scene, store, THREE } = window.__rum
        const boxes = []
        store.getState().objects.forEach((obj) => {
          const group = scene.getObjectByName(obj.id)
          if (!group) {
            boxes.push({ id: obj.id, missing: true })
            return
          }
          const box = new THREE.Box3().setFromObject(group, true)
          boxes.push({
            id: obj.id,
            type: obj.type,
            mount: obj.mount,
            position: { x: +group.position.x.toFixed(3), y: +group.position.y.toFixed(3), z: +group.position.z.toFixed(3) },
            rotationY: +group.rotation.y.toFixed(3),
            scale: +group.scale.x.toFixed(3),
            min: { x: +box.min.x.toFixed(3), y: +box.min.y.toFixed(3), z: +box.min.z.toFixed(3) },
            max: { x: +box.max.x.toFixed(3), y: +box.max.y.toFixed(3), z: +box.max.z.toFixed(3) },
          })
        })
        const problems = []
        boxes.forEach((box) => {
          if (box.missing) {
            problems.push(`${box.id}: group missing`)
            return
          }
          if (box.min.y < -0.005) problems.push(`${box.id} (${box.type}) below floor: y=${box.min.y}`)
          if (box.min.z < -2.505) problems.push(`${box.id} (${box.type}) past back wall: z=${box.min.z}`)
          if (box.min.x < -2.505) problems.push(`${box.id} (${box.type}) past left wall: x=${box.min.x}`)
          if (box.max.x > 2.505 || box.max.z > 2.505) problems.push(`${box.id} (${box.type}) past platform edge`)
          if (box.mount === 'wall' && box.max.y > 3.005) problems.push(`${box.id} (${box.type}) above the wall`)
          // floor items keep a 2 cm clearance from every edge
          if (box.mount === 'floor') {
            if (box.min.x < -2.48) problems.push(`${box.id} (${box.type}) too close to left edge: x=${box.min.x}`)
            if (box.min.z < -2.48) problems.push(`${box.id} (${box.type}) too close to back edge: z=${box.min.z}`)
            if (box.max.x > 2.48) problems.push(`${box.id} (${box.type}) too close to right edge: x=${box.max.x}`)
            if (box.max.z > 2.48) problems.push(`${box.id} (${box.type}) too close to front edge: z=${box.max.z}`)
          }
        })
        // wall items: back plane must sit just in front of the inner wall face
        const gaps = boxes
          .filter((b) => b.mount === 'wall' && !b.missing)
          .map((b) => {
            const depth = b.rotationY > 1.4 || b.rotationY < -1.4 ? b.min.x : b.min.z
            return { id: b.id, type: b.type, gap: +(depth + 2.5).toFixed(4) }
          })
        const gapProblems = gaps.filter((g) => g.gap < 0.004 || g.gap > 0.02)
        gapProblems.forEach((g) => problems.push(`${g.id} (${g.type}) wall gap ${g.gap}`))
        // wall items on the same wall must not overlap (blinds may sit in front
        // of a window, so window/blinds pairs are ignored)
        const wallItems = boxes.filter((b) => b.mount === 'wall' && !b.missing)
        for (let i = 0; i < wallItems.length; i += 1) {
          for (let j = i + 1; j < wallItems.length; j += 1) {
            const a = wallItems[i]
            const b = wallItems[j]
            const aLeft = Math.abs(a.rotationY - Math.PI / 2) < 0.2 || Math.abs(a.rotationY + Math.PI / 2) < 0.2
            const bLeft = Math.abs(b.rotationY - Math.PI / 2) < 0.2 || Math.abs(b.rotationY + Math.PI / 2) < 0.2
            if (aLeft !== bLeft) continue
            const layered =
              a.type === 'blinds' || b.type === 'blinds' ||
              a.type.startsWith('window-') || b.type.startsWith('window-')
            if (layered) continue
            const overlap =
              a.min.x < b.max.x && b.min.x < a.max.x &&
              a.min.y < b.max.y && b.min.y < a.max.y &&
              a.min.z < b.max.z && b.min.z < a.max.z
            if (overlap) problems.push(`${a.id} (${a.type}) overlaps ${b.id} (${b.type})`)
          }
        }
        const offenders = boxes.filter((b) => problems.some((p) => p.startsWith(b.id + ' ')))
        return {
          count: boxes.length,
          problems,
          gaps,
          offenders: offenders.map((b) => ({ id: b.id, type: b.type, min: b.min, max: b.max })),
        }
      })
      probeGeometry = geometryResult
    } catch (error) {
      probeGeometry = { error: String(error) }
    }
    const entry = await page.evaluate((presetId) => {
      const state = window.__rum.store.getState()
      const found = state.objects.every((obj) => {
        const def = obj.type
        return typeof def === 'string'
      })
      // A fresh preset must show no selection and no visible transform gizmo.
      let gizmo = null
      try {
        gizmo = (() => {
          const found = []
          window.__rum.scene?.traverse((obj) => {
            const name = String(obj.type ?? '') + ':' + String(obj.constructor?.name ?? '')
            if (name.toLowerCase().includes('transformcontrols')) {
              found.push({ name, visible: !!obj.visible, parentVisible: !!obj.parent?.visible })
            }
          })
          return { present: found.length, visible: found.filter((f) => f.visible && f.parentVisible).length, details: found }
        })()
      } catch (error) {
        gizmo = `err:${String(error)}`
      }
      const bounds = window.__rum.bounds()
      return {
        id: presetId,
        presetId: state.presetId,
        objects: state.objects.length,
        types: Array.from(new Set(state.objects.map((o) => o.type))),
        ok: found,
        selectedId: state.selectedId ?? null,
        selectedPart: state.selectedPart ?? null,
        gizmo,
        bounds: {
          violations: bounds.violations,
          count: bounds.items.length,
        },
        stats: window.__rum.stats(),
      }
    }, id)
    // Per-preset exposure: average luma + share of blown-out pixels.
    let exposure = null
    try {
      const png = PNG.sync.read(fs.readFileSync(shot))
      const { width, height, data } = png
      const x0 = Math.floor(width * 0.25), x1 = Math.floor(width * 0.72)
      const y0 = Math.floor(height * 0.08), y1 = Math.floor(height * 0.95)
      let sum = 0, n = 0, blown = 0
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * width + x) * 4
          const luma = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
          sum += luma
          n++
          if (luma > 248) blown++
        }
      }
      exposure = { avgLuma: +(sum / Math.max(1, n)).toFixed(2), blownPct: +((100 * blown) / Math.max(1, n)).toFixed(2) }
    } catch (error) {
      exposure = { error: String(error) }
    }
    results.push({ ...entry, realGeometry: probeGeometry, exposure })
  }
  // palette apply must repaint, not rebuild the scene
  await page.evaluate(() => window.__rum.store.getState().loadPreset('detective'))
  await page.waitForTimeout(900)
  const beforePalette = await page.evaluate(() => ({
    objects: window.__rum.store.getState().objects.length,
    ids: window.__rum.store.getState().objects.map((o) => o.id),
  }))
  await page.evaluate(() => window.__rum.store.getState().applyPalette('velora-bathroom'))
  await page.waitForTimeout(900)
  const afterPalette = await page.evaluate(() => ({
    objects: window.__rum.store.getState().objects.length,
    ids: window.__rum.store.getState().objects.map((o) => o.id),
    wall: window.__rum.store.getState().surfaces.wallBack.color,
    floor: window.__rum.store.getState().surfaces.floor.color,
    stats: window.__rum.stats(),
  }))
  presetsProbe = {
    results,
    palette: {
      before: beforePalette,
      after: afterPalette,
      sameObjects:
        beforePalette.ids.length === afterPalette.ids.length &&
        beforePalette.ids.every((id, index) => id === afterPalette.ids[index]),
    },
  }
  await page.evaluate(() => window.__rum.store.getState().loadPreset('vintage'))
  await page.waitForTimeout(800)
} catch (error) {
  presetsProbe = { error: String(error) }
}

// ————— Settings modal: nothing clipped, close always reachable —————
let modal = null
try {
  const measureModal = () =>
    page.evaluate(() => {
      const panel = document.querySelector('.homi-modal')
      if (!panel) return { open: false }
      const box = (el) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        return {
          x: +r.x.toFixed(1),
          y: +r.y.toFixed(1),
          w: +r.width.toFixed(1),
          h: +r.height.toFixed(1),
          top: +r.top.toFixed(1),
          bottom: +r.bottom.toFixed(1),
        }
      }
      const body = panel.querySelector('.homi-modal-body')
      const closeBtn = panel.querySelector('.homi-modal-foot button')
      const toggle = panel.querySelector('button[role="switch"]')
      const slider = panel.querySelector('input[type="range"]')
      const pr = panel.getBoundingClientRect()
      const inPanel = (el) => {
        if (!el) return false
        const r = el.getBoundingClientRect()
        return r.top >= pr.top - 0.5 && r.bottom <= pr.bottom + 0.5
      }
      return {
        open: true,
        viewport: { w: window.innerWidth, h: window.innerHeight },
        panel: box(panel),
        body: box(body),
        close: box(closeBtn),
        toggle: box(toggle),
        slider: box(slider),
        bodyScrolls: !!body && body.scrollHeight > body.clientHeight + 1,
        panelFits: pr.top >= -0.5 && pr.bottom <= window.innerHeight + 0.5,
        closeReachable: !!closeBtn && closeBtn.getBoundingClientRect().bottom <= window.innerHeight + 0.5,
        toggleInside: inPanel(toggle),
      }
    })

  await page.click('button[title="Настройки"]')
  await page.waitForTimeout(400)
  const atLarge = await measureModal()
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.waitForTimeout(400)
  const at720 = await measureModal()
  await page.setViewportSize({ width: 1024, height: 640 })
  await page.waitForTimeout(400)
  const at640 = await measureModal()
  await page.setViewportSize({ width: 800, height: 600 })
  await page.waitForTimeout(400)
  const atSmall = await measureModal()
  await page.evaluate(() => document.querySelector('.homi-modal-foot button')?.click())
  await page.waitForTimeout(300)
  const closed = await page.evaluate(() => !document.querySelector('.homi-modal'))
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.waitForTimeout(300)
  modal = { atLarge, at720, at640, atSmall, closed }
} catch (error) {
  modal = { error: String(error) }
}

// ————— Overlapping objects: repeated click cycles, x-ray highlight —————
let pick = null
try {
  await page.evaluate(() => window.__rum.store.getState().loadPreset('alchemist'))
  await page.waitForTimeout(900)
  const placed = await page.evaluate(() => {
    const s = window.__rum.store.getState()
    const before = new Set(s.objects.map((o) => o.id))
    s.addObject('nightstand')
    s.addObject('cauldron')
    const st = window.__rum.store.getState()
    const night = st.objects.find((o) => o.type === 'nightstand' && !before.has(o.id))
    const caul = st.objects.find((o) => o.type === 'cauldron' && !before.has(o.id))
    // shrink the cauldron and drop it right inside the nightstand
    st.setObjectScale(caul.id, 0.5)
    st.setObjectPosition(night.id, 0.6, 0, 0.6)
    st.setObjectPosition(caul.id, 0.6, 0, 0.6)
    const THREE = window.__rum.THREE
    const v = new THREE.Vector3(0.6, 0.3, 0.6).project(window.__rum.camera)
    const r = document.querySelector('canvas').getBoundingClientRect()
    return {
      night: night.id,
      cauldron: caul.id,
      nx: v.x,
      ny: v.y,
      x: r.left + (v.x * 0.5 + 0.5) * r.width,
      y: r.top + (-v.y * 0.5 + 0.5) * r.height,
    }
  })
  await page.waitForTimeout(600)
  const candidates = await page.evaluate(
    ({ nx, ny }) => window.__rum.pickAt(nx, ny),
    { nx: placed.nx, ny: placed.ny },
  )
  const pickLog = []
  const markPick = async (label) => {
    pickLog.push({
      label,
      at: Date.now(),
      ...(await page.evaluate(
        ({ nx, ny }) => {
          const st = window.__rum.store.getState()
          let gizmo = null
          window.__rum.scene.traverse((o) => {
            if (o.isTransformControls) {
              gizmo = { axis: o.axis, dragging: o.dragging, visible: o.visible, object: o.object?.name ?? null }
            }
          })
          return {
            selectedId: st.selectedId,
            dragId: st.dragId,
            dragSource: st.dragSource,
            gizmo,
            candidates: window.__rum.pickAt(nx, ny),
            objects: st.objects
              .filter((o) => o.type === 'nightstand' || o.type === 'cauldron')
              .map((o) => ({ id: o.id, x: +o.x.toFixed(3), y: +o.y.toFixed(3), z: +o.z.toFixed(3) })),
          }
        },
        { nx: placed.nx, ny: placed.ny },
      )),
    })
  }
  await markPick('before')
  await page.mouse.click(placed.x, placed.y)
  await page.waitForTimeout(400)
  const first = await page.evaluate(() => window.__rum.store.getState().selectedId)
  await markPick('first')
  await page.mouse.click(placed.x, placed.y)
  await page.waitForTimeout(400)
  const second = await page.evaluate(() => window.__rum.store.getState().selectedId)
  await markPick('second')
  await page.mouse.click(placed.x, placed.y)
  await page.waitForTimeout(400)
  const third = await page.evaluate(() => window.__rum.store.getState().selectedId)
  await markPick('third')
  const highlight = await page.evaluate(() => {
    const found = []
    window.__rum.scene.traverse((o) => {
      if (o.isLineSegments) {
        found.push({
          visible: o.visible,
          depthTest: o.material?.depthTest ?? null,
          renderOrder: o.renderOrder,
        })
      }
    })
    return found
  })
  pick = {
    ...placed,
    candidates,
    first,
    second,
    third,
    cycled: first !== second && second !== third,
    pickLog,
    highlight,
  }
  await page.evaluate(() => window.__rum.store.getState().loadPreset('vintage'))
  await page.waitForTimeout(600)
} catch (error) {
  pick = { error: String(error) }
}

// ————— Lighting: magical dusk keeps bloom/local lights bounded —————
let light = null
try {
  await page.evaluate(() => {
    const st = window.__rum.store.getState()
    st.loadPreset('alchemist')
    st.applyLightingPreset('magical-dusk')
  })
  await page.waitForTimeout(1400)
  light = await page.evaluate(() => {
    const { scene, store } = window.__rum
    const spots = []
    const points = []
    const emissive = []
    scene.traverse((o) => {
      if (o.isSpotLight) {
        let targetInScene = false
        let current = o.target
        while (current) {
          if (current === scene) {
            targetInScene = true
            break
          }
          current = current.parent
        }
        spots.push({
          distance: o.distance,
          decay: o.decay,
          castShadow: o.castShadow,
          targetInScene,
          position: o.position.toArray().map((v) => +v.toFixed(2)),
          target: o.target.position.toArray().map((v) => +v.toFixed(2)),
        })
      }
      if (o.isPointLight) {
        points.push({ distance: o.distance, decay: o.decay, intensity: +o.intensity.toFixed(2) })
      }
      const material = o.material
      if (material?.emissiveIntensity > 0) emissive.push(+material.emissiveIntensity.toFixed(2))
    })
    return {
      preset: store.getState().lighting.presetId,
      bloom: store.getState().lighting.bloom,
      spots,
      points,
      emissiveMax: Math.max(0, ...emissive),
    }
  })
} catch (error) {
  light = { error: String(error) }
}

const shot = `/tmp/probe-${Date.now()}.png`
await page.screenshot({ path: shot })

let pixelSummary = null
if (fs.existsSync(shot)) {
  const png = PNG.sync.read(fs.readFileSync(shot))
  const { width, height, data } = png
  // central 3D viewport area (skip left catalog ~300px and right panel ~360px)
  const x0 = Math.floor(width * 0.25), x1 = Math.floor(width * 0.72)
  const y0 = Math.floor(height * 0.08), y1 = Math.floor(height * 0.95)
  let sum = 0, n = 0, bright = 0, colored = 0
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4
      const r = data[i], g = data[i + 1], b = data[i + 2]
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
      sum += luma
      n++
      if (luma > 60) bright++
      if (Math.max(r, g, b) - Math.min(r, g, b) > 24) colored++
    }
  }
  pixelSummary = {
    region: [x0, y0, x1, y1],
    avgLuma: +(sum / Math.max(1, n)).toFixed(2),
    brightPct: +((100 * bright) / Math.max(1, n)).toFixed(2),
    coloredPct: +((100 * colored) / Math.max(1, n)).toFixed(2),
  }
}

const report = [
  '=== CANVAS ===',
  '```json',
  JSON.stringify(canvasInfo),
  '```',
  '=== STATS ===',
  '```json',
  JSON.stringify(stats, null, 2),
  '```',
  '=== RECOLOUR ===',
  '```json',
  JSON.stringify(recolour),
  '```',
  '=== SPLASH / MENU ===',
  '```json',
  JSON.stringify({ splash, menu }, null, 2),
  '```',
  '=== ARTWORK ===',
  '```json',
  JSON.stringify(artwork),
  '```',
  '=== LANGUAGE ===',
  '```json',
  JSON.stringify(language),
  '```',
  '=== HEADER ===',
  '```json',
  JSON.stringify(header),
  '```',
  '=== CATALOG ===',
  '```json',
  JSON.stringify(catalogUi, null, 2),
  '```',
  '=== AUDIO ===',
  '```json',
  JSON.stringify(audio),
  '```',
  '=== SAVE ===',
  '```json',
  JSON.stringify(save),
  '```',
  '=== PHOTO ===',
  '```json',
  JSON.stringify(photo),
  '```',
  '=== SHAPES ===',
  '```json',
  JSON.stringify(shapes),
  '```',
  '=== FIT ===',
  '```json',
  JSON.stringify(fitProbe),
  '```',
  '=== FLOOR CLAMP ===',
  '```json',
  JSON.stringify(floorClamp),
  '```',
  '=== MODAL ===',
  '```json',
  JSON.stringify(modal),
  '```',
  '=== PICK ===',
  '```json',
  JSON.stringify(pick),
  '```',
  '=== LIGHT ===',
  '```json',
  JSON.stringify(light),
  '```',
  '=== PRESETS ===',
  '```json',
  JSON.stringify(presetsProbe, null, 2),
  '```',
  '=== PIXELS ===',
  '```json',
  JSON.stringify(pixelSummary),
  '```',
  '=== CONSOLE (first 80) ===',
  '```',
  logs.slice(0, 80).join('\n'),
  '```',
].join('\n')

console.log(report)

// Also persist for the workflow's report step (run logs are not downloadable
// from this sandbox).
const outFile = process.env.PROBE_OUT ?? 'probe-result.md'
fs.writeFileSync(outFile, report)

await browser.close()
