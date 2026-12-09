import { Component, Suspense, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { Box3, Plane, Vector3 } from 'three'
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

function DiningRoom({ table }) {
  const { scene } = useGLTF(base + table.url)
  return <primitive object={scene} />
}

function TableObject({ entry, selected, onSelect, onMove, onDragging }) {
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
    {selected && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} raycast={() => null}>
      <ringGeometry args={[radius + 0.003, radius + 0.006, 48]} />
      <meshBasicMaterial color="#225c43" transparent opacity={0.8} />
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
  if (/미\s*시리즈.*(?:소리잔|구슬잔)/.test(name)) return '잔'
  return null
}

export default function ProductShowroom({ productName = '', productColor = '' }) {
  const group = productSeries(productName)
  const series = models.items.filter(item => item.group === group)
  if (!series.length) {
    return <div className="kw3d"><p className="kw3d-status">이 상품의 3D 모델은 아직 준비되지 않았어요.</p></div>
  }
  return <SeriesShowroom key={group} productName={productName} productColor={productColor} series={series} />
}

function SeriesShowroom({ productName, productColor, series }) {
  const [previewId, setPreviewId] = useState(() =>
    series.find(item => productName.includes(item.name))?.id ?? series[0].id)
  const [colorIndex, setColorIndex] = useState(null)
  const [table, setTable] = useState(defaultTable)
  const [allTables, setAllTables] = useState(false)
  const [entries, setEntries] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const nextId = useRef(1)
  const dialog = useRef(null)
  const preview = series.find(item => item.id === previewId) ?? series[0]
  const activeColor = preview.variants[colorIndex ?? Math.max(0,
    preview.variants.findIndex(variant => variant.name === productColor))]
  const selected = entries.find(entry => entry.id === selectedId)

  function placementVariant(item) {
    return item.id === preview.id
      ? activeColor
      : item.variants.find(variant => variant.name === productColor) ?? item.variants[0]
  }

  function add(item) {
    const variant = placementVariant(item)
    const id = nextId.current++
    const slot = (id - 1) % 15
    const x = ((slot % 5) - 2) * 0.24
    const z = (Math.floor(slot / 5) - 1) * 0.18
    setEntries(current => [...current, { id, item, variant, x, z, rotation: 0 }])
    setSelectedId(id)
  }
  function update(id, patch) {
    setEntries(current => current.map(entry => entry.id === id ? { ...entry, ...patch } : entry))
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
        <Suspense fallback={null}><DiningRoom table={table} /></Suspense>
        {entries.map(entry => <Suspense key={entry.id} fallback={null}>
          <TableObject entry={entry} selected={entry.id === selectedId}
            onSelect={setSelectedId} onDragging={setDragging}
            onMove={(id, x, z) => update(id, { x, z })} />
        </Suspense>)}
        <OrbitControls makeDefault target={[0, 0.79, 0]} enablePan={false}
          enableRotate={!dragging} minDistance={1.35} maxDistance={3.15}
          minAzimuthAngle={-0.52} maxAzimuthAngle={0.9} minPolarAngle={0.24} maxPolarAngle={1.27} />
      </Canvas>
    </SceneBoundary>
  }
  return <div className="kw3d">
    <section aria-labelledby="kw3d-view-title">
      <header className="kw3d-heading">
        <h2 id="kw3d-view-title">360° 제품 보기</h2>
      </header>
      <p className="kw3d-intro">제품을 자유롭게 회전하며 모든 각도의 디테일을 살펴보세요.</p>
      <div className="kw3d-viewer">
        <div className="kw3d-thumbs" aria-label="제품 선택">
          {series.map(item => <button key={item.id} type="button" aria-label={item.name}
            aria-pressed={item.id === preview.id}
            onClick={() => { setPreviewId(item.id); setColorIndex(null) }}>
            <Thumb variant={item.id === preview.id ? activeColor : item.variants[0]} />
          </button>)}
        </div>
        <div className="kw3d-product-stage">
          <SceneBoundary key={activeColor.url + activeColor.node}>
            <Canvas dpr={[1, 1.7]} camera={{ position: [2.4, 1.55, 3.6], fov: 34 }}
              fallback={<Thumb variant={activeColor} />}>
              <Lighting />
              <Suspense fallback={null}><ProductModel variant={activeColor} /></Suspense>
              <OrbitControls enablePan={false} minDistance={2.25} maxDistance={6} />
            </Canvas>
          </SceneBoundary>
          <div className="kw3d-colors" aria-label="모델 색상">
            {preview.variants.map((variant, index) => <button key={variant.name} type="button"
              aria-label={variant.name} title={variant.name} aria-pressed={variant === activeColor}
              style={{ '--swatch': variant.color }} onClick={() => setColorIndex(index)} />)}
          </div>
        </div>
      </div>
    </section>

    <section className="kw3d-styling" aria-labelledby="kw3d-styling-title">
      <header className="kw3d-heading">
        <h2 id="kw3d-styling-title">3D 테이블 스타일링</h2>
        <button type="button" className="kw3d-outline" onClick={openExpanded}>확대해서 보기 <span aria-hidden="true">⌕</span></button>
      </header>
      <p className="kw3d-intro">마음에 드는 식탁을 고르고 광주요 그릇과 잔을 놓아보세요.<br />
        식탁에 어우러지는 모습은 물론, 실제 크기와 공간의 분위기까지 살펴볼 수 있어요.</p>

      <div className="kw3d-card">
        <h3>01. 식탁 고르기</h3>
        <div className="kw3d-table-choices">
          {(allTables ? models.tables : models.tables.slice(0, 4)).map(option => <button key={option.key}
            type="button" aria-pressed={option === table} onClick={() => setTable(option)}>
            {option.thumb ? <img src={base + option.thumb} alt="" width="44" height="44" />
              : <span style={{ '--swatch': option.color }} aria-hidden="true" />}{option.name}
          </button>)}
          <button type="button" aria-expanded={allTables} onClick={() => setAllTables(value => !value)}>
            <span aria-hidden="true">{allTables ? '−' : '+'}</span>{allTables ? '접기' : '추가보기'}
          </button>
        </div>
      </div>

      <div className="kw3d-card">
        <h3>02. 그릇과 접시 놓기</h3>
        <p>식기를 선택하면 식탁 위에 놓을 수 있어요.</p>
        <div className="kw3d-item-list" aria-label="식탁에 놓을 식기">
          {[cutlery, ...series].map(item => <button key={item.id} type="button"
            onClick={() => add(item)} aria-label={`${item.name} 식탁에 놓기`}>
            <Thumb variant={placementVariant(item)} />
            <span>{item.name}</span>
          </button>)}
        </div>
      </div>

      <div className="kw3d-card">
        <h3>나만의 식탁 꾸미기</h3>
        <p>놓은 식기를 선택하면 색상을 바꿀 수 있어요. 드래그해서 원하는 위치로 옮겨보세요.</p>
        <div className="kw3d-tools">
          {selected && <>
            {selected.item.variants.length > 1 && <label>{selected.item.name} 색상 <select aria-label="선택한 식기 색상" value={selected.variant.name}
              onChange={event => {
                const variant = selected.item.variants.find(value => value.name === event.target.value)
                if (variant) update(selected.id, { variant })
              }}>
              {selected.item.variants.map(variant =>
                <option key={variant.name} value={variant.name}>{variant.name}</option>)}
            </select></label>}
            <button type="button" onClick={() => update(selected.id, { rotation: selected.rotation + Math.PI / 12 })}>회전 ↻</button>
            <button type="button" onClick={() => {
              setEntries(current => current.filter(entry => entry.id !== selectedId))
              setSelectedId(null)
            }}>삭제</button>
          </>}
          <button type="button" className="kw3d-reset" onClick={() => {
            setEntries([])
            setSelectedId(null)
            setTable(defaultTable)
            nextId.current = 1
          }}>초기화 ↻</button>
        </div>
        <div className="kw3d-table-stage">{!expanded && tableCanvas()}</div>
      </div>
    </section>

    <dialog ref={dialog} className="kw3d-dialog" onClose={() => { setExpanded(false); setDragging(false) }}>
      <header><h3>나만의 식탁 꾸미기</h3><button type="button" onClick={() => dialog.current.close()}>닫기</button></header>
      <div className="kw3d-table-stage">{expanded && tableCanvas()}</div>
    </dialog>
  </div>
}
