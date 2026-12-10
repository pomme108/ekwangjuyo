import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF, useTexture } from '@react-three/drei'
import { Box3, Plane, Vector3, SRGBColorSpace } from 'three'
import models from './showroom-models.json'
import './scss/product-showroom.scss'

const base = `${import.meta.env.BASE_URL}models/product-showroom/`
const cutlery = {
  id: 'cutlery-set',
  name: '숟가락·젓가락 세트',
  variants: [
    ['크림화이트', '#f1e2c8', 'cream-white'],
    ['브라운', '#976943', 'brown'],
    ['핑크', '#e790a0', 'pink'],
    ['그레이', '#818a93', 'gray'],
  ].map(([name, color, finish]) => ({
    name, color, url: `cutlery-${finish}.glb`, thumb: `cutlery-${finish}.webp`,
  })),
}
const defaultTable = models.tables.find(table => table.key === 'oak')
const surface = 0.7435
const tablePlane = new Plane(new Vector3(0, 1, 0), -surface)
const camera = { position: [1.18, 1.59, 1.74], fov: 34 }
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value))

// Table coordinates in metres; clockwise from the near-left chair.
const seats = [[-0.40, 1], [-0.40, -1], [0.40, -1], [0.40, 1]]
function roleOf(item) {
  if (item.id === 'cutlery-set') return 'cutlery'
  if (/밥그릇/.test(item.name)) return 'rice'
  if (/국그릇/.test(item.name)) return 'soup'
  if (/머그|잔|컵/.test(item.name)) return 'cup'
  if (/수저받침/.test(item.name)) return 'rest'
  if (/종지/.test(item.name)) return 'sauce'
  if (/찬기/.test(item.name)) return 'side'
  return 'plate'
}
const personal = {
  rice: [-0.095, 0.255], soup: [0.075, 0.255],
  cutlery: [0.205, 0.255], cup: [0.205, 0.105], rest: [0.205, 0.175],
}
const sharedRoles = ['sauce', 'side', 'plate']
const capacity = role => ['side', 'plate'].includes(role) ? 2 : 4
function arrange(entries) {
  const people = Math.max(0, ...entries.filter(e => !sharedRoles.includes(e.role)).map(e => e.seat + 1))
  const compact = people <= 2
  const center = compact ? -0.40 : 0
  const plates = entries.filter(e => e.role === 'plate')
  const sides = entries.filter(e => e.role === 'side')
  const sauces = entries.filter(e => e.role === 'sauce')
  return entries.map(e => {
    let x, z, rotation = 0
    if (e.role === 'plate') {
      const i = plates.indexOf(e)
      x = plates.length === 2 ? (i === 0 ? -0.40 : 0.40) : center
      z = 0
    } else if (e.role === 'side') {
      const i = sides.indexOf(e)
      x = plates.length === 2 ? (i === 0 ? -0.65 : 0.65)
        : sides.length === 2 ? (compact ? center + (i === 0 ? -0.25 : 0.25) : (i === 0 ? -0.40 : 0.40))
        : center + (plates.length ? 0.25 : 0)
      z = 0
    } else if (e.role === 'sauce') {
      const i = sauces.indexOf(e)
      const cx = i < 2 ? -0.40 : 0.40
      x = cx + (i % 2 === 0 ? -0.22 : 0.22)
      z = i % 2 === 0 ? 0.13 : -0.13
    } else {
      const [cx, side] = seats[e.seat]
      const [dx, depth] = personal[e.role]
      x = cx + dx * side
      z = depth * side
      rotation = side === 1 ? 0 : Math.PI
    }
    return {...e, anchorX:x, anchorZ:z, x:e.manualX ?? x, z:e.manualZ ?? z, rotation:rotation+(e.turn || 0)}
  })
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed
      ? <p className="kw3d-status" role="status">3D 화면을 열 수 없습니다. 모델 파일 또는 브라우저의 WebGL 설정을 확인해 주세요.</p>
      : this.props.children
  }
}

