
import {
  useState,
  useEffect,
  useCallback,
  useRef,
  Suspense,
} from 'react'

import { Canvas, useThree } from '@react-three/fiber'
import { WebGLRenderTarget } from 'three'

import {
  OrbitControls,
  useGLTF,
  Center,
  Bounds,
  useBounds,
  Environment,
} from '@react-three/drei'

import './scss/best.scss'

// ==============================
// 베스트 상품 데이터
// ==============================

const bestItems = [
  {
    id: 1,
    name: '청자 네 쪽 접이 접시 17cm',
    image: 'jeobi.jpg',
    model: 'celadon-folded-plate-web.glb',
  },
  {
    id: 2,
    name: '연화 오목 접시 20cm',
    image: 'lotus.jpg',
    model: 'lotus-plate-web.glb',
  },
  {
    id: 3,
    name: '한결 찬기 17cm',
    image: 'hangyeol.jpg',
    model: 'hangyeol-side-dish-web.glb',
  },
  {
    id: 4,
    name: '미 시리즈 구슬잔',
    image: 'guseul.jpg',
    model: 'mi-bead-cup-web.glb',
  },
  {
    id: 5,
    name: '미 시리즈 소리잔',
    image: 'sori.jpg',
    model: 'mi-sori-cup-web.glb',
  },
  {
    id: 6,
    name: '두 쪽 접이 밥그릇 11cm',
    image: 'jeobi.jpg',
    model: 'folded-rice-bowl-web.glb',
  },
]

// ==============================
// 3D 모델 불러오기
// ==============================

const modelPath = model => '/models/' + model
const previewModel = model => model.replace(/-web\.glb$/, '-preview.glb')
const previewModels = bestItems.map(({ model }) => previewModel(model))
const lastModelKey = 'best-seller-last-model'

function getInitialWarmModels() {
  if (navigator.connection?.saveData) return []

  try {
    const model = sessionStorage.getItem(lastModelKey)
    return bestItems.some(item => item.model === model) ? [model] : []
  } catch {
    return []
  }
}

const ProductModel = ({ asset, fitted, visible = true, onReady }) => {
  const { scene } = useGLTF(modelPath(asset))
  const centeredModel = useRef(null)
  const bounds = useBounds()

  useEffect(() => {
    if (!fitted.current) {
      fitted.current = true
      bounds.refresh(centeredModel.current).reset().fit().clip()
    }
    onReady()
  }, [bounds, fitted, onReady])

  return (
    <Center ref={centeredModel} visible={visible}>
      <primitive object={scene} />
    </Center>
  )
}

