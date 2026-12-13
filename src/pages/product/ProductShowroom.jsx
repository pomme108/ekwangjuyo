import { Component, Suspense, useCallback, useEffect, useInsertionEffect, useMemo, useRef, useState } from 'react'
import { Canvas, createRoot as createThreeRoot, events as threeEvents, extend, useThree } from '@react-three/fiber'
import { Html, OrbitControls, useGLTF, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { Link } from 'react-router-dom'
import { useAccount } from '../account/AccountContext'
import { Box3, Plane, Vector3 } from 'three'
import models from '../../json/showroom-models.json'
import { getShowroomProduct } from './showroom-links'
import { isShowroomSet, planShowroomCart } from './showroom-cart'
import { applyTableclothPhoto } from './showroom-tablecloth'
import { normalizeDishThumbnail } from './showroom-thumbnails'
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
const dishCategories = [
  { id: 'bowls', label: '밥·국그릇', image: new URL('./showroom-categories/bowls.webp', import.meta.url).href },
  { id: 'plates', label: '접시', image: new URL('./showroom-categories/plates.webp', import.meta.url).href },
  { id: 'deep-dishes', label: '찬기·종지', image: new URL('./showroom-categories/deep-dishes.webp', import.meta.url).href },
  { id: 'cups', label: '잔·컵', image: new URL('./showroom-categories/cups.webp', import.meta.url).href },
  { id: 'cutlery', label: '커트러리', image: new URL('./showroom-categories/cutlery.webp', import.meta.url).href },
]

const defaultTable = models.tables.find(table => table.key === 'oak')
const whiteLinenTable = models.tables.find(table => table.key === 'white-linen')
const stylingSteps = [
  { id: 1, label: '테이블 선택' },
  { id: 2, label: '식기 선택' },
  { id: 3, label: '나만의 식탁구성' },
]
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
function dishCategoryOf(item) {
  const role = roleOf(item)
  if (role === 'rice' || role === 'soup') return 'bowls'
  if (role === 'sauce' || role === 'side') return 'deep-dishes'
  if (role === 'cup') return 'cups'
  if (role === 'cutlery' || role === 'rest') return 'cutlery'
  return 'plates'
}

const showroomDishes = [...models.items, cutlery].filter(item => !item.previewOnly && item.variants.some(variant => variant.url))

function dishLabel(item) {
  return item.group && item.group !== '잔' && item.group !== '인기상품' ? `${item.group} ${item.name}` : item.name
}

const personal = {
  rice: [-0.095, 0.255], soup: [0.075, 0.255],
  cutlery: [0.205, 0.255], cup: [0.205, 0.105], rest: [0.205, 0.175],
}
const sharedRoles = ['sauce', 'side', 'plate']
const capacity = role => ['side', 'plate'].includes(role) ? 2 : 4
const roleLabels = {
  rice: '밥그릇', soup: '국그릇', plate: '접시', side: '찬기', sauce: '종지',
  cup: '잔·컵', cutlery: '숟가락·젓가락', rest: '수저받침',
}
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
  componentDidCatch(error) {
    this.props.onError?.(error)
  }
  render() {
    return this.state.failed
      ? this.props.fallback ?? <p className="kw3d-status" role="status">3D 화면을 열 수 없습니다. 모델 파일 또는 브라우저의 WebGL 설정을 확인해 주세요.</p>
      : this.props.children
  }
}

function showroomAsset(path) {
  return path.startsWith('/') ? import.meta.env.BASE_URL + path.slice(1) : base + path
}

