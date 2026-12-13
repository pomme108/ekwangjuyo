
import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  Suspense,
} from 'react'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Box3, Vector3 } from 'three'

import {
  OrbitControls,
  useGLTF,
  Environment,
} from '@react-three/drei'

import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'

import { StoryIntro } from './StoryTitle'
import './scss/best.scss'

// ==============================
// 베스트 상품 데이터
// ==============================

const bestItems = [
  {
    id: 1,
    productId: 8864,
    name: '청자 네 쪽 접이 접시 17cm',
    label: '청자 네 쪽 접이 접시',
    featuredImage: 'best-folded-plate.png',
    featuredStyle: 'folded-plate',
    responsiveDescription: '독특한 형태와 은은한 청자빛이 어우러져, 반찬부터 디저트까지 담기 좋은 접시.',
    description: '독특한 조형과 은은한 청자빛이 어우러져, 반찬과 디저트 등 다양한 음식을 담기 좋은 접시.',
    price: '90,000원',
    image: 'best-folded-plate.png',
    model: 'celadon-folded-plate-web.glb',
  },
  {
    id: 2,
    productId: 8415,
    name: '연화 오목 접시 20cm',
    label: '연화 오목 접시',
    rank: 1,
    featuredImage: 'featured-lotus.jpg',
    description: '오목한 형태로 불고기, 찜, 샐러드 등 다양한 요리를 담을 수 있는 접시',
    price: '73,000원',
    image: 'featured-lotus.jpg',
    model: 'lotus-plate-web.glb',
  },
  {
    id: 3,
    productId: 8400,
    name: '한결 찬기 17cm',
    rank: 2,
    label: '한결 찬기',
    featuredImage: 'best-hangyeol.png',
    description: '섬세한 직조 무늬와 단정한 형태로, 반찬과 샐러드 등 다양한 요리를 담기 좋은 접시',
    price: '36,000원',
    image: 'best-hangyeol.png',
    model: 'hangyeol-side-dish-web.glb',
  },
  {
    id: 4,
    productId: 8169,
    name: '미 시리즈 구슬잔',
    label: '미 시리즈 구슬잔',
    rank: 3,
    featuredImage: 'featured-bead-cups.png',
    description: '구슬을 닮은 아담하고 둥근 형태로, 손안에 편안하게 감기며 술자리의 멋을 더하는 술잔.',
    price: '34,000원',
    image: 'featured-bead-cups.png',
    model: 'mi-bead-cup-web.glb',
  },
  {
    id: 5,
    productId: 8134,
    name: '미 시리즈 소리잔',
    label: '미 시리즈 소리잔',
    featuredImage: 'best-sori-cups.png',
    featuredStyle: 'sori',
    description: '자연의 은은한 색감과 부드러운 곡선을 담아, 흔들면 맑은 방울 소리가 울리는 특별한 술잔.',
    price: '43,000원',
    image: 'best-sori-cups.png',
    model: 'mi-sori-cup-web.glb',
  },
  {
    id: 7,
    slot: 2,
    productId: 8813,
    name: '작은 각호',
    label: '작은 각호',
    featuredImage: 'small-vase.png',
    featuredStyle: 'vase',
    model: 'small-vase.glb',
    description: '곡선과 단정한 각이 어우러진 형태로, 꽃을 꽂거나 공간을 장식하는 오브제로 활용할 수 있는 작은 항아리.',
    price: '45,000원',
    image: 'small-vase.png',
  },
  {
    id: 6,
    productId: 8160,
    name: '청자 두 쪽 접이 밥그릇 11cm',
    label: '청자 두 쪽 접이 밥그릇',
    featuredImage: 'best-rice-bowl.png',
    featuredStyle: 'folded-bowl',
    responsiveDescription: '은은한 청자빛에 양쪽을 접은 듯한 형태가 돋보이는 밥그릇.',
    description: '은은한 청자빛과 양쪽을 접은 듯한 독특한 조형미가 어우러져, 일상의 식탁에 멋을 더하는 밥그릇.',
    price: '45,000원',
    image: 'best-rice-bowl.png',
    model: 'folded-rice-bowl-web.glb',
  },
]

// ==============================
// 3D 모델 불러오기
// ==============================

const featuredItem = bestItems[1]
const sideItems = bestItems.filter(item => item !== featuredItem)
const initialCardPositions = Object.fromEntries(bestItems.map(item => [item.id, item]))