const ProgressiveProduct = ({ model, onModelVisible, onModelReady }) => {
  const [showDetail, setShowDetail] = useState(false)
  const fitted = useRef(false)
  const showPreview = useCallback(() => onModelVisible(model), [model, onModelVisible])
  const showFullModel = useCallback(() => {
    setShowDetail(true)
    onModelVisible(model)
    onModelReady(model)
  }, [model, onModelVisible, onModelReady])

  return (
    <Bounds maxDuration={0.01} margin={1.5}>
      {!showDetail && (
        <Suspense fallback={null}>
          <ProductModel asset={previewModel(model)} fitted={fitted} onReady={showPreview} />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <ProductModel asset={model} fitted={fitted} visible={showDetail} onReady={showFullModel} />
      </Suspense>
    </Bounds>
  )
}

// ==============================
// 3D 뷰어
// ==============================

const WarmProductModel = ({ model, defer }) => {
  const { scene: modelScene } = useGLTF(modelPath(model))
  const gl = useThree(state => state.gl)
  const camera = useThree(state => state.camera)
  const scene = useThree(state => state.scene)
  const warmed = useRef(false)

  useEffect(() => {
    if (defer || warmed.current) return

    let cancelled = false
    const warmScene = scene.clone(false)
    scene.children.filter(child => child.isLight).forEach(light => warmScene.add(light.clone()))
    const clone = modelScene.clone()
    clone.traverse(node => {
      if (node.isMesh) node.frustumCulled = false
    })
    warmScene.add(clone)

    gl.compileAsync(warmScene, camera).then(() => {
      if (cancelled) return

      const target = new WebGLRenderTarget(1, 1)
      const previousTarget = gl.getRenderTarget()
      try {
        gl.setRenderTarget(target)
        gl.render(warmScene, camera)
        warmed.current = true
      } finally {
        gl.setRenderTarget(previousTarget)
        target.dispose()
      }
    }).catch(() => {})

    return () => { cancelled = true }
  }, [camera, defer, gl, modelScene, scene])

  return null
}

const ProductViewer = ({ model, warmModels, readyModel, onModelReady, onModelVisible }) => {
  return (
    <Canvas
      camera={{
        position: [4, 3, 5],
        fov: 40,
      }}
      dpr={[1, 2]}
      frameloop={model ? 'always' : 'demand'}
    >
      <ambientLight intensity={1.35} />

      <directionalLight
        position={[5, 5, 5]}
        intensity={1.8}
      />

      {model && (
        <ProgressiveProduct key={model} model={model} onModelVisible={onModelVisible} onModelReady={onModelReady} />
      )}

      <Suspense fallback={null}>
        <Environment files="/models/studio-small-03-1k.hdr" environmentIntensity={0.78} />
      </Suspense>

      {warmModels.map(path => (
        <Suspense key={path} fallback={null}>
          <WarmProductModel model={path} defer={Boolean(model && readyModel !== model)} />
        </Suspense>
      ))}

      <OrbitControls
        makeDefault
        enabled={Boolean(model)}
        enableZoom={true}
        enablePan={false}
        enableRotate={true}
        autoRotate={Boolean(model)}
        autoRotateSpeed={1}
      />

    </Canvas>
  )
}

// ==============================
// Best Seller
// ==============================

export const Best = () => {

  // 선택한 상품
  const [activeItem, setActiveItem] = useState(null)
  const [isViewerReady, setIsViewerReady] = useState(false)
  const [warmModels, setWarmModels] = useState(getInitialWarmModels)
  const [readyModel, setReadyModel] = useState(null)
  const [visibleModel, setVisibleModel] = useState(null)

  // 상품 이미지 펼침 상태
  const [isExpanded, setIsExpanded] = useState(false)

  // 스크롤 감지 영역
  const stageRef = useRef(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return

      setIsViewerReady(true)
      observer.disconnect()
    }, { rootMargin: '1600px 0px' })

    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (navigator.connection?.saveData) return

    previewModels.forEach(asset => useGLTF.preload(modelPath(asset)))
  }, [])

  useEffect(() => {
    if (!isViewerReady || navigator.connection?.saveData) return
    if (activeItem && readyModel !== activeItem.model) return

    const timers = bestItems.map(({ model }, index) =>
      window.setTimeout(() => {
        setWarmModels(models => models.includes(model) ? models : [...models, model])
      }, 800 + 300 * index)
    )

    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [activeItem, isViewerReady, readyModel])

  function prepareItem(item) {
    setWarmModels(models => models.includes(item.model) ? models : [...models, item.model])
  }

  function selectItem(item) {
    if (activeItem?.model !== item.model) setVisibleModel(null)
    setActiveItem(item)

    try {
      sessionStorage.setItem(lastModelKey, item.model)
    } catch {
      // Storage can be unavailable in privacy modes.
    }
  }

  // ==============================
  // 스크롤 진입 애니메이션
  // ==============================

  useEffect(() => {
    const stage = stageRef.current

    if (!stage) return

    // 모바일 및 모션 감소 설정
    if (
      window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsExpanded(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {

          // 상품 이미지 펼치기
          setIsExpanded(true)

          // 최초 한 번만 실행
          observer.disconnect()
        }
      },
      {
        threshold: 0,
        rootMargin: '0px 0px -35% 0px',
      }
    )

    observer.observe(stage)

    return () => {
      observer.disconnect()
    }
  }, [])

  // ==============================
  // 화면 출력
  // ==============================

  return (
    <section
      className={`best ${isExpanded ? 'is-expanded' : ''}`}
    >

      {/* 상단 타이틀 */}
      <div className="best__header">

        <h2 className="best__title">
          Best Seller
        </h2>

        <h3 className="best__heading">
          오래 사랑받은 그릇들
        </h3>

        <p className="best__description">
          시간이 흘러도 변함없이 사랑받는
          광주요의 그릇을 만나보세요.
        </p>

      </div>

      {/* 상품 이미지 및 3D 뷰어 영역 */}
      <div
        ref={stageRef}
        className="best__stage"
      >

        {/* 가운데 3D 뷰어 */}
        <div className="best__viewer">

          {(isViewerReady || warmModels.length > 0 || activeItem) && (
            <div className="best__canvas" inert={!activeItem}>
              <ProductViewer model={activeItem?.model} warmModels={warmModels} readyModel={readyModel} onModelReady={setReadyModel} onModelVisible={setVisibleModel} />
            </div>
          )}

          {activeItem ? (
            <>
              {visibleModel !== activeItem.model && (
                <div className="best__loading-photo" aria-hidden="true">
                  <img src={`/images/main/best/${activeItem.image}`} alt="" />
                </div>
              )}
              {/* 선택한 상품 정보 */}
              <div className="best__viewer-info">

                <p className="best__viewer-name">
                  {activeItem.name}
                </p>

                <p className="best__viewer-guide">
                  드래그하여 360°로 살펴보세요.
                </p>

              </div>

              {/* 3D 뷰어 닫기 버튼 */}
              <button
                type="button"
                className="best__close"
                aria-label="3D 뷰어 닫기"
                onClick={() => setActiveItem(null)}
              >
                ×
              </button>

            </>
          ) : (

            /* 초기 3D View 화면 */
            <div className="best__placeholder">

              <img
                src="/images/icon/3d-view.svg"
                alt=""
              />

              <span>3D View</span>

            </div>

          )}

        </div>

        {/* 주변 상품 이미지 6개 */}
        {bestItems.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`
              best__item
              best__item--${item.id}
              ${
                activeItem?.id === item.id
                  ? 'is-active'
                  : ''
              }
            `}
            onPointerEnter={() => prepareItem(item)}
            onFocus={() => prepareItem(item)}
            onClick={() => selectItem(item)}
            aria-pressed={activeItem?.id === item.id}
            aria-label={`${item.name} 3D 보기`}
            disabled={!isExpanded}
          >

            <img
              src={`/images/main/best/${item.image}`}
              alt={item.name}
              draggable={false}
            />

            {/* 상품 호버 시 이름 표시 */}
            <div className="best__overlay">

              <span>
                {item.name}
              </span>

            </div>

          </button>
        ))}

      </div>

    </section>
  )
}