function useModel(variant) {
  const { scene } = useGLTF(showroomAsset(variant.url))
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

function PhotoTablecloth({ scene, image, onClothStatus }) {
  const texture = useTexture(image)
  const cloth = useMemo(() => applyTableclothPhoto(scene, texture, surface), [scene, texture])
  useEffect(() => {
    onClothStatus(Boolean(cloth))
    return () => cloth?.dispose()
  }, [cloth, onClothStatus])
  return <primitive object={cloth?.scene ?? scene} />
}

extend(THREE)

// The modal already measures its visible stage. Pass that size directly to R3F.
function PopupTableCanvas({ size, frameloop, onPointerMissed, onStatus, children }) {
  const canvas = useRef(null)
  const root = useRef(null)

  useInsertionEffect(() => () => {
    root.current?.unmount()
    root.current = null
  }, [])

  useEffect(() => {
    if (!size || !canvas.current) return
    root.current ??= createThreeRoot(canvas.current)
    const renderer = root.current
    let active = true

    renderer.configure({
      size: { ...size, top: 0, left: 0 },
      camera,
      dpr: [1, 1.25],
      frameloop,
      events: threeEvents,
      onPointerMissed,
    }).then(() => {
      if (!active) return
      renderer.render(<SceneBoundary fallback={<TableUnavailable onStatus={onStatus} />}
        onError={error => console.error('Table styling scene:', error)}>
        {children}
      </SceneBoundary>)
    }).catch(error => {
      if (!active) return
      console.error('Table styling renderer:', error)
      onStatus('error')
    })

    return () => { active = false }
  }, [size, frameloop, onPointerMissed, onStatus, children])

  return <canvas ref={canvas} style={{ position: 'absolute', inset: 0, display: 'block' }} />
}

function TableFrameStatus({ onStatus, status }) {
  const getSceneState = useThree(state => state.get)
  useEffect(() => {
    if (!onStatus) return
    let timer
    let remainingAttempts = 12

    function drawFirstFrame() {
      const { size, gl, scene, camera, invalidate } = getSceneState()
      if (size.width > 0 && size.height > 0 && !gl.getContext().isContextLost()) {
        try {
          gl.render(scene, camera)
          invalidate()
          onStatus(status)
          return
        } catch (error) {
          console.error('Table styling first frame:', error)
        }
      }

      remainingAttempts -= 1
      if (remainingAttempts > 0) timer = window.setTimeout(drawFirstFrame, 32)
      else onStatus('error')
    }

    timer = window.setTimeout(drawFirstFrame, 0)
    return () => window.clearTimeout(timer)
  }, [getSceneState, onStatus, status])
  return null
}

function DiningRoom({ table, image, onClothStatus, onStatus }) {
  const { scene } = useGLTF(showroomAsset(table.url))
  return <>
    {image
      ? <PhotoTablecloth scene={scene} image={image} onClothStatus={onClothStatus} />
      : <primitive object={scene} />}
    <TableFrameStatus onStatus={onStatus} status="ready" />
  </>
}

function SceneNotice({ position, children }) {
  return <Html center position={position} style={{ pointerEvents: 'none' }}>
    <span className="kw3d-scene-notice" role="status">{children}</span>
  </Html>
}

function BackupTable({ table }) {
  const linen = table.key.includes('linen')
  return <group raycast={() => null}>
    <mesh position={[0, -0.016, 0]} receiveShadow raycast={() => null}>
      <boxGeometry args={[8, 0.03, 8]} />
      <meshStandardMaterial color="#d7cbb6" roughness={0.96} />
    </mesh>
    <mesh position={[0, surface - 0.028, 0]} raycast={() => null}>
      <boxGeometry args={[1.58, 0.056, 0.78]} />
      <meshStandardMaterial color={table.color} roughness={0.86} />
    </mesh>
    {[-0.69, 0.69].flatMap(x => [-0.29, 0.29].map(z =>
      <mesh key={`${x}:${z}`} position={[x, (surface - 0.056) / 2, z]} raycast={() => null}>
        <boxGeometry args={[0.055, surface - 0.056, 0.055]} />
        <meshStandardMaterial color="#755434" roughness={0.92} />
      </mesh>))}
    {linen && [-1, 1].map(side => <group key={side}>
      <mesh position={[0, surface - 0.12, side * 0.387]} raycast={() => null}>
        <boxGeometry args={[1.58, 0.19, 0.008]} />
        <meshStandardMaterial color={table.color} roughness={0.95} />
      </mesh>
      <mesh position={[side * 0.787, surface - 0.12, 0]} raycast={() => null}>
        <boxGeometry args={[0.008, 0.19, 0.78]} />
        <meshStandardMaterial color={table.color} roughness={0.95} />
      </mesh>
    </group>)}
  </group>
}

function TableLoadingSurface({ table, failed = false, onStatus }) {
  return <>
    <BackupTable table={table} />
    <TableFrameStatus onStatus={onStatus} status={failed ? "backup" : "preview"} />
  </>
}

function TableUnavailable({ onStatus, children }) {
  useEffect(() => { onStatus?.('error') }, [onStatus])
  return onStatus ? null : children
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
  return <img src={showroomAsset(variant.thumb)} alt="" width="160" height="120" loading="lazy" />
}

function DishThumb({ variant, compact = false }) {
  const source = showroomAsset(variant.thumb)
  const [thumbnail, setThumbnail] = useState(null)
  const src = thumbnail?.source === source ? thumbnail.url : source

  return <img key={source} src={src} alt="" width="320" height="240" loading="lazy"
    onLoad={event => {
      if (src !== source) return
      const url = normalizeDishThumbnail(event.currentTarget, {
        fineDetails: compact || variant.thumb.startsWith('cutlery-'),
        displayScale: compact ? 0.75 : 1,
      })
      if (url) setThumbnail({ source, url })
    }} />
}

function productSeries(name) {
  if (name.includes('미각')) return '미각'
  if (name.includes('백합')) return '백합'
  if (/(?:^|[\s\]])담(?=\s|$)/.test(name)) return '담'
  if (/소리잔|구슬잔|여울잔|매듭잔/.test(name)) return '잔'
  return null
}