const mobileCardImages = {
  8400: '/images/main/best/mobile-cards/8400.png',
  8169: '/images/main/best/best-bead-cups.png',
  8134: '/images/main/best/best-sori-cups.png',
  8864: '/images/main/best/best-folded-plate.png',
  8415: '/images/main/best/mobile-cards/8415.webp',
  8813: '/images/main/best/small-vase.png',
  8160: '/images/main/best/best-rice-bowl.png',
}

const modelPath = model => '/models/' + model
const previewModel = model => model.replace(/-web\.glb$/, '-preview.glb')
const lastModelKey = 'best-seller-last-model'
const modelDisplaySizes = {
  'mi-sori-cup-web.glb': 2.28,
  'mi-bead-cup-web.glb': 2.28,
}

const ProductModel = ({ asset, displaySize, visible = true, onReady }) => {
  const { scene } = useGLTF(modelPath(asset))
  const { instance, scale, center } = useMemo(() => {
    const instance = scene.clone(true)
    const box = new Box3().setFromObject(instance)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3()).negate()
    const scale = displaySize / (Math.max(size.x, size.y, size.z) || 1)
    return { instance, scale, center }
  }, [scene, displaySize])

  useEffect(() => { onReady?.() }, [onReady])

  return (
    <group visible={visible} scale={scale}>
      <group position={center}>
        <primitive object={instance} />
      </group>
    </group>
  )
}

const ProgressiveProduct = ({ model, isActive, onPreviewReady }) => {
  const displaySize = modelDisplaySizes[model] ?? 2.85
  const [loadDetail, setLoadDetail] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  useEffect(() => {
    if (!isActive || loadDetail || previewModel(model) === model) return
    const timer = window.setTimeout(() => setLoadDetail(true), 150)
    return () => window.clearTimeout(timer)
  }, [isActive, loadDetail, model])

  const showFullModel = useCallback(() => setShowDetail(true), [])
  const showPreview = useCallback(() => onPreviewReady?.(model), [model, onPreviewReady])

  return (
    <>
      {!showDetail && (
        <Suspense fallback={null}>
          <ProductModel asset={previewModel(model)} displaySize={displaySize} onReady={showPreview} />
        </Suspense>
      )}
      {loadDetail && (
        <Suspense fallback={null}>
          <ProductModel asset={model} displaySize={displaySize} visible={showDetail} onReady={showFullModel} />
        </Suspense>
      )}
    </>
  )
}

// ==============================
// 3D 뷰어
// ==============================

const ViewerFrames = () => {
  const invalidate = useThree(state => state.invalidate)
  useEffect(() => { invalidate() }, [invalidate])
  useFrame(() => invalidate())
  return null
}

const viewerCamera = { position: [4, 3, 5], fov: 40 }

