import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/* ------------------------------------------------------------------ *
 *  MAISON ZAYA — the hero bag, built procedurally in three.js.
 *  No downloaded model: every panel, the clasp, the handle and the
 *  stitching lines are geometry generated here, so the product on
 *  screen is our own asset.
 * ------------------------------------------------------------------ */

const W = 2.15 // width
const H = 1.62 // height
const D = 0.92 // depth
const BODY_TOP = H / 2 - 0.26

/* ---------------- procedural leather maps ---------------- */

function pebbleHeight(size = 512) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  // pebble grain: many soft blobs of slightly different height
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const r = 1.2 + Math.random() * 4.2
    const v = 108 + Math.random() * 40
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(${v},${v},${v},0.85)`)
    g.addColorStop(1, 'rgba(128,128,128,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // a few creases
  ctx.strokeStyle = 'rgba(70,70,70,0.35)'
  for (let i = 0; i < 40; i++) {
    ctx.lineWidth = 0.6 + Math.random()
    ctx.beginPath()
    const y0 = Math.random() * size
    ctx.moveTo(0, y0)
    ctx.bezierCurveTo(
      size * 0.3, y0 + (Math.random() - 0.5) * 40,
      size * 0.7, y0 + (Math.random() - 0.5) * 40,
      size, y0 + (Math.random() - 0.5) * 20,
    )
    ctx.stroke()
  }
  return ctx.getImageData(0, 0, size, size)
}

function normalFromHeight(img, strength = 2.2) {
  const { width: w, height: h, data } = img
  const out = new Uint8Array(w * h * 4)
  const at = (x, y) => data[((y + h) % h) * w * 4 + ((x + w) % w) * 4]
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = at(x - 1, y)
      const r = at(x + 1, y)
      const u = at(x, y - 1)
      const d = at(x, y + 1)
      const dx = ((r - l) / 255) * strength
      const dy = ((d - u) / 255) * strength
      const nx = -dx
      const ny = -dy
      const nz = 1
      const len = Math.hypot(nx, ny, nz)
      const i = (y * w + x) * 4
      out[i] = ((nx / len) * 0.5 + 0.5) * 255
      out[i + 1] = ((ny / len) * 0.5 + 0.5) * 255
      out[i + 2] = ((nz / len) * 0.5 + 0.5) * 255
      out[i + 3] = 255
    }
  }
  return out
}

function roughFromHeight(img) {
  const { width: w, height: h, data } = img
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  const out = ctx.createImageData(w, h)
  for (let i = 0; i < w * h; i++) {
    const v = data[i * 4]
    const r = 150 + (v - 128) * 0.7 // 0.42 .. 0.72 roughness
    out.data[i * 4] = r
    out.data[i * 4 + 1] = r
    out.data[i * 4 + 2] = r
    out.data[i * 4 + 3] = 255
  }
  ctx.putImageData(out, 0, 0)
  return c
}

function leatherTextures() {
  const img = pebbleHeight(512)
  const c = document.createElement('canvas')
  c.width = c.height = 512
  c.getContext('2d').putImageData(img, 0, 0)
  const normalTex = new THREE.CanvasTexture(c)
  normalTex.colorSpace = THREE.NoColorSpace

  const data = new ImageData(new Uint8ClampedArray(normalFromHeight(img, 2.4)), 512, 512)
  const nc = document.createElement('canvas')
  nc.width = nc.height = 512
  nc.getContext('2d').putImageData(data, 0, 0)
  const n = new THREE.CanvasTexture(nc)
  n.colorSpace = THREE.NoColorSpace

  const r = new THREE.CanvasTexture(roughFromHeight(img))
  r.colorSpace = THREE.NoColorSpace

  for (const t of [n, r]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(4.6, 4.6)
    t.anisotropy = 4
  }
  normalTex.wrapS = normalTex.wrapT = THREE.RepeatWrapping
  return { normal: n, roughness: r }
}

function logoTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 160
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#d8b878'
  ctx.font = '500 74px "Cormorant Garamond", Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const text = 'MAISON ZAYA'
  // letter-spaced wordmark
  const spacing = 22
  const widths = [...text].map((ch) => ctx.measureText(ch).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1)
  let x = (c.width - total) / 2
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], x + widths[i] / 2, c.height / 2)
    x += widths[i] + spacing
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/* ---------------- environment ---------------- */

function buildEnvironment(renderer) {
  const env = new THREE.Scene()
  const add = (color, intensity, w, h, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    )
    m.position.set(...pos)
    if (rot) m.rotation.set(...rot)
    env.add(m)
    return m
  }
  // soft studio: big top light, warm strip left, gold rim right, dim floor
  add(0xffffff, 2.6, 14, 14, [0, 8, 0], [Math.PI / 2, 0, 0])
  add(0xffe6c0, 2.2, 8, 3.2, [-6, 2.2, 1.5], [0, Math.PI / 2.4, 0])
  add(0xffcf8a, 3.2, 5, 2.4, [6, 1.4, -1.2], [0, -Math.PI / 2.2, 0])
  add(0xffd9a8, 1.1, 8, 3, [0, 1.2, -7], [0, 0, 0])
  add(0x0b0a08, 1, 20, 20, [0, -6, 0], [-Math.PI / 2, 0, 0])

  const pmrem = new THREE.PMREMGenerator(renderer)
  const tex = pmrem.fromScene(env, 0.035).texture
  pmrem.dispose()
  return tex
}

/* ---------------- geometry helpers ---------------- */

function taper(geo, xAmount = 0.1, zAmount = 0.06) {
  geo.computeBoundingBox()
  const { min, max } = geo.boundingBox
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    const t = (y - min.y) / (max.y - min.y || 1)
    const sx = 1 - xAmount * t
    const sz = 1 - zAmount * t
    pos.setX(i, pos.getX(i) * sx)
    pos.setZ(i, pos.getZ(i) * sz)
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}

function rounded(w, h, d, r = 0.06) {
  return new RoundedBoxGeometry(w, h, d, 4, r)
}

/* ---------------- the bag ---------------- */

function buildBag(mats) {
  const group = new THREE.Group()

  /* --- lower body (solid, tapered) --- */
  const bodyH = BODY_TOP + H / 2
  const body = new THREE.Mesh(taper(rounded(W, bodyH, D, 0.1), -0.075, -0.05), mats.leather)
  body.position.y = (BODY_TOP - H / 2) / 2
  group.add(body)

  /* --- rim walls around the opening --- */
  const rimH = 0.26
  const rimY = BODY_TOP + rimH / 2
  const tTop = 1.06 // the body is wider at the rim, like the reference
  const walls = [
    [W * tTop * 0.97, rimH, 0.075, 0, rimY, (D / 2) * tTop],
    [W * tTop * 0.97, rimH, 0.075, 0, rimY, -(D / 2) * tTop],
    [0.075, rimH, D * 0.86, (W / 2) * tTop, rimY, 0],
    [0.075, rimH, D * 0.86, -(W / 2) * tTop, rimY, 0],
  ]
  for (const [w, h, d, x, y, z] of walls) {
    const m = new THREE.Mesh(rounded(w, h, d, 0.03), mats.leather)
    m.position.set(x, y, z)
    group.add(m)
  }

  /* --- interior lining --- */
  const lining = new THREE.Mesh(
    new THREE.PlaneGeometry(W * tTop * 0.9, D * tTop * 0.86),
    mats.suede,
  )
  lining.rotation.x = -Math.PI / 2
  lining.position.y = BODY_TOP + 0.012
  group.add(lining)

  // divider wall inside
  const divider = new THREE.Mesh(rounded(W * tTop * 0.86, 0.16, 0.03, 0.01), mats.suede)
  divider.position.set(0, BODY_TOP + 0.09, 0)
  group.add(divider)

  // warm light spilling out of the open bag
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(W * tTop * 0.86, D * tTop * 0.8),
    new THREE.MeshBasicMaterial({
      color: 0xffb265,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  glow.rotation.x = -Math.PI / 2
  glow.position.y = BODY_TOP + 0.02
  group.add(glow)

  const innerLight = new THREE.PointLight(0xffb066, 0, 1.6, 2)
  innerLight.position.set(0, BODY_TOP + 0.12, 0)
  group.add(innerLight)

  /* --- flap (hinged at the back-top edge) --- */
  const flap = new THREE.Group()
  flap.position.set(0, H / 2, (-D / 2) * tTop)
  group.add(flap)

  // top cover
  const cover = new THREE.Mesh(rounded(W * 1.06, 0.075, D * 1.02, 0.045), mats.leather)
  cover.position.set(0, 0, (D / 2) * tTop)
  flap.add(cover)

  // front drop: trapezoid with cut bottom corners
  const fw = W * 1.06
  const fh = 0.6
  const cut = 0.17
  const shape = new THREE.Shape()
  shape.moveTo(-fw / 2, 0)
  shape.lineTo(fw / 2, 0)
  shape.lineTo(fw / 2, -fh + cut)
  shape.lineTo(fw / 2 - cut, -fh)
  shape.lineTo(-fw / 2 + cut, -fh)
  shape.lineTo(-fw / 2, -fh + cut)
  shape.closePath()
  const dropGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.018,
    bevelSegments: 3,
    curveSegments: 4,
  })
  dropGeo.center()
  const drop = new THREE.Mesh(dropGeo, mats.leather)
  drop.position.set(0, -fh / 2 + 0.02, D * tTop + 0.055)
  flap.add(drop)

  /* --- clasp --- */
  const clasp = new THREE.Group()
  clasp.position.set(0, -0.29, D * tTop + 0.125)
  flap.add(clasp)

  const plate = new THREE.Mesh(rounded(0.46, 0.25, 0.045, 0.02), mats.gold)
  clasp.add(plate)

  const bar = new THREE.Mesh(rounded(0.07, 0.3, 0.075, 0.018), mats.gold)
  bar.position.z = 0.035
  clasp.add(bar)

  for (const [x, y] of [
    [-0.18, 0.085],
    [0.18, 0.085],
    [-0.18, -0.085],
    [0.18, -0.085],
  ]) {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.02, 12), mats.gold)
    screw.rotation.x = Math.PI / 2
    screw.position.set(x, y, 0.024)
    clasp.add(screw)
  }

  /* --- embossed wordmark on the flap --- */
  const logo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.122),
    new THREE.MeshBasicMaterial({
      map: logoTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  )
  logo.position.set(0, -0.53, D * tTop + 0.112)
  flap.add(logo)

  /* --- top handle --- */
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.44, H / 2 - 0.03, 0),
    new THREE.Vector3(-0.47, H / 2 + 0.26, 0.02),
    new THREE.Vector3(-0.24, H / 2 + 0.5, 0.03),
    new THREE.Vector3(0, H / 2 + 0.56, 0.035),
    new THREE.Vector3(0.24, H / 2 + 0.5, 0.03),
    new THREE.Vector3(0.47, H / 2 + 0.26, 0.02),
    new THREE.Vector3(0.44, H / 2 - 0.03, 0),
  ])
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 96, 0.05, 14, false), mats.leather)
  group.add(handle)

  for (const sx of [-1, 1]) {
    const anchor = new THREE.Mesh(rounded(0.1, 0.09, 0.09, 0.02), mats.gold)
    anchor.position.set(sx * 0.44, H / 2 - 0.02, 0)
    group.add(anchor)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 10, 20), mats.gold)
    ring.position.set(sx * 0.44, H / 2 + 0.04, 0)
    ring.rotation.y = Math.PI / 2
    group.add(ring)
  }

  /* --- side D-rings + hanging shoulder strap (left side) --- */
  for (const sx of [-1, 1]) {
    const dring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 10, 22), mats.gold)
    dring.position.set(sx * (W / 2) * 0.97, H / 2 - 0.12, 0)
    dring.rotation.y = Math.PI / 2
    group.add(dring)
  }

  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.02, H / 2 - 0.16, 0.02),
    new THREE.Vector3(1.1, 0.18, 0.18),
    new THREE.Vector3(1.04, -0.24, 0.26),
    new THREE.Vector3(0.88, -0.5, 0.22),
    new THREE.Vector3(0.62, -0.58, 0.12),
  ])
  const strap = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 64, 0.028, 10, false), mats.leather)
  group.add(strap)

  const clip = new THREE.Mesh(rounded(0.05, 0.11, 0.05, 0.015), mats.gold)
  clip.position.set(1.02, H / 2 - 0.1, 0.03)
  group.add(clip)

  /* --- feet --- */
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16), mats.gold)
      foot.position.set(sx * (W / 2) * 0.82, -H / 2 - 0.008, sz * (D / 2) * 0.72)
      group.add(foot)
    }
  }

  return { group, flap, bar, glow, innerLight, cover }
}

/* ---------------- scene ---------------- */

export function createBagScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  scene.environment = buildEnvironment(renderer)

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60)

  const tex = leatherTextures()
  const mats = {
    leather: new THREE.MeshPhysicalMaterial({
      color: 0x0a0908,
      roughness: 0.62,
      metalness: 0,
      normalMap: tex.normal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: tex.roughness,
      clearcoat: 0.35,
      clearcoatRoughness: 0.55,
      envMapIntensity: 1.15,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xd9b46b,
      metalness: 1,
      roughness: 0.22,
      envMapIntensity: 1.7,
    }),
    suede: new THREE.MeshStandardMaterial({
      color: 0x16120f,
      roughness: 0.95,
      metalness: 0,
      envMapIntensity: 0.5,
    }),
  }

  const bag = buildBag(mats)
  const pivot = new THREE.Group()
  pivot.add(bag.group)
  scene.add(pivot)

  // key / rim / fill
  const key = new THREE.DirectionalLight(0xffe0b5, 2.6)
  key.position.set(-3.4, 4.6, 4.2)
  scene.add(key)

  const rim = new THREE.DirectionalLight(0xffb877, 3.4)
  rim.position.set(4.2, 1.6, -2.6)
  scene.add(rim)

  const fill = new THREE.DirectionalLight(0xa9c0ff, 0.5)
  fill.position.set(2.5, -2, 3)
  scene.add(fill)

  // front wash: makes the pebble grain and the gold clasp read on the flap
  const front = new THREE.DirectionalLight(0xfff1da, 1.5)
  front.position.set(0.9, 1.1, 4.6)
  scene.add(front)

  scene.add(new THREE.AmbientLight(0xffffff, 0.12))

  // contact shadow
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = shadowCanvas.height = 256
  const sctx = shadowCanvas.getContext('2d')
  const g = sctx.createRadialGradient(128, 128, 8, 128, 128, 126)
  g.addColorStop(0, 'rgba(0,0,0,0.85)')
  g.addColorStop(0.45, 'rgba(0,0,0,0.35)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  sctx.fillStyle = g
  sctx.fillRect(0, 0, 256, 256)
  const shadowTex = new THREE.CanvasTexture(shadowCanvas)
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.1),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -H / 2 - 0.02
  scene.add(shadow)

  /* ---- camera keyframes per hero stage ---- */
  const KEYS = [
    { p: new THREE.Vector3(2.0, 0.5, 6.05), t: new THREE.Vector3(0.92, -0.02, 0), fov: 34 },
    { p: new THREE.Vector3(2.05, 0.02, 2.55), t: new THREE.Vector3(0.42, -0.12, 0.22), fov: 30 },
    { p: new THREE.Vector3(0.5, 0.5, 2.55), t: new THREE.Vector3(0.02, 0.5, 0.5), fov: 24 },
    { p: new THREE.Vector3(0.45, 1.9, 2.25), t: new THREE.Vector3(0, 0.5, 0.02), fov: 34 },
  ]

  const state = {
    progress: 0,
    pointer: new THREE.Vector2(0, 0),
    mobile: false,
    running: true,
  }

  const camPos = new THREE.Vector3()
  const camTarget = new THREE.Vector3()
  const tmpA = new THREE.Vector3()
  const tmpB = new THREE.Vector3()

  function lerpKeys(p) {
    const n = KEYS.length - 1
    const x = Math.min(Math.max(p, 0), 1) * n
    const i = Math.min(Math.floor(x), n - 1)
    const f = x - i
    // ease each segment
    const e = f * f * (3 - 2 * f)
    tmpA.copy(KEYS[i].p).lerp(KEYS[i + 1].p, e)
    tmpB.copy(KEYS[i].t).lerp(KEYS[i + 1].t, e)
    camPos.copy(tmpA)
    camTarget.copy(tmpB)
    const fov = KEYS[i].fov + (KEYS[i + 1].fov - KEYS[i].fov) * e
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(rect.width, 1)
    const h = Math.max(rect.height, 1)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    state.mobile = w < 760
    bag.group.scale.setScalar(state.mobile ? 0.94 : 1)
    shadow.scale.setScalar(state.mobile ? 0.95 : 1)
  }

  function setProgress(p) {
    state.progress = Math.min(Math.max(p, 0), 1)
  }

  const clock = new THREE.Clock()

  function frame() {
    if (!state.running) return
    const t = clock.getElapsedTime()
    const p = state.progress

    // clasp turns between 42% and 68%
    const turn = THREE.MathUtils.clamp((p - 0.42) / 0.24, 0, 1)
    bag.bar.rotation.y = turn * (Math.PI / 2)

    // flap opens from 74%
    const open = THREE.MathUtils.clamp((p - 0.74) / 0.22, 0, 1)
    const eased = open * open * (3 - 2 * open)
    bag.flap.rotation.x = -eased * 1.55
    bag.cover.rotation.x = eased * 0.02

    bag.innerLight.intensity = eased * 2.6
    bag.glow.material.opacity = eased * 0.75

    // camera
    lerpKeys(p)
    const idle = Math.sin(t * 0.55) * 0.012
    const pointerX = state.pointer.x * (state.mobile ? 0.12 : 0.24)
    const pointerY = state.pointer.y * (state.mobile ? 0.08 : 0.16)

    // on phones the copy sits below the canvas, so the bag must be centred:
    // pull both the camera and its target toward x=0 together
    const mf = state.mobile ? 0.16 : 1
    camera.position.set(camPos.x * mf, camPos.y + idle + pointerY, camPos.z)
    camera.position.x += pointerX
    camera.lookAt(camTarget.x * mf + pointerX * 0.25, camTarget.y + idle * 0.5, camTarget.z)

    // slow turn of the product itself
    pivot.rotation.y = THREE.MathUtils.lerp(-0.34, 0.16, p) + Math.sin(t * 0.4) * 0.02
    pivot.position.y = Math.sin(t * 0.8) * 0.012

    renderer.render(scene, camera)
    requestAnimationFrame(frame)
  }

  resize()
  requestAnimationFrame(frame)

  return {
    setProgress,
    resize,
    setPointer(x, y) {
      state.pointer.set(x, y)
    },
    dispose() {
      state.running = false
      renderer.dispose()
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) {
          const m = o.material
          Object.values(m).forEach((v) => {
            if (v && v.isTexture) v.dispose()
          })
          m.dispose()
        }
      })
    },
  }
}