function useModel(variant) {
  const { scene } = useGLTF(base + variant.url)
  return useMemo(() => {
    const original = variant.node
      ? scene.children.find(child => child.name.startsWith(variant.node))
      : scene
    if (!original) throw new Error(`Missing model node: ${variant.node}`)
    const object = original.clone(true)
    object.updateMatrixWorld(true)
    const bounds = new Box3().setFromObject(object)
    const center = bounds.getCenter(new Vector3())
    return { object, bounds, center }
  }, [scene, variant.node])
}

function Lighting() {
  return <>
    <hemisphereLight args={['#f7f8ff', '#a28e73', 2.05]} />
    <directionalLight position={[3, 6, 4]} intensity={2.05} />
    <directionalLight position={[-2, 2, -3]} intensity={0.7} />
  </>
}

function ProductModel({ variant }) {
  const { object, bounds, center } = useModel(variant)
  const size = bounds.getSize(new Vector3())
  const scale = 1.8 / Math.max(size.x, size.y, size.z)
  return <group scale={scale}>
    <group position={[-center.x, -center.y, -center.z]}><primitive object={object} /></group>
  </group>
}

function CustomTableSurface({ image }) {
  const texture = useTexture(image)
  texture.colorSpace = SRGBColorSpace
  return <mesh position={[0, surface + 0.0004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
    <planeGeometry args={[1.58, 0.78]} />
    <meshStandardMaterial map={texture} roughness={0.75} />
  </mesh>
}

function DiningRoom({ table }) {
  const { scene } = useGLTF(base + table.url)
  return <primitive object={scene} />
}

// Choose the outline with the greater contrast against the tabletop.
function luminance(r, g, b) {
  const linear = value => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}
function tableLuminance(color) {
  const hex = /^#([0-9a-f]{6})$/i.exec(color ?? '')?.[1]
  return hex ? luminance(...[0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))) : 0.5
}
function photoLuminance(image) {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 32
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 32, 32)
    ctx.drawImage(image, 0, 0, 32, 32)
    const pixels = ctx.getImageData(0, 0, 32, 32).data
    let sum = 0
    for (let i = 0; i < pixels.length; i += 4) sum += luminance(pixels[i], pixels[i + 1], pixels[i + 2])
    return sum / (pixels.length / 4)
  } catch { return null }
}

function TableObject({ entry, selected, outlineColor, onSelect, onMove, onDragging }) {
  const { object, bounds, center } = useModel(entry.variant)
  const drag = useRef(null)
  const point = useRef(new Vector3())
  const size = bounds.getSize(new Vector3())
  const radius = Math.hypot(size.x, size.z) / 2
  const limitX = Math.max(0, 0.79 - radius)
  const limitZ = Math.max(0, 0.39 - radius)
  const x = clamp(entry.x, limitX)
  const z = clamp(entry.z, limitZ)
  function finish(event) {
    if (drag.current?.pointerId !== event.pointerId) return
    event.stopPropagation()
    drag.current = null
    onDragging(false)
    if (event.target.hasPointerCapture(event.pointerId)) {
      event.target.releasePointerCapture(event.pointerId)
    }
  }
  return <group position={[x, surface + 0.001, z]} rotation={[0, entry.rotation, 0]}
    onPointerDown={event => {
      if (event.button !== 0) return
      event.stopPropagation()
      onSelect(entry.id)
      if (!event.ray.intersectPlane(tablePlane, point.current)) return
      drag.current = { pointerId: event.pointerId, x: x - point.current.x, z: z - point.current.z }
      event.target.setPointerCapture(event.pointerId)
      onDragging(true)
    }}
    onPointerMove={event => {
      if (drag.current?.pointerId !== event.pointerId) return
      event.stopPropagation()
      if (!event.ray.intersectPlane(tablePlane, point.current)) return
      onMove(entry.id, clamp(point.current.x + drag.current.x, limitX),
        clamp(point.current.z + drag.current.z, limitZ))
    }}
    onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={() => {
      drag.current = null
      onDragging(false)
    }}>
    <group position={[-center.x, -bounds.min.y, -center.z]}>
      <primitive object={object} />
    </group>
    {entry.role === 'cutlery' && <mesh position={[0, Math.max(size.y, 0.012) / 2, 0]}>
      <boxGeometry args={[Math.max(size.x + 0.016, 0.055), Math.max(size.y, 0.012), Math.max(size.z + 0.016, 0.055)]} />
      <meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
    </mesh>}
    {selected && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} raycast={() => null}>
      <ringGeometry args={[radius + 0.003, radius + 0.006, 48]} />
      <meshBasicMaterial color={outlineColor} toneMapped={false} />
    </mesh>}
  </group>
}