export function preloadDefaultTable() {
  useGLTF.preload(showroomAsset(whiteLinenTable.url))
}

export function TableStylingPopup({ open, onClose }) {
  return <SeriesShowroom productName="" productColor="" previewSeries={[]} tablePopup={{ open, onClose }} />
}

export default function ProductShowroom({ productId, productName = '', productColor = '' }) {
  const exactProduct = getShowroomProduct(productId)
  if (exactProduct) {
    return <SeriesShowroom key={exactProduct.id} productName={productName} productColor={productColor}
      previewSeries={[exactProduct]} preferredDish={exactProduct.previewOnly ? undefined : exactProduct}
      showTableStyling={!exactProduct.previewOnly} />
  }

  const group = productSeries(productName)
  const series = models.items.filter(item => item.group === group)
  if (!series.length) {
    return <div className="kw3d"><p className="kw3d-status">이 상품의 3D 모델은 아직 준비되지 않았어요.</p></div>
  }
  const previewSeries = group === '잔'
    ? series.filter(item => productName.includes(item.name))
    : series
  return <SeriesShowroom key={group === '잔' ? previewSeries[0]?.id ?? group : group}
    productName={productName} productColor={productColor}
    previewSeries={previewSeries.length ? previewSeries : series} />
}

function DishPages({ label, items, compact, fixedLayout = false }) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches)
  const [page, setPage] = useState(0)
  const previous = useRef(null)
  const next = useRef(null)
  const focusDirection = useRef(null)
  const pageSize = fixedLayout ? 3 : isMobile ? 2 : compact ? 3 : 4
  const pageCount = Math.ceil(items.length / pageSize)
  const currentPage = Math.min(page, pageCount - 1)
  const hasPrevious = currentPage > 0
  const hasNext = currentPage < pageCount - 1
  const arrow = new URL('./showroom-dish-arrow.png', import.meta.url).href

  useEffect(() => {
    if (fixedLayout) return
    const media = window.matchMedia('(max-width: 700px)')
    function sync() {
      setIsMobile(media.matches)
      setPage(0)
    }
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [fixedLayout])

  useEffect(() => {
    if (focusDirection.current === 'previous') previous.current?.focus()
    if (focusDirection.current === 'next') next.current?.focus()
    focusDirection.current = null
  }, [currentPage])

  return <div className="kw3d-dish-pages" role="group" aria-label={`${label} 상품`}>
    {hasPrevious && <button ref={previous} className="kw3d-dish-prev" type="button" aria-label="이전 상품 보기"
      onClick={event => {
        if (currentPage === 1 && event.detail === 0) focusDirection.current = 'next'
        setPage(currentPage - 1)
      }}><img src={arrow} alt="" /></button>}
    <div className="kw3d-dish-window">
      <div className="kw3d-dish-track" style={{ transform: `translateX(-${currentPage * 100}%)` }}>
        {Array.from({ length: pageCount }, (_, index) =>
          <div className="kw3d-category-products" key={index} style={{ '--dish-columns': pageSize }}
            inert={index !== currentPage} aria-hidden={index !== currentPage}>
            {items.slice(index * pageSize, (index + 1) * pageSize)}
          </div>)}
      </div>
    </div>
    {hasNext && <button ref={next} className="kw3d-dish-next" type="button" aria-label="다음 상품 보기"
      onClick={event => {
        if (currentPage === pageCount - 2 && event.detail === 0) focusDirection.current = 'previous'
        setPage(currentPage + 1)
      }}><img src={arrow} alt="" /></button>}
  </div>
}