const ProductViewer = ({ model, isActive, onPreviewReady }) => {
  const [loadStudioLight, setLoadStudioLight] = useState(false)

  useEffect(() => {
    if (!isActive || loadStudioLight) return
    const timer = window.setTimeout(() => setLoadStudioLight(true), 300)
    return () => window.clearTimeout(timer)
  }, [isActive, loadStudioLight])

  return (
    <Canvas
      camera={viewerCamera}
      dpr={[1, 1.25]}
      frameloop="demand"
    >
      <ambientLight intensity={1.35} />

      <directionalLight
        position={[5, 5, 5]}
        intensity={1.8}
      />

      {model && (
        <>
          {isActive && <ViewerFrames />}
          <ProgressiveProduct key={model} model={model} isActive={isActive} onPreviewReady={onPreviewReady} />
        </>
      )}

      {loadStudioLight && (
        <Suspense fallback={null}>
          <Environment files="/models/studio-small-03-1k.hdr" environmentIntensity={0.78} />
        </Suspense>
      )}

      <OrbitControls
        makeDefault
        enabled={isActive}
        enableZoom={true}
        enablePan={false}
        enableRotate={true}
        autoRotate={isActive}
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
  const [preparedModel, setPreparedModel] = useState(null)
  const [cardPositions, setCardPositions] = useState(initialCardPositions)
  const featuredCard = cardPositions[featuredItem.id]
  const [showRotationGuide, setShowRotationGuide] = useState(true)
  const [isViewerReady, setIsViewerReady] = useState(false)

  useEffect(() => {
    if (!activeItem && featuredCard === featuredItem) return

    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      if (activeItem) setActiveItem(null)
      else {
        setPreparedModel(null)
        setCardPositions(initialCardPositions)
      }
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [activeItem, featuredCard])

  // 상품 이미지 펼침 상태
  const [isExpanded, setIsExpanded] = useState(false)

  // 스크롤 감지 영역
  const stageRef = useRef(null)
  const [readyPreviewModel, setReadyPreviewModel] = useState(null)
  const isHangyeolViewer = activeItem?.productId === 8400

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
    useGLTF.preload(modelPath(previewModel(featuredItem.model)))
    try {
      const recent = bestItems.find(item => item.model === sessionStorage.getItem(lastModelKey))
      if (recent?.model && recent !== featuredItem) useGLTF.preload(modelPath(previewModel(recent.model)))
    } catch {
      // Storage can be unavailable in privacy modes.
    }
  }, [])

  useEffect(() => {
    if (!isViewerReady || activeItem || navigator.connection?.saveData) return

    const items = [featuredItem, ...bestItems.filter(item => item !== featuredItem && item.model)]
    const timers = items.map(({ model }, index) =>
      window.setTimeout(() => {
        const preview = previewModel(model)
        useGLTF.preload(modelPath(preview))
      }, index * 350)
    )

    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [activeItem, isViewerReady])

  function prepareItem(item) {
    if (!item.model) return
    const preview = previewModel(item.model)
    useGLTF.preload(modelPath(preview))
    setPreparedModel(item.model)
  }

  function selectSideItem(item, slotId) {
    if (item.featuredImage) {
      const swapCards = () => {
        setCardPositions(positions => {
          const current = positions[featuredItem.id]
          const next = positions[slotId]
          const returnSlot = !window.matchMedia('(width < 744px)').matches && (!current.rank || !next.rank) && current !== featuredItem
            ? current.id
            : slotId

          return {
            ...positions,
            [featuredItem.id]: next,
            [slotId]: positions[returnSlot],
            [returnSlot]: current,
          }
        })
        setActiveItem(null)
        setPreparedModel(item.model ?? null)
      }
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const isMobile = window.matchMedia('(width < 744px)').matches
      if (document.startViewTransition && !reduceMotion && !isMobile) {
        document.startViewTransition({
          update: () => flushSync(swapCards),
          types: ['best-card-swap'],
        })
      } else {
        swapCards()
      }
      return
    }

    selectItem(item)
  }

  function selectItem(item) {
    setShowRotationGuide(true)
    setPreparedModel(item.model)
    setActiveItem(current => current?.id === item.id ? null : item)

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
      window.matchMedia('(width < 744px)').matches ||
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
      <StoryIntro className="best__header">

        <h2 className="best__title">
          Best Seller
        </h2>

        <h3 className="best__heading">
          오래 사랑받은 그릇들
        </h3>

        <p className="best__description">
          베스트셀러를 선택해서 시간이 흘러도 변함없이 사랑받는
          <br />
          광주요의 그릇을 만나보세요.
        </p>

      </StoryIntro>

      {/* 상품 이미지 및 3D 뷰어 영역 */}
      <div
        ref={stageRef}
        className="best__stage"
      >

        {/* 가운데 3D 뷰어 */}
        <div
          className={`best__viewer${activeItem ? ' is-viewing' : ''}`}
          data-hangyeol={featuredCard.rank === 2}
          style={activeItem ? undefined : { viewTransitionName: `best-${featuredCard.rank ? 'rank-' + featuredCard.rank : 'product-' + featuredCard.id}` }}
        >

          <div className="best__flip">
            <div className="best__viewer-face" inert={!activeItem}>
              {isHangyeolViewer && readyPreviewModel !== activeItem.model && (
                <img className="best__viewer-poster" src="/images/main/best/back-hangyeol.png" alt="" />
              )}
              {(isViewerReady || activeItem) && (
                <div
                  className="best__canvas"
                  onPointerDown={() => setShowRotationGuide(false)}
                  onPointerMove={showRotationGuide ? (event) => {
                    if (event.buttons & 1) setShowRotationGuide(false)
                  } : undefined}
                >
                  <ProductViewer model={activeItem?.model ?? preparedModel ?? featuredCard.model} isActive={Boolean(activeItem)} onPreviewReady={setReadyPreviewModel} />
                </div>
              )}

              {activeItem && (
                <>
                  <div className="best__viewer-info">
                    <p className="best__viewer-name">{activeItem.label ?? activeItem.name}</p>
                    <p className="best__viewer-guide">360도 회전해보세요</p>
                  </div>

                  {showRotationGuide && (
                    <div className="best__viewer-rotation" aria-hidden="true">
                      <img src="/images/main/best/back-rotation-arrows.svg" alt="" />
                      <img src="/images/main/best/back-rotation-label.svg" alt="" />
                    </div>
                  )}

                  <button
                    type="button"
                    className="best__viewer-detail"
                    onClick={() => setActiveItem(null)}
                    aria-label="Detail View · 상품 사진으로 돌아가기"
                  >
                    <img src="/images/main/best/back-return.svg" alt="" />
                    Detail View
                  </button>
                </>
              )}
            </div>
            <div inert={Boolean(activeItem)} className={`best__featured best__featured--${featuredCard.featuredStyle ?? featuredCard.rank}`}>
              <picture>
                {featuredCard.rank === 1 && (
                  <>
                    <source media="(max-width: 743px)" srcSet="/images/main/best/featured-lotus-mobile-sharp.webp" />
                    <source media="(744px <= width <= 1024px)" srcSet="/images/main/best/featured-lotus-tablet.png" />
                  </>
                )}
                <img className="best__featured-image" src={`/images/main/best/${featuredCard.featuredImage}`} alt="" />
              </picture>
              <div className="best__featured-info">
                {featuredCard.rank && <span className="best__rank">Best {featuredCard.rank}</span>}
                <p className="best__featured-name">{featuredCard.label}{featuredCard.rank === 1 && <span className="best__tablet-size"> 20cm</span>}</p>
                <p className="best__featured-description">
                  <span>{featuredCard.description}</span>
                  {featuredCard.responsiveDescription && <span className="best__responsive-description">{featuredCard.responsiveDescription}</span>}
                </p>
                <p className="best__featured-price">{featuredCard.price}</p>
              </div>
              <Link className="best__featured-detail" to={`/products/detail/${featuredCard.productId}`}>
                자세히보기
              </Link>
              {featuredCard.model && (
                <button
                  type="button"
                  className="best__featured-3d"
                  onPointerEnter={() => prepareItem(featuredCard)}
                  onFocus={() => prepareItem(featuredCard)}
                  onClick={() => selectItem(featuredCard)}
                  aria-label={`${featuredCard.label} 3D 보기`}
                >
                  <picture>
                    {featuredCard.featuredStyle === 'folded-bowl' && (
                      <source media="(width <= 1024px)" srcSet="/images/main/best/featured-3d-bowl.svg" />
                    )}
                    {featuredCard.featuredStyle === 'folded-plate' && (
                      <source media="(width <= 1024px)" srcSet="/images/main/best/featured-3d-hangyeol-mobile.svg" />
                    )}
                    <source media="(width < 744px)" srcSet={featuredCard.rank === 2
                      ? "/images/main/best/featured-3d-hangyeol-mobile.svg"
                      : "/images/main/best/featured-3d-mobile.svg"} />
                    <source media="(744px <= width <= 1024px)" srcSet="/images/main/best/featured-3d-tablet.svg" />
                    <img src="/images/main/best/featured-3d.svg" alt="" />
                  </picture>
                  3D View
                </button>
              )}
            </div>
          </div>

        </div>

        {/* 주변 상품 이미지 6개 */}
        <div className="best__cards">
        {sideItems.map((slot) => {
          const item = cardPositions[slot.id]
          return (
            <button
              type="button"
              key={slot.id}
              data-best-rank={item.rank}
              data-best-product={item.productId}
              style={item.featuredImage ? { viewTransitionName: `best-${item.rank ? 'rank-' + item.rank : 'product-' + item.id}` } : undefined}
              className={`
                best__item
                best__item--${slot.slot ?? slot.id}
                ${
                  activeItem?.id === item.id
                    ? 'is-active'
                    : ''
                }
              `}
              onPointerEnter={() => prepareItem(item)}
              onFocus={() => prepareItem(item)}
              onClick={() => selectSideItem(item, slot.id)}
              aria-pressed={(activeItem ?? featuredCard).id === item.id}
              aria-label={`${item.name} ${item.featuredImage ? '베스트셀러 카드 보기' : '3D 보기'}`}
              disabled={!isExpanded}
            >

              <picture>
                {mobileCardImages[item.productId] && (
                  <source media="(width < 744px)" srcSet={mobileCardImages[item.productId]} />
                )}
                <img
                  src={`/images/main/best/${item.image}`}
                  alt={item.name}
                  draggable={false}
                />
              </picture>

              {/* 상품명과 순위 */}
              <div className="best__overlay">

                {item.rank && <span className="best__rank">Best {item.rank}</span>}
                {item.productId === 8160 ? (
                  <>
                    <span className="best__desktop-label">{item.label ?? item.name}</span>
                    <span className="best__mobile-label">청자 두쪽 접이 밥그릇</span>
                  </>
                ) : <span>{item.label ?? item.name}</span>}

              </div>

            </button>
          )
        })}
        </div>

      </div>

    </section>
  )
}