function Thumb({ variant }) {
  return <img src={base + variant.thumb} alt="" width="160" height="120" loading="lazy" />
}

function productSeries(name) {
  if (name.includes('미각')) return '미각'
  if (name.includes('백합')) return '백합'
  if (/(?:^|[\s\]])담(?=\s|$)/.test(name)) return '담'
  if (/소리잔|구슬잔/.test(name)) return '잔'
  return null
}

export default function ProductShowroom({ productName = '', productColor = '' }) {
  const group = productSeries(productName)
  const series = models.items.filter(item => item.group === group)
  if (!series.length) {
    return <div className="kw3d"><p className="kw3d-status">이 상품의 3D 모델은 아직 준비되지 않았어요.</p></div>
  }
  const previewSeries = group === '잔'
    ? series.filter(item => productName.includes(item.name))
    : series
  const cupOnly = group === '잔' || /머그|컵/.test(productName)
  const matchingCups = series.filter(item => roleOf(item) === 'cup' && productName.includes(item.name))
  const dishSeries = cupOnly ? (matchingCups.length ? matchingCups : series.filter(item => roleOf(item) === 'cup')) : series
  return <SeriesShowroom cupOnly={cupOnly} dishSeries={dishSeries} key={group === '잔' ? previewSeries[0]?.id ?? group : group} productName={productName} productColor={productColor} series={series} previewSeries={previewSeries.length ? previewSeries : series} />
}

function DishRail({ children }) {
  const rail = useRef(null)
  const gesture = useRef(null)
  const suppressClick = useRef(false)
  const [dragging, setDragging] = useState(false)
  const [scroll, setScroll] = useState({ value: 0, max: 0, ratio: 1 })
  function sync() {
    const el = rail.current
    if (!el) return
    setScroll({ value: el.scrollLeft, max: Math.max(0, el.scrollWidth - el.clientWidth), ratio: el.clientWidth / Math.max(1, el.scrollWidth) })
  }
  useEffect(() => {
    const el = rail.current
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    Array.from(el.children).forEach(child => observer.observe(child))
    sync()
    return () => observer.disconnect()
  }, [])
  function finish(event) {
    const g = gesture.current
    if (!g || g.id !== event.pointerId) return
    gesture.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  return <div className="kw3d-dish-rail">
    <div ref={rail} className={`kw3d-item-list${scroll.max > 0 ? " has-overflow" : ""}${dragging ? ' is-dragging' : ''}`} aria-label="식탁에 놓을 식기" tabIndex={0}
      onScroll={sync} onDragStart={event => event.preventDefault()}
      onPointerDown={event => {
        suppressClick.current = false
        if (event.pointerType !== 'mouse' || event.button !== 0 || event.currentTarget.scrollWidth <= event.currentTarget.clientWidth) return
        gesture.current = { id: event.pointerId, x: event.clientX, left: event.currentTarget.scrollLeft, moved: false }
      }}
      onPointerMove={event => {
        const g = gesture.current
        if (!g || g.id !== event.pointerId) return
        if (!(event.buttons & 1)) { finish(event); return }
        const delta = event.clientX - g.x
        if (!g.moved && Math.abs(delta) < 6) return
        if (!g.moved) {
          g.moved = true
          suppressClick.current = true
          event.currentTarget.setPointerCapture(event.pointerId)
          setDragging(true)
        }
        event.currentTarget.scrollLeft = g.left - delta
      }} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
      onPointerLeave={event => { if (!gesture.current?.moved) finish(event) }}
      onClickCapture={event => { if (suppressClick.current && event.detail !== 0) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false } }}>
      {children}
    </div>
    {scroll.max > 0 && <div className="kw3d-rail-scroll" role="scrollbar" aria-label="식기 목록 가로 스크롤"
      aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={scroll.max} aria-valuenow={Math.min(scroll.max, Math.round(scroll.value))} tabIndex={0}
      onKeyDown={event => {
        const el = rail.current
        const targets = { ArrowLeft: el.scrollLeft - 80, ArrowRight: el.scrollLeft + 80, Home: 0, End: scroll.max }
        if (!(event.key in targets)) return
        event.preventDefault(); el.scrollLeft = targets[event.key]; sync()
      }}
      onPointerDown={event => {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        const rect = event.currentTarget.getBoundingClientRect()
        const ratio = Math.max(.08, Math.min(1, scroll.ratio))
        rail.current.scrollLeft = scroll.max * Math.max(0, Math.min(1, (event.clientX - rect.left - rect.width * ratio / 2) / Math.max(1, rect.width * (1 - ratio))))
        sync()
      }}
      onPointerMove={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
        const rect = event.currentTarget.getBoundingClientRect()
        const ratio = Math.max(.08, Math.min(1, scroll.ratio))
        rail.current.scrollLeft = scroll.max * Math.max(0, Math.min(1, (event.clientX - rect.left - rect.width * ratio / 2) / Math.max(1, rect.width * (1 - ratio))))
        sync()
      }}>
      <span className="kw3d-rail-track" aria-hidden="true" />
      <span className="kw3d-rail-thumb" aria-hidden="true" style={{ width: `${Math.max(8, Math.min(100, scroll.ratio * 100))}%`, left: `${scroll.max ? (100 - Math.max(8, Math.min(100, scroll.ratio * 100))) * scroll.value / scroll.max : 0}%` }} />
    </div>}
  </div>
}