function MobileDishRail({ label, items }) {
  const rail = useRef(null)
  const [indicator, setIndicator] = useState({ width: 100, left: 0 })

  function syncIndicator() {
    const { clientWidth, scrollWidth, scrollLeft } = rail.current
    if (!scrollWidth) return
    const width = 100 * clientWidth / scrollWidth
    const left = Math.max(0, Math.min(100 - width, 100 * scrollLeft / scrollWidth))
    setIndicator({ width, left })
  }

  useEffect(() => {
    const observer = new ResizeObserver(syncIndicator)
    observer.observe(rail.current)
    syncIndicator()
    return () => observer.disconnect()
  }, [])

  return <div className="kw3d-mobile-dish-products">
    <div ref={rail} className="kw3d-mobile-dish-rail" role="group" tabIndex={0}
      aria-label={`${label} 상품`} onScroll={syncIndicator}>
      {items}
    </div>
    <div className="kw3d-mobile-dish-track" aria-hidden="true">
      <span style={{ width: `${indicator.width}%`, left: `${indicator.left}%` }} />
    </div>
  </div>
}

function SeriesShowroom({ productName, productColor, previewSeries, preferredDish, showTableStyling = true, tablePopup }) {
  const [previewId, setPreviewId] = useState(() =>
    previewSeries.find(item => productName.includes(item.name))?.id ?? previewSeries[0]?.id)
  const [colorIndex, setColorIndex] = useState(null)
  const [showOrbitHint, setShowOrbitHint] = useState(true)
  const orbitGesture = useRef(null)
  const [table, setTable] = useState(() =>
    tablePopup || (typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches)
      ? whiteLinenTable : defaultTable)
  const [step, setStep] = useState(1)
  const stepNavigation = useRef(null)
  const [dishCategory, setDishCategory] = useState(() => preferredDish ? dishCategoryOf(preferredDish) : tablePopup ? dishCategories[0].id : null)
  const [customImage, setCustomImage] = useState(null)
  const [customLuminance, setCustomLuminance] = useState(null)
  const [clothMatched, setClothMatched] = useState(null)
  const imageRequest = useRef(0)
  const activeTable = customImage ? whiteLinenTable : table
  const [tableLoad, setTableLoad] = useState(null)
  const [canvasAttempt, setCanvasAttempt] = useState(0)
  const automaticRetry = useRef(false)
  const reportTableStatus = useCallback(status => {
    setTableLoad({ table: activeTable, image: customImage, status })
  }, [activeTable, customImage])
  const tableStatus = tableLoad?.table === activeTable && tableLoad.image === customImage
    ? tableLoad.status : 'loading'
  const brightness = customImage ? (customLuminance ?? tableLuminance(activeTable.color)) : tableLuminance(table.color)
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
  }, [previewSeries])
  function registerImage(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) { setImageError('이미지 파일을 선택해 주세요.'); return }
    const request = ++imageRequest.current
    const reader = new FileReader()
    function fail(message) {
      if (request === imageRequest.current) setImageError(message)
    }
    reader.onerror = () => fail('사진을 읽을 수 없습니다.')
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => fail('지원하지 않는 이미지 형식입니다.')
      image.onload = () => {
        if (request !== imageRequest.current) return
        try {
          const canvas = document.createElement('canvas')
          const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight))
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
          const context = canvas.getContext('2d')
          context.fillStyle = '#fff'
          context.fillRect(0, 0, canvas.width, canvas.height)
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
          const photo = canvas.toDataURL('image/jpeg', 0.92)
          setCustomLuminance(photoLuminance(canvas))
          setClothMatched(null)
          setCustomImage(photo)
          setImageError('')
        } catch {
          fail('사진을 식탁보에 적용할 수 없습니다.')
        }
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  }
  const [entries, setEntries] = useState([])
  const { ready, setCart } = useAccount()
  const [cartResult, setCartResult] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const nextId = useRef(1)
  const dialog = useRef(null)
  const popupOpen = tablePopup?.open
  const popupStage = useRef(null)
  const [popupSize, setPopupSize] = useState(null)
  useEffect(() => {
    if (!popupOpen && !expanded) return
    const popup = dialog.current
    const stage = popupStage.current
    function fitPopup() {
      const scale = Math.min(
        (window.innerWidth - 24) / 1280,
        (window.innerHeight - 24) / 748,
        window.innerWidth * 0.905 / 1280,
      )
      popup.style.setProperty('--kw3d-popup-scale', String(Math.max(0.05, scale)))
    }

    function syncSize() {
      // The renderer uses layout pixels. The dialog transform scales the rendered canvas.
      const width = stage.clientWidth
      const height = stage.clientHeight
      if (!popup.open || width < 1 || height < 1) return
      setPopupSize(current =>
        current?.width === width && current.height === height ? current : { width, height })
      setExpanded(true)
    }

    fitPopup()
    if (!popup.open) popup.showModal()
    window.addEventListener('resize', fitPopup)
    const observer = new ResizeObserver(syncSize)
    observer.observe(stage)
    syncSize()
    const frame = requestAnimationFrame(syncSize)
    return () => {
      window.removeEventListener('resize', fitPopup)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [popupOpen, expanded])
  const preview = previewSeries.find(item => item.id === previewId) ?? previewSeries[0]
  const activeColor = preview?.variants?.[colorIndex ?? Math.max(0,
    preview.variants.findIndex(variant => variant.name === productColor))] ?? preview?.variants?.[0]
  const selected = entries.find(entry => entry.id === selectedId) ?? null
  const entriesByRole = entries.reduce((groups, entry) => {
    (groups[entry.role] ??= []).push(entry)
    return groups
  }, {})

  function placementVariant(item) {
    return item.id === preview?.id
      ? activeColor
      : item.variants.find(variant => variant.name === productColor) ?? item.variants[0]
  }

  function goToStep(nextStep) {
    setStep(nextStep)
    stepNavigation.current?.scrollIntoView({ block: 'nearest' })
  }

  function removeEntry(id) {
    setEntries(current => arrange(current.filter(entry => entry.id !== id)))
    setSelectedId(current => current === id ? null : current)
  }

  function add(item) {
    const variant = placementVariant(item)
    if (!variant) return
    const id = nextId.current++
    const role = roleOf(item)
    const occupied = entriesByRole[role] ?? []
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

  function addSelectedDishesToCart(surface) {
    if (!ready || !entries.length) return
    const { lines, unavailable } = planShowroomCart(entries)
    const quantities = Object.entries(lines)
    if (quantities.length) {
      setCart(current => {
        const next = { ...current }
        for (const [key, quantity] of quantities) next[key] = Math.min(99, (next[key] || 0) + quantity)
        return next
      })
    }
    setCartResult({ surface, added: quantities.length > 0, unavailable })
  }

  function renderCartFeedback(surface) {
    if (cartResult?.surface !== surface) return null
    return <div className="kw3d-cart-result" role="status">
      {cartResult.added && <p>선택한 상품을 장바구니에 담았어요. <Link to="/cart" onClick={() => {
        if (dialog.current?.open) dialog.current.close()
      }}>장바구니 보기</Link></p>}
      {cartResult.unavailable.length > 0 &&
        <p>담을 수 없는 상품 또는 색상 · {cartResult.unavailable.join(', ')}</p>}
    </div>
  }

  function renderCartButton(surface) {
    return <button type="button" className="kw3d-add-selected" disabled={!ready || !entries.length}
      onClick={() => addSelectedDishesToCart(surface)}>선택 상품 담기</button>
  }

  function renderTableChoices() {
    return <>        <div className="kw3d-table-choices">
          {models.tables.slice(0, 4).map(option => <button key={option.key}
            type="button" aria-pressed={!customImage && option === table} onClick={() => { imageRequest.current += 1; setTable(option); setCustomImage(null); setImageError('') }}>
            {option.thumb ? <img src={base + option.thumb} alt="" width="44" height="44" />
              : <span style={{ '--swatch': option.color }} aria-hidden="true" />}{option.name}
          </button>)}
          <button type="button" aria-pressed={!!customImage} onClick={() => fileInput.current?.click()}>
            {customImage ? <img src={customImage} alt="" /> : <span aria-hidden="true">+</span>}등록하기
          </button>
        </div>
        {imageError && <p role="alert">{imageError}</p>}
        {customImage && clothMatched === false && <p role="status">흰천 모델에서 사진을 적용할 식탁보 표면을 찾지 못했어요.</p>}</>
  }
  function renderDishChoices({ compact = false, mobile = false } = {}) {
    const categories = dishCategories.filter(category =>
      showroomDishes.some(item => dishCategoryOf(item) === category.id))
    const activeCategory = categories.find(category => category.id === dishCategory) ?? (mobile ? categories[0] : null)
    const categoryItems = showroomDishes.filter(item => dishCategoryOf(item) === activeCategory?.id)
    const preferredIndex = categoryItems.indexOf(preferredDish)
    if (preferredIndex > 0) {
      categoryItems.splice(preferredIndex, 1)
      categoryItems.unshift(preferredDish)
    }
    const items = categoryItems.map(item => {
        const role = roleOf(item)
        const limit = capacity(role)
        const remaining = limit - (entriesByRole[role]?.length ?? 0)
        const label = dishLabel(item)
        return <button key={item.id} type="button" disabled={remaining <= 0}
          onClick={() => add(item)} aria-label={mobile ? `${label} 식탁에 놓기, ${remaining}개 선택 가능` : `${label} 식탁에 놓기`}>
          <DishThumb variant={placementVariant(item)} compact={role === 'rest'} />
          <span className="kw3d-dish-name" title={label}>{compact && /^(.*) (접시|찬기|밥그릇) (\d+cm)$/.test(label) ? (() => {
            const [, prefix, kind, size] = label.match(/^(.*) (접시|찬기|밥그릇) (\d+cm)$/)
            return <><span className="kw3d-dish-name-prefix">{prefix}</span>{' '}<span className="kw3d-dish-name-size">{kind} {size}</span></>
          })() : label}</span>
          {mobile && <small className="kw3d-dish-availability">{remaining}개 선택 가능</small>}
        </button>
      })

    return <>
      <div className="kw3d-dish-categories" role="group" aria-label="식기 카테고리">
        {categories.map(category => <button key={category.id} type="button"
          aria-pressed={category === activeCategory} onClick={() => setDishCategory(category.id)}>
          <img src={category.image} alt="" width="320" height="320" loading="lazy" />
          <span>{category.label}</span>
        </button>)}
      </div>
      {activeCategory && (mobile
        ? <MobileDishRail key={activeCategory.id} label={activeCategory.label} items={items} />
        : <DishPages key={activeCategory.id} label={activeCategory.label} items={items} compact={compact} fixedLayout={compact} />)}
    </>
  }

  function renderTools() {
    return <div className="kw3d-tools">
          <div className="kw3d-tool-color">{selected && selected.item.variants.length > 1 ? <label>{dishLabel(selected.item)} 색상 <select aria-label="선택한 식기 색상" value={selected.variant.name}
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
              removeEntry(selected.id)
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
  useEffect(() => {
    if (!expanded) {
      automaticRetry.current = false
      return
    }
    if (tableStatus !== 'error' || automaticRetry.current) return
    const timeout = window.setTimeout(() => {
      automaticRetry.current = true
      reportTableStatus('loading')
      setCanvasAttempt(attempt => attempt + 1)
    }, 500)
    return () => window.clearTimeout(timeout)
  }, [expanded, tableStatus, reportTableStatus])

  function tableCanvas(inDialog = false) {
    const onStatus = inDialog ? reportTableStatus : undefined
    const unavailable = <TableUnavailable onStatus={onStatus}>
      <p className="kw3d-status" role="status">3D 화면을 열 수 없습니다.</p>
    </TableUnavailable>
    const onPointerMissed = () => setSelectedId(null)
    const scene = <>
        <Lighting />
        <SceneBoundary key={activeTable.url + (customImage ? '-photo' : '')}
          fallback={<TableLoadingSurface table={activeTable} failed onStatus={onStatus} />}>
          <Suspense fallback={<TableLoadingSurface table={activeTable} onStatus={onStatus} />}>
            <DiningRoom table={activeTable} image={customImage} onClothStatus={setClothMatched} onStatus={onStatus} />
          </Suspense>
        </SceneBoundary>
        {entries.map(entry => <SceneBoundary key={`${entry.id}:${entry.variant.url}:${entry.variant.node ?? ''}`}
          fallback={<SceneNotice position={[entry.x, surface + 0.1, entry.z]}>식기 모델을 불러오지 못했어요.</SceneNotice>}>
          <Suspense fallback={<SceneNotice position={[entry.x, surface + 0.1, entry.z]}>식기 불러오는 중</SceneNotice>}>
            <TableObject entry={entry} selected={entry.id === selectedId} outlineColor={outlineColor}
              onSelect={setSelectedId} onDragging={setDragging}
              onMove={move} />
          </Suspense>
        </SceneBoundary>)}
        <OrbitControls makeDefault target={[0, 0.79, 0]} enablePan={false}
          enableRotate={!dragging} minDistance={1.35} maxDistance={3.15}
          minAzimuthAngle={-0.52} maxAzimuthAngle={0.9} minPolarAngle={0.24} maxPolarAngle={1.27} />
    </>
    if (inDialog) {
      const frameloop = tableStatus === 'loading' || tableStatus === 'preview' ? 'always' : 'demand'
      return <PopupTableCanvas key={canvasAttempt} size={popupSize} frameloop={frameloop}
        onPointerMissed={onPointerMissed} onStatus={onStatus}>{scene}</PopupTableCanvas>
    }
    return <SceneBoundary fallback={unavailable}>
      <Canvas style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        resize={{ offsetSize: true }} frameloop="demand" dpr={[1, 1.25]} camera={camera}
        fallback={<p className="kw3d-status" role="status">브라우저에서 3D 캔버스를 표시할 수 없어요.</p>}
        onPointerMissed={onPointerMissed}>{scene}</Canvas>
    </SceneBoundary>
  }
  if (!tablePopup && (!preview || !activeColor)) return <div className="kw3d"><p className="kw3d-status">3D 모델 정보가 없습니다.</p></div>
  return <div className={tablePopup ? "kw3d kw3d--table-popup" : "kw3d"}>
    {!tablePopup && <div className="kw3d-design-viewport"><div className="kw3d-design-frame">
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
          }}><img src="/images/product/showroom/normal-next.png" alt="" /></button>}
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
            <Canvas style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
              resize={{ offsetSize: true }} dpr={[1, 1.7]} camera={{ position: [2.4, 1.55, 3.6], fov: 34 }}
              fallback={<Thumb variant={activeColor} />}>
              <Lighting />
              <Suspense fallback={null}><ProductModel variant={activeColor} /></Suspense>
              <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={2.25} maxDistance={6} />
            </Canvas>
          </SceneBoundary>
          {showOrbitHint && <img className="kw3d-orbit-hint" src="/images/product/showroom/orbit-hint.webp" alt="" aria-hidden="true" draggable={false} />}
          </div>
          <div className="kw3d-colors" aria-label="모델 색상">
            {preview.variants.map((variant, index) => <button key={variant.name} type="button"
              aria-label={variant.name} title={variant.name} aria-pressed={variant === activeColor}
              style={{ '--swatch': variant.color }} onClick={() => setColorIndex(index)} />)}
          </div>
        </div>
      </div>
    </section>

    {showTableStyling && <section className="kw3d-styling" data-step={step} aria-labelledby="kw3d-styling-title">
      <header className="kw3d-heading">
        <h2 id="kw3d-styling-title">3D 테이블 스타일링</h2>
      </header>
      <p className="kw3d-intro kw3d-desktop-copy">마음에 드는 식탁을 고르고 광주요 그릇과 잔을 놓아보세요.<br />
        식탁에 어우러지는 모습은 물론, 실제 크기와 공간의 분위기까지 살펴볼 수 있어요.</p>
      <p className="kw3d-intro kw3d-mobile-copy">마음에 드는 식탁 소재와 식기를 순서대로 선택해 보세요.<br />
        단계별로 나만의 식탁을 완성할 수 있어요.</p>

      <nav ref={stepNavigation} className="kw3d-step-navigation" aria-label="테이블 스타일링 단계">
        {stylingSteps.map(({ id, label }) => <button key={id} type="button"
          aria-current={step === id ? 'step' : undefined} onClick={() => goToStep(id)}>{label}</button>)}
      </nav>
      <div className="kw3d-card kw3d-step-one">
        <h3>01. 식탁 고르기</h3>
        <p>마음에 드는 소재를 선택한 후 다음 단계로 이동하세요.</p>
        {renderTableChoices()}
        {!expanded && <input ref={fileInput} type="file" accept="image/*" hidden onChange={registerImage} />}
      </div>
      <div className="kw3d-mobile-nav kw3d-nav-one"><button type="button" onClick={() => goToStep(2)}>다음 단계</button></div>

      <div className="kw3d-card kw3d-dish-card kw3d-step-two">
        <h3>02. 식기 선택</h3>
        <p className="kw3d-desktop-copy">카테고리를 고른 뒤 상품을 선택해 식탁에 놓아보세요. 개인 식기와 종지는 최대 4개, 찬기와 접시는 각각 최대 2개까지 배치할 수 있어요.</p>
        <p className="kw3d-mobile-copy">원하는 식기를 모두 선택한 후 다음 단계로 이동하세요.</p>
        <div className="kw3d-desktop-dish-choices">{renderDishChoices()}</div>
        <div className="kw3d-mobile-dish-choices">{renderDishChoices({ mobile: true })}</div>
      </div>

      <section className="kw3d-mobile-selection" aria-labelledby="kw3d-selected-dishes">
        <header>
          <h3 id="kw3d-selected-dishes">선택한 식기</h3>
          <span aria-live="polite">총 {entries.length}개</span>
        </header>
        {entries.length === 0 && <p>상품마다 남은 선택 가능 수량을 확인할 수 있어요.</p>}
        {Object.entries(entriesByRole).map(([role, chosen]) => <div key={role} className="kw3d-selection-group">
          <div className="kw3d-selection-group-heading">
            <span>{roleLabels[role]}</span><span>{chosen.length} / {capacity(role)}</span>
          </div>
          <div className="kw3d-selection-slots" style={{ '--selection-columns': capacity(role) }}>
            {chosen.map(entry => <button type="button" key={entry.id}
              onClick={() => removeEntry(entry.id)} aria-label={`${dishLabel(entry.item)} 선택 해제`}>
              <DishThumb variant={entry.variant} compact={role === 'rest'} />
              <span>{dishLabel(entry.item)}</span>
            </button>)}
            {Array.from({ length: capacity(role) - chosen.length }, (_, index) =>
              <span key={index} className="kw3d-empty-slot" aria-hidden="true">+</span>)}
          </div>
        </div>)}
      </section>

      <div className="kw3d-mobile-nav kw3d-nav-two"><button type="button" onClick={() => goToStep(3)}>다음 단계</button><button type="button" onClick={() => goToStep(1)}>이전으로</button></div>
      <div className="kw3d-card kw3d-step-three" data-has-selection={!!selected}>
        <div className="kw3d-step-heading">
          <h3>03. 나만의 식탁 꾸미기</h3>
          <button type="button" className="kw3d-outline" onClick={openExpanded}>확대해서 보기 <span aria-hidden="true">⌕</span></button>
        </div>
        <p>그릇을 선택해 식탁에 놓아보세요. 놓은 그릇은 원하는 위치로 옮길 수 있어요.</p>
        {renderTools()}
        <div className="kw3d-table-stage">{!expanded && tableCanvas()}</div>
        <div className="kw3d-desktop-cart">
          {entries.some(entry => isShowroomSet(entry.item)) &&
            <p className="kw3d-cart-note">2P로 판매되는 식기는 세트 단위로 담겨요.</p>}
          {renderCartButton('desktop')}
          {renderCartFeedback('desktop')}
        </div>
      </div>
      <div className="kw3d-mobile-nav kw3d-nav-three">
        {entries.some(entry => isShowroomSet(entry.item)) &&
          <p className="kw3d-cart-note">2P로 판매되는 식기는 세트 단위로 담겨요.</p>}
        {renderCartButton('mobile')}
        <button type="button" onClick={() => goToStep(2)}>이전으로</button>
        {renderCartFeedback('mobile')}
      </div>
    </section>}
    </div></div>}

    {showTableStyling && <><dialog ref={dialog} className="kw3d-dialog kw3d-dialog--fit" aria-label="나만의 식탁 꾸미기 확대 보기" onClose={() => {
      setExpanded(false)
      setCartResult(current => current?.surface === 'popup' ? null : current)
      setDragging(false)
      setPopupSize(null)
      reportTableStatus('loading')
      tablePopup?.onClose()
    }}>
      {expanded && <input ref={fileInput} type="file" accept="image/*" hidden onChange={registerImage} />}
      <header className="kw3d-expanded-header"><h2>3D 테이블 스타일링</h2>{tablePopup && <button className="kw3d-home-popup-close" type="button" aria-label="닫기" onClick={() => dialog.current.close()}>×</button>}</header>
      <div className="kw3d-expanded-layout">
        <section className="kw3d-expanded-main">
          <h3>나만의 식탁 꾸미기</h3>
          {renderTools()}
          <div className="kw3d-table-stage" ref={popupStage}>
            {expanded && popupSize && tableCanvas(true)}
            {(tableStatus === 'loading' || tableStatus === 'error') &&
              <div className="kw3d-popup-load-status" role="status" aria-label="열심히 불러오고 있어요.">
                <div className="kw3d-loading-ceramic" aria-hidden="true"
                  style={{ backgroundImage: `url(${new URL('./table-loading-ceramic.webp', import.meta.url).href})` }} />
              </div>}
          </div>
        </section>
        <aside className="kw3d-expanded-side">
          <div className="kw3d-expanded-table-settings">
            <h3>01. 식탁 고르기</h3>
            {renderTableChoices()}
            <div className="kw3d-expanded-divider" />
          </div>
          <div className="kw3d-expanded-dish-settings">
            <h3>02. 식기 선택</h3>
            <p>카테고리를 고른 뒤 상품을 선택해 식탁에 놓아보세요.</p>
            {renderDishChoices({ compact: true })}
          </div>
        </aside>
      </div>
      <footer className="kw3d-expanded-footer">
        {renderCartFeedback('popup')}
        {cartResult?.surface !== 'popup' && entries.some(entry => isShowroomSet(entry.item)) &&
          <p className="kw3d-cart-note">2P로 판매되는 식기는 세트 단위로 담겨요.</p>}
        <div className="kw3d-expanded-actions">
          <button type="button" onClick={() => dialog.current.close()}>취소</button>
          {renderCartButton('popup')}
        </div>
      </footer>
    </dialog>
    </>}
  </div>
}