function SeriesShowroom({ productName, productColor, series, previewSeries = series, dishSeries = series, cupOnly = false }) {
  const [previewId, setPreviewId] = useState(() =>
    previewSeries.find(item => productName.includes(item.name))?.id ?? previewSeries[0]?.id)
  const [colorIndex, setColorIndex] = useState(null)
  const [showOrbitHint, setShowOrbitHint] = useState(true)
  const orbitGesture = useRef(null)
  const [table, setTable] = useState(defaultTable)
  const [step, setStep] = useState(1)
  const [customImage, setCustomImage] = useState(null)
  const [customLuminance, setCustomLuminance] = useState(null)
  const brightness = customImage ? (customLuminance ?? tableLuminance(table.color)) : tableLuminance(table.color)
  const outlineColor = brightness > 0.179 ? "#171717" : "#ffffff"
  const [imageError, setImageError] = useState('')
  const fileInput = useRef(null)
  const thumbs = useRef(null)
  const [moreThumbs, setMoreThumbs] = useState(false)
  const [atThumbEnd, setAtThumbEnd] = useState(false)
  const thumbDrag = useRef(null)
  function syncThumbs() {
    const el = thumbs.current
    if (el) {
      const max = el.scrollHeight - el.clientHeight
      setMoreThumbs(max > 2)
      setAtThumbEnd(max > 2 && el.scrollTop >= max - 2)
    }
  }
  useEffect(() => {
    const el = thumbs.current
    if (!el) return
    const observer = new ResizeObserver(syncThumbs)
    observer.observe(el)
    Array.from(el.children).forEach(child => observer.observe(child))
    syncThumbs()
    return () => observer.disconnect()
  }, [series])
  function registerImage(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) { setImageError('이미지 파일을 선택해 주세요.'); return }
    const reader = new FileReader()
    reader.onerror = () => setImageError('사진을 읽을 수 없습니다.')
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => setImageError('지원하지 않는 이미지 형식입니다.')
      image.onload = () => { setCustomLuminance(photoLuminance(image)); setCustomImage(reader.result); setImageError('') }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  }
  const [entries, setEntries] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const nextId = useRef(1)
  const dialog = useRef(null)
  const preview = previewSeries.find(item => item.id === previewId) ?? previewSeries[0]
  const activeColor = preview?.variants?.[colorIndex ?? Math.max(0,
    preview.variants.findIndex(variant => variant.name === productColor))] ?? preview?.variants?.[0]
  const selected = entries.find(entry => entry.id === selectedId) ?? null

  function placementVariant(item) {
    return item.id === preview?.id
      ? activeColor
      : item.variants.find(variant => variant.name === productColor) ?? item.variants[0]
  }

  function add(item) {
    const variant = placementVariant(item)
    if (!variant) return
    const id = nextId.current++
    const role = roleOf(item)
    const occupied = entries.filter(e => e.role === role)
    const seat = sharedRoles.includes(role) ? null : seats.findIndex((_, i) => !occupied.some(e => e.seat === i))
    if (seat === -1 || occupied.length >= capacity(role)) return
    setEntries(current => arrange([...current, { id, item, variant, role, seat, manualX:null, manualZ:null, turn:0 }]))
    setSelectedId(id)
  }
  function update(id, patch) {
    setEntries(current => arrange(current.map(entry => entry.id === id ? { ...entry, ...patch } : entry)))
  }
  function move(id, x, z) {
    update(id, { manualX:x, manualZ:z })
  }

  function renderTableChoices() {
    return <>        <div className="kw3d-table-choices">
          {models.tables.slice(0, 4).map(option => <button key={option.key}
            type="button" aria-pressed={!customImage && option === table} onClick={() => { setTable(option); setCustomImage(null) }}>
            {option.thumb ? <img src={base + option.thumb} alt="" width="44" height="44" />
              : <span style={{ '--swatch': option.color }} aria-hidden="true" />}{option.name}
          </button>)}
          <button type="button" aria-pressed={!!customImage} onClick={() => fileInput.current?.click()}>
            {customImage ? <img src={customImage} alt="" /> : <span aria-hidden="true">+</span>}등록하기
          </button>
        </div>
        {imageError && <p role="alert">{imageError}</p>}</>
  }
  function renderDishChoices(grid) {
    const items = (cupOnly ? dishSeries : [...dishSeries, cutlery]).map(item => <button key={item.id} type="button"
            disabled={entries.filter(e => e.role === roleOf(item)).length >= capacity(roleOf(item))} onClick={() => add(item)} aria-label={`${item.name} 식탁에 놓기`}>
            <Thumb variant={placementVariant(item)} />
            <span>{item.name}</span>
          </button>)
    return grid ? <div className="kw3d-expanded-items">{items}</div> : <DishRail>{items}</DishRail>
  }

  function renderTools() {
    return <div className="kw3d-tools">
          <div className="kw3d-tool-color">{selected && selected.item.variants.length > 1 ? <label>{selected.item.name} 색상 <select aria-label="선택한 식기 색상" value={selected.variant.name}
              onChange={event => {
                if (!selected) return
                const variant = selected.item.variants.find(value => value.name === event.target.value)
                if (variant) update(selected.id, { variant })
              }}>
              {selected.item.variants.map(variant =>
                <option key={variant.name} value={variant.name}>{variant.name}</option>)}
            </select></label> : <label>식기 색상 <select disabled aria-label="선택한 식기 색상"><option>선택</option></select></label>}</div>
            <div className="kw3d-tool-position"><button type="button" disabled={!selected} onClick={() => { if (selected) update(selected.id, { turn: ((selected.turn ?? 0) + Math.PI) % (2 * Math.PI) }) }}>회전 ↻</button>
            <button type="button" disabled={!selected} onClick={() => { if (selected) update(selected.id, { manualX:null, manualZ:null, turn:0 }) }}>위치 복원</button></div>
            <button className="kw3d-delete" type="button" disabled={!selected} onClick={() => {
              if (!selected) return
              setEntries(current => arrange(current.filter(entry => entry.id !== selectedId)))
              setSelectedId(null)
            }}>삭제</button>
          <button type="button" className="kw3d-reset" onClick={() => {
            setEntries([])
            setSelectedId(null)
            nextId.current = 1
          }}>초기화 ↻</button>
        </div>
  }

  function openExpanded() {
    dialog.current.showModal()
    setExpanded(true)
  }
  function tableCanvas() {
    return <SceneBoundary key={table.url}>
      <Canvas dpr={[1, 1.6]} camera={camera} fallback={<p className="kw3d-status">브라우저에서 WebGL을 사용할 수 없습니다.</p>}
        onPointerMissed={() => setSelectedId(null)}>
        <Lighting />
        <Suspense fallback={null}><DiningRoom table={table} />{customImage && <CustomTableSurface image={customImage} />}</Suspense>
        {entries.map(entry => <Suspense key={entry.id} fallback={null}>
          <TableObject entry={entry} selected={entry.id === selectedId} outlineColor={outlineColor}
            onSelect={setSelectedId} onDragging={setDragging}
            onMove={move} />
        </Suspense>)}
        <OrbitControls makeDefault target={[0, 0.79, 0]} enablePan={false}
          enableRotate={!dragging} minDistance={1.35} maxDistance={3.15}
          minAzimuthAngle={-0.52} maxAzimuthAngle={0.9} minPolarAngle={0.24} maxPolarAngle={1.27} />
      </Canvas>
    </SceneBoundary>
  }
  if (!preview || !activeColor) return <div className="kw3d"><p className="kw3d-status">3D 모델 정보가 없습니다.</p></div>
  return <div className="kw3d">
    <section aria-labelledby="kw3d-view-title">
      <header className="kw3d-heading">
        <h2 id="kw3d-view-title">360° 제품 보기</h2>
      </header>
      <p className="kw3d-intro">제품을 자유롭게 회전하며 모든 각도의 디테일을 살펴보세요.</p>
      <div className="kw3d-viewer">
        <div className="kw3d-thumb-column"><div ref={thumbs} onScroll={syncThumbs} className="kw3d-thumbs" aria-label="제품 선택"
          onPointerDown={event => {
            if (event.pointerType !== 'mouse' || event.button !== 0) return
            thumbDrag.current = { id: event.pointerId, y: event.clientY, top: event.currentTarget.scrollTop, moved: false }
          }}
          onPointerMove={event => {
            const drag = thumbDrag.current
            if (!drag || drag.id !== event.pointerId || !(event.buttons & 1)) return
            const delta = event.clientY - drag.y
            if (!drag.moved && Math.abs(delta) < 5) return
            if (!drag.moved) event.currentTarget.setPointerCapture(event.pointerId)
            drag.moved = true
            event.currentTarget.scrollTop = drag.top - delta
          }}
          onPointerCancel={() => { thumbDrag.current = null }}
          onClickCapture={event => {
            if (thumbDrag.current?.moved) { event.preventDefault(); event.stopPropagation() }
            thumbDrag.current = null
          }}>
          {previewSeries.map(item => <button key={item.id} type="button" aria-label={item.name}
            aria-pressed={item.id === preview.id}
            onClick={() => { setPreviewId(item.id); setColorIndex(null) }}>
            <Thumb variant={item.id === preview.id ? activeColor : item.variants[0]} />
          </button>)}
        </div>
        {moreThumbs && <button type="button" className={`kw3d-thumb-next${atThumbEnd ? ' is-up' : ''}`}
          aria-label={atThumbEnd ? '맨 위 제품 보기' : '아래 제품 더 보기'}
          onClick={() => {
            const el = thumbs.current
            if (!el) return
            if (atThumbEnd) el.scrollTo({ top: 0, behavior: 'smooth' })
            else el.scrollBy({ top: Math.max(80, el.clientHeight * .75), behavior: 'smooth' })
          }}><img src={new URL('./normal-next.png', import.meta.url).href} alt="" /></button>}
        </div>
        <div className="kw3d-product-stage">
          <div className="kw3d-orbit-stage"
            onPointerDownCapture={event => {
              if (event.button !== 0) return
              orbitGesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
            }}
            onPointerMoveCapture={event => {
              const start = orbitGesture.current
              if (start?.id !== event.pointerId || !(event.buttons & 1)) return
              if (Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 4) {
                setShowOrbitHint(false)
                orbitGesture.current = null
              }
            }}
            onPointerUpCapture={() => { orbitGesture.current = null }}
            onPointerCancelCapture={() => { orbitGesture.current = null }}>
          <SceneBoundary key={activeColor.url + activeColor.node}>
            <Canvas dpr={[1, 1.7]} camera={{ position: [2.4, 1.55, 3.6], fov: 34 }}
              fallback={<Thumb variant={activeColor} />}>
              <Lighting />
              <Suspense fallback={null}><ProductModel variant={activeColor} /></Suspense>
              <OrbitControls enablePan={false} minDistance={2.25} maxDistance={6} />
            </Canvas>
          </SceneBoundary>
          {showOrbitHint && <img className="kw3d-orbit-hint" src={new URL('./orbit-hint.webp', import.meta.url).href} alt="" aria-hidden="true" draggable={false} />}
          </div>
          <div className="kw3d-colors" aria-label="모델 색상">
            {preview.variants.map((variant, index) => <button key={variant.name} type="button"
              aria-label={variant.name} title={variant.name} aria-pressed={variant === activeColor}
              style={{ '--swatch': variant.color }} onClick={() => setColorIndex(index)} />)}
          </div>
        </div>
      </div>
    </section>

    <section className="kw3d-styling" data-step={step} aria-labelledby="kw3d-styling-title">
      <header className="kw3d-heading">
        <h2 id="kw3d-styling-title">3D 테이블 스타일링</h2>
      </header>
      <p className="kw3d-intro">마음에 드는 식탁을 고르고 광주요 그릇과 잔을 놓아보세요.<br />
        식탁에 어우러지는 모습은 물론, 실제 크기와 공간의 분위기까지 살펴볼 수 있어요.</p>

      <div className="kw3d-card kw3d-step-one">
        <h3>01. 식탁 고르기</h3>
        <p>마음에 드는 소재를 선택한 후 다음 단계로 이동하세요.</p>
        {renderTableChoices()}
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={registerImage} />
      </div>
      <div className="kw3d-mobile-nav kw3d-nav-one"><button type="button" onClick={() => setStep(2)}>다음 단계</button></div>

      <div className="kw3d-card kw3d-dish-card kw3d-step-two">
        <h3>02. 식기 선택</h3>
        <p>개인 식기와 종지는 최대 4개, 찬기와 접시는 각각 최대 2개까지 배치할 수 있어요.</p>
        {renderDishChoices(false)}
      </div>

      <div className="kw3d-mobile-nav kw3d-nav-two"><button type="button" onClick={() => setStep(3)}>다음 단계</button><button type="button" onClick={() => setStep(1)}>이전으로</button></div>
      <div className="kw3d-card kw3d-step-three">
        <div className="kw3d-step-heading">
          <h3>03. 나만의 식탁 꾸미기</h3>
          <button type="button" className="kw3d-outline" onClick={openExpanded}>확대해서 보기 <span aria-hidden="true">⌕</span></button>
        </div>
        <p>놓은 식기를 선택하면 색상을 바꿀 수 있어요. 드래그해서 식탁 위 원하는 위치로 자유롭게 옮길 수 있어요.</p>
        {renderTools()}
        <div className="kw3d-table-stage">{!expanded && tableCanvas()}</div>
      </div>
      <div className="kw3d-mobile-nav kw3d-nav-three"><button type="button" onClick={() => setStep(2)}>이전으로</button></div>
    </section>

    <dialog ref={dialog} className="kw3d-dialog" aria-label="나만의 식탁 꾸미기 확대 보기" onClose={() => { setExpanded(false); setDragging(false) }}>
      <header className="kw3d-expanded-header"><h2>3D 테이블 스타일링</h2><button type="button" aria-label="닫기" onClick={() => dialog.current.close()}><img src={new URL('./showroom-close.png', import.meta.url).href} alt="" /></button></header>
      <div className="kw3d-expanded-layout">
        <section className="kw3d-expanded-main">
          <h3>나만의 식탁 꾸미기</h3>
          {renderTools()}
          <div className="kw3d-table-stage">{expanded && tableCanvas()}</div>
        </section>
        <aside className="kw3d-expanded-side">
          <h3>01. 식탁 고르기</h3>
          {renderTableChoices()}
          <div className="kw3d-expanded-divider" />
          <h3>02. 그릇과 접시 놓기</h3>
          <p>그릇을 선택해 식탁에 놓아보세요. 놓은 그릇은 원하는 위치로 옮길 수 있어요.</p>
          {renderDishChoices(true)}
        </aside>
      </div>
    </dialog>
  </div>
}
