import { objets, spoonRests, teaSets, wonhoProducts } from './product-category-data'
import { giftProducts, bowls as detailColors0, cupsAndMugs as detailColors1, cupSeries as detailColors2, plates as detailColors3, riceBowlSets as detailColors4, sauceDishes as detailColors5, sideDishes as detailColors6, catalog, colorOptions, swatchColor, optionImage, shouldHideColorChip, categoryItems } from './product-catalog-data'
import reviewData from '../community/review-data.json'
import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '../account/AccountContext'
import { AccountPopup } from '../account/AccountPopup'
import { itemKey } from '../../service/accountProducts'
import { ProductCatalogCard } from './ProductCatalogCard'
import './scss/product-detail.scss'
import './scss/product-list.scss'

import { showroomHash } from './showroom-links'


// Inline SVG marks keep sharing independent of external image files and packages.
function ShareIcon({ name }) {
  const marks = {
    kakao: <><path fill="currentColor" d="M12 3C5.9 3 1 6.7 1 11.3c0 3 2.1 5.6 5.3 7.1l-1.2 4 5-3.1c.6.1 1.2.1 1.9.1 6.1 0 11-3.7 11-8.2S18.1 3 12 3Z"/><text x="12" y="13.5" textAnchor="middle" fontSize="5.8" fontWeight="800" fill="#fee500">TALK</text></>,
    facebook: <path fill="currentColor" d="M14 24V13h3.7l.6-4H14V6.5c0-1.2.4-2 2.2-2H19V.9A35 35 0 0 0 15.6.7C12.1.7 10 2.8 10 6.7V9H6v4h4v11Z"/>,
    x: <path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932zM17.61 20.644h2.039L6.488 3.24H4.3z"/>,
    naver: <path fill="currentColor" d="M16.27 12.845 7.376 0H0v24h7.73V11.155L16.624 24H24V0h-7.73z"/>,
    band: <><path d="M6 3h7a5 5 0 0 1 0 10H6V3Zm0 10h8a4.5 4.5 0 0 1 0 9H6v-9Z" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round"/><path d="m3 6 17 14" stroke="#53645a" strokeWidth="2"/></>,
    line: <><path fill="currentColor" d="M12 2C5.9 2 1 5.8 1 10.6c0 4.3 4 7.9 9.4 8.5.8.2.7.7.5 1.7-.2.9-.4 1.7 1 1.1 1.4-.6 7.6-4.5 10-8.2.8-1.1 1.1-2.1 1.1-3.1C23 5.8 18.1 2 12 2Z"/><text x="12" y="13" textAnchor="middle" fontSize="6" fontWeight="800" fill="#06c755">LINE</text></>,
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{marks[name]}</svg>
}

const ProductShowroom = lazy(() => import('./ProductShowroom'))

const money = n => `${Number(n || 0).toLocaleString('ko-KR')}원`
const unique = a => [...new Set(a.filter(Boolean))]
const reviewsByProductId = new Map(reviewData.products.map(item => [String(item.productId), item]))

const detailChipImageKeys = new Set([
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/1a08ef81c3456d49027cce47d4e46ddf.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/2911ab386cdd09c2cb1ab6989a0bfbe4.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/36faf1048976529601a184022209fe62.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/4582bc3a1e7a8715a81a1b89252096ff.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/48a1481d11a9db9385fc1c9a503349c0.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/49e0d8bbbc8880279f00b97abf4b1b07.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/4ddc5db6b0ba278d9ee4177efb2470b2.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/5c641923b07ecc9edecda82198453a10.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/6974f28bb8a94e9950479ed8d93d0081.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/6a2c701b794d2a523067822c4c7a51ca.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/7c863489444d1c6a9d6dededd52e8396.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/83da301ab9119ab4a89194b1e10f80f5.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/ca99ba67a841906520864ff0d685af4e.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/cb7a1cad87ccf317b8e475b3f53f6698.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/ceeb34fe7cc8bbc9622ff20c1cb447bf.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/d457a95abbc5cc69c9fcb04cd6f93873.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/ea0e26d48072b18f8baf266268fd0271.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/ea71ba97eb2a071abc1651ca1f91cc0f.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/f26dec746dd0d63aee6efceeaadd2ff2.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/f6d34a816fd2e2f073dd9eb87b1a51d6.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202610/fcbcf4486feec14fc81c51b1f4c5a584.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/05a6f7099f78b6f21683d045859871ac.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/08b05a34803d710a88bcb1e088735556.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/104b70c6725f129aefc7e383ebfed6be.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/1af198d5e255c4337f0d55b9f7907f1a.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/1e419f990fff7b31d55a495d7cc5ba4a.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/2587781fbf6d4635474c35c575d42008.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/25ad6016cc934ad247adb0d19ff9d79f.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/2708c23d518d350b97a2ba48f57746c8.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/2822617d9fd9640f69dfbb520cffde5d.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/2f25409594f263a1438b720faa03804e.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/3070cae3d57729d61689d26bf4d2c3e2.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/313ebaceb4db339db453f1cc3b573bf2.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/43eb322fba3366f8b447e3ca10167f02.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/4afc66ea8af9f8048fd5de3c99bfee69.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/4c1c7843b6f747976326546447c5f11d.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/545f7ea99279451d9e0c92d7f1cd7a23.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/55ecd7056d89c19fb9568cbfef164a9c.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/5a34c0b663099cd271aaff6463c10a91.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/5f048607e10e4d084723be13fda794c8.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/5fd6ea4adf131af1d46134e115343769.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/62a77746bdb32efaf789ef788a24b92c.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/64a8f167fd4df93d9808c40f1d5652c0.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/693e29149bdb59ad575308cad9a95326.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/6ca0df1af8eb4bb2e9a8b9d060f8fba9.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/6eee2a578c353f48a30a2d54394cde2b.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/6ffb6d7f8e12dd2bb144a30ca3797b9e.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/707ec89a61561d5193f49f3ac57bac2a.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/74b769f12f983fb71d53e69d774342e1.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/7d2379bcd64d702c9c50b676b593d788.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/7db4f8f8a4ad561ce20024c1d8e8b74d.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/84ef2ba3f4b98ef91f54151053469b3c.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/8e98054dd40605931f400ac6c6df0d91.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/98403392df647cd9a8f62e92da29d46c.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/98fa4ec0d3b6b11605210ef1115cdb6e.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/9a71a7c7352bbec96a82ebd2ebf2a6d9.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/9c61da8866a830dcb76518a3a00666ba.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/9d64ae21b9b30ae45329de497126c5c9.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/a80769d143bbd0a8dc7332a4b43fe4a6.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/adcda5ebd909458846f06db435f0a212.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/ae2dcab32d0ba597ae15d16b5b59427f.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/ae3f086a085133cd70259c6830ed7936.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/af6179cd56cc4ad29c22eabcdc29af39.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/b0a8e1514c71a038433a26ddcb52606e.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/b27b66486b2c29c95988f101f5df7e21.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/c62a7c850d73a7c81e2f29f156815bf3.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/ce04cd88962857344c55513a6bd24389.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/d513bd61f2b16548d8f3116a0ca532b4.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/db2d862030dc3f785b20cd5cda953d03.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/dcd36fef15de3bc19bc6303a55e9ba30.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/e04a12b91807730aceecba25d623be1b.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/e20af09905e6810336f6a15837bb6d18.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/eb4e525b3dbff312e216d639ece7f889.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/ed2de7a77c9376c2c7fac2e3e8191b49.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/ee52a0a7bd6dab9b4477f7640e3a6527.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/f3727d1a6eda33cd8675c4e59ea1f828.jpg",
  "https://cafe24img.poxo.com/kwangjuyo2012/web/product/size/202611/f4cd55e8a0a7391cffeeea145a93c89c.jpg"
])
const detailImageKey = url => String(url || '').split(/[?#]/)[0]
  .replace(/\/web\/product\/(?:extra\/)?(?:big|medium|small|size)\//i, '/web/product/size/')

const detailColorRows = [detailColors0, detailColors1, detailColors2, detailColors3, detailColors4, detailColors5, detailColors6, spoonRests, teaSets, wonhoProducts, objets, giftProducts].flatMap(data => Array.isArray(data) ? data : data.products || [])
const detailOptions = p => {
  const options = colorOptions(p).flatMap(o => o.values || [])
  const row = detailColorRows.find(r => String(r.id) === String(p.id) && r.colorVariants?.length)
  const variants = String(p.id) === '8666' ? [
    { name: '연백색', swatch: '#eeede7', image: '/images/community/review/seon-spoon-rest/ivory.png' },
    { name: '연하늘색', swatch: '#e2e8e7', image: '/images/community/review/seon-spoon-rest/sky-blue.png' },
    { name: '회청색', swatch: '#bfc2b9', image: '/images/community/review/seon-spoon-rest/gray-blue.png' }
  ] : row?.colorVariants || []
  const matched = options.filter((c, i) => options.findIndex(o => String(o.value || o.label).trim() === String(c.value || c.label).trim()) === i).map(c => {
    const v = variants.find(v => v.name.trim() === String(c.label || c.value).trim())
    return v ? { ...c, swatch_color: v.swatch || c.swatch_color, image: v.image || c.image, detailPath: v.detailPath } : c
  })
  if (!variants.length) return matched
  const mapped = variants.map(v => {
    const c = matched.find(c => String(c.label || c.value).trim() === v.name.trim())
    return { ...c, label: c?.label || v.name, value: c?.value || v.name, swatch_color: v.swatch || c?.swatch_color, image: v.image || c?.image, detailPath: v.detailPath, previewOnly: !c }
  })
  return String(p.id) === '8260' ? mapped : [...mapped, ...matched.filter(c => !mapped.some(v => v.value === c.value))]
}

const detailHasColorChip = (p, url) => {
  if (!url) return false
  if (shouldHideColorChip(p, url)) return true
  if (p.category_ids?.some(id => [1312, 1313].includes(Number(id))) && colorOptions(p).some(o => o.values?.length)) {
    const key = detailImageKey(url)
    if ([p.main_image, p.listing_image, p.hover_image, ...(p.hover_images || []), ...colorOptions(p).flatMap(o => (o.values || []).map(c => c.image))].some(src => src && detailImageKey(src) === key)) return true
  }
  const row = detailColorRows.find(r => String(r.id) === String(p.id) && r.colorVariants?.length)
  if (detailImageKey(url) === detailImageKey(p.main_image) && row?.image && shouldHideColorChip(p, row.image)) return true
  if (['8251', '8252', '8666', '8260', '8295'].includes(String(p.id)) && detailImageKey(url) === detailImageKey(p.main_image)) return true
  if (detailChipImageKeys.has(detailImageKey(url))) return true
  return detailImageKey(url) === detailImageKey(p.main_image) &&
    Boolean(p.listing_image && shouldHideColorChip(p, p.listing_image))
}

export function ProductDetail() {
  const { id } = useParams()
  const product = catalog.products.find(p => String(p.id) === String(id))
  return product ? <Detail key={id} p={product} /> : <main className="pd"><p>상품을 찾을 수 없습니다.</p><Link to="/products">전체 상품 보기</Link></main>
}
function Detail({ p }) {
  const category = categoryItems.find(item =>
    p.category_ids?.includes(item.jsonId)
  )
  const initialImage = ['8251', '8252', '8666', '8154', '8155'].includes(String(p.id))
    ? detailOptions(p).find(c => c.image)?.image || p.main_image : p.main_image
  const [image, setImage] = useState(initialImage)
  const [color, setColor] = useState('')
  const [qty, setQty] = useState(1)
  const [expanded, setExpanded] = useState(false)
  const [extras, setExtras] = useState([])
  const shareDialog = useRef(null)
  const couponDialog = useRef(null)
  const shareUrl = window.location.href
  const [shareNotice, setShareNotice] = useState('')
  const [notice, setNotice] = useState('')
  const detailRef = useRef(null)
  const pageRef = useRef(null)
  // Keep the desktop purchase panel below the actual sticky header height.
  useEffect(() => {
    const page = pageRef.current
    const header = document.querySelector('.site-header')
    if (!page || !header) return
    const updateStickyOffset = () => {
      const headerHeight = Math.ceil(header.getBoundingClientRect().height)
      page.style.setProperty('--pd-sticky-top', (headerHeight + 16) + 'px')
    }
    updateStickyOffset()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateStickyOffset)
    observer?.observe(header)
    window.addEventListener('resize', updateStickyOffset)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', updateStickyOffset)
      page.style.removeProperty('--pd-sticky-top')
    }
  }, [])

  const loginDialog = useRef(null)
  const cartDialog = useRef(null)
  const colorDialog = useRef(null)
  const guestPurchaseDialog = useRef(null)
  // 찜하기 결과는 화면 아래 작은 알림으로
  const [toast, setToast] = useState(null)
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2000)
    return () => window.clearTimeout(timer)
  }, [toast])
  const navigate = useNavigate()
  const { pathname, search, hash } = useLocation()
  const tab = hash === showroomHash ? '3d' : 'detail'

  function setTab(nextTab) {
    if (nextTab === tab) return
    navigate({ pathname, search, hash: nextTab === '3d' ? showroomHash : '' }, { preventScrollReset: true })
  }

  useEffect(() => {
    if (hash !== showroomHash) return
    const frame = requestAnimationFrame(() => detailRef.current?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [hash])
  const { user, ready, wishlist, setWishlist, setCart, recordProductView } = useAccount()
  const productId = String(p.id)
  const liked = Boolean(user) && wishlist.includes(productId)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  // 로그인한 회원은 본 상품을 '최근 본 상품'에 기록
  const signedInUid = user?.uid
  useEffect(() => {
    if (signedInUid) recordProductView(productId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedInUid, productId])
  const colors = detailOptions(p)
  const purchaseColors = colors.filter(c => !c.previewOnly && !c.detailPath)
  const [gallery, setGallery] = useState(
    [initialImage].filter(Boolean)
  )

  useEffect(() => {
    let cancelled = false

    const removeDuplicates = async () => {
      const originalOptions = colorOptions(p).flatMap(o => o.values || [])
      const aliases = new Map()
      for (const c of colors) {
        const original = originalOptions.find(o => String(o.label || o.value).trim() === String(c.label || c.value).trim())
        const replacement = optionImage(p, c)
        if (original?.image && replacement) aliases.set(detailImageKey(original.image), replacement)
      }
      const canonical = url => aliases.get(detailImageKey(url)) || url
      const protectedImages = new Set(colors.map(c => optionImage(p, c)).filter(Boolean))
      const candidates = unique([
        initialImage,
        ...(p.gallery_images || []).filter(url => initialImage === p.main_image || detailImageKey(url) !== detailImageKey(p.main_image)),
        ...protectedImages
      ].map(canonical)).filter(url => protectedImages.has(url) || !url.includes('/small/') || url.includes('/extra/small/'))
      const preferred = candidates.filter(url => protectedImages.has(url) || !url.includes('/extra/small/') || !candidates.some(other => other === url.replace('/extra/small/', '/extra/big/')))

      const result = []
      const signatures = []

      const seenKeys = new Set()
      const representatives = new Map()

      for (const url of preferred) {
        const key = detailImageKey(url)

        if (seenKeys.has(key)) continue
        seenKeys.add(key)

        const signature = await getImageSignature(url)

        const duplicateIndex = signatures.findIndex(
          prev => isSameImage(prev, signature)
        )
        const duplicated = duplicateIndex >= 0
        representatives.set(key, duplicated ? result[duplicateIndex] : url)

        if (!duplicated) {
          result.push(url)
          signatures.push(signature)
          seenKeys.add(key)
        }
      }

      if (!cancelled) {
        setGallery(result)
        setImage(current => representatives.get(detailImageKey(canonical(current))) || canonical(current))
      }
    }

    removeDuplicates()

    return () => {
      cancelled = true
    }
  }, [p])

  const getImageSignature = (url) =>
    new Promise(resolve => {
      const img = new Image()
      img.crossOrigin = 'anonymous'

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas')
          canvas.width = 32
          canvas.height = 32

          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight * (detailHasColorChip(p, url) ? 0.8 : 1), 0, 0, 32, 32)

          resolve(ctx.getImageData(0, 0, 32, 32).data)
        } catch {
          resolve(null)
        }
      }

      img.onerror = () => resolve(null)
      setTimeout(() => resolve(null), 5000)
      img.src = url
    })

  const isSameImage = (a, b) => {
    if (!a || !b) return false

    let diff = 0

    for (let i = 0; i < a.length; i++) {
      diff += Math.abs(a[i] - b[i])
    }

    return diff / a.length < 2.5
  }

  const variant = p.variants?.find(v => v.color === color)
  const price = Number(variant?.price ?? p.selling_price ?? p.price ?? 0)
  const discount = price > 0 && p.retail_price > price ? Math.round((1 - price / p.retail_price) * 100) : 0
  const sold = (variant?.availability || p.availability) === 'OutOfStock'
  const content = (p.detail_content || []).filter(c => c.type === 'image' && c.url && c.role !== 'decorative')
  const images = content.length ? content : (p.detail_images || []).map(url => ({ url }))
  const related = catalog.products.filter(x => x.id !== p.id && (p.related_product_ids || []).includes(x.id)).slice(0, 3)
  const recommendations = related.length ? related : catalog.products.filter(x => x.id !== p.id && x.category_ids?.some(c => p.category_ids?.includes(c))).slice(0, 3)
  const addOns = [{ name: '쇼핑백', price: 1000 }, { name: '선물포장 (쇼핑백+종이 패키지+리본)', price: 5000 }]
  const total = (price + addOns.filter(x => extras.includes(x.name)).reduce((s, x) => s + x.price, 0)) * qty
  const choose = c => {
    if (c.detailPath && c.detailPath !== `/products/detail/${p.id}`) { navigate(c.detailPath); return }
    if (c.previewOnly) { setColor(c.value); setImage(c.image || initialImage); return }
    const nextImage = optionImage(p, c)

    setColor(c.value)
    setImage(nextImage || p.main_image)
  }
  const selectedColor = colors.find(c => c.value === color)
  // 커뮤니티에 실제 등록된 후기만 사용 (공식몰 집계값과 분리).
  const reviewProduct = reviewsByProductId.get(String(p.id))
  const reviews = reviewProduct?.reviews ?? []
  const reviewCount = reviews.length
  const ratedReviews = reviews.filter(review => review.rating != null)
  const rating = reviewProduct?.averageRating ?? (ratedReviews.length
    ? ratedReviews.reduce((sum, review) => sum + Number(review.rating), 0) / ratedReviews.length
    : null)
  const reviewPath = `/community/review?product=${encodeURIComponent(String(p.id))}`
  const reviewImages = unique(reviews.flatMap(review => [
    review.image, ...(review.images ?? []),
  ])).slice(0, 3)
  // 선물하기 · 장바구니 · 구매하기에 담을 상품(색상이 있으면 색상까지) 확인
  const cartItem = () => {
    if (sold) return null
    if (purchaseColors.length && !color) { setNotice(''); colorDialog.current?.showModal(); return null }
    if (!(price > 0)) { setNotice('가격 문의 상품은 고객센터로 문의해 주세요.'); return null }
    setNotice('')
    return itemKey(p.id, color)
  }
  // 장바구니: 같은 상품(같은 색상)이면 수량을 더함 → 담은 뒤 장바구니로 이동할지 묻기
  const addCart = () => {
    const key = cartItem()
    if (!key) return
    setCart(cart => ({ ...cart, [key]: Math.min(99, (cart[key] || 0) + qty) }))
    cartDialog.current?.showModal()
  }
  // 선물하기 · 구매하기: 고른 수량으로 담고 바로 주문·결제 페이지로 이동 (비회원은 비회원 주문)
  const buyNow = () => {
    if (!ready) return
    const key = cartItem()
    if (!key) return
    if (!user) { guestPurchaseDialog.current?.showModal(); return }
    completePurchase(key)
  }
  const completePurchase = key => {
    if (!key) return
    setCart(cart => ({ ...cart, [key]: Math.min(99, qty) }))
    navigate('/purchase', { state: { productIds: [key] } })
  }
  // 찜하기: 로그인 회원만 (비로그인 → 로그인이 필요합니다 팝업)
  const toggleLike = () => {
    if (!user) { loginDialog.current?.showModal(); return }
    setWishlist(list => (list.includes(productId) ? list.filter(id => id !== productId) : [...list, productId]))
    setToast({ id: Date.now(), text: liked ? '찜을 해제했습니다.' : '위시리스트에 담았습니다.' })
  }
  return <main className="pd" ref={pageRef}>
    <div className="pd-layout">
      <section className="pd-gallery" aria-label="상품 이미지">
        <div className="pd-thumbs">
          {gallery.map(url => (
            <button
              key={url}
              aria-pressed={detailImageKey(image) === detailImageKey(url)}
              onClick={() => setImage(url)}
            >
              <img
                src={url}
                alt="상품 이미지 선택"
                style={detailHasColorChip(p, url) ? { clipPath: 'inset(0 0 20% 0)' } : undefined}
                className={
                  detailHasColorChip(p, url)
                    ? 'hide-color-chip'
                    : ''
                }
              />
            </button>
          ))}
        </div>

        <div className="pd-main-image">
          <img
            src={image || gallery[0]}
            alt={p.name}
            style={detailHasColorChip(p, image || gallery[0]) ? { clipPath: 'inset(0 0 20% 0)' } : undefined}
            className={
              detailHasColorChip(p, image || gallery[0])
                ? 'hide-color-chip'
                : ''
            }
          />
        </div>
      </section>
      <section className="pd-buy">
        <Link
          className="pd-back"
          to={category ? `/products/${category.id}` : '/products'}
        >
          {category?.name || '제품'} ›
        </Link>
        <div className="pd-name"><h1>{p.name}</h1><button aria-label="관심상품" aria-pressed={liked} onClick={toggleLike}>{liked ? '♥' : '♡'}</button><button aria-label="공유" onClick={() => { setShareNotice(''); shareDialog.current?.showModal() }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m9 10 6-4m-6 8 6 4" /></svg></button></div>
        {discount > 0 && <del>{money(p.retail_price)}</del>}
        <div className="pd-price">{discount > 0 && <b>{discount}%</b>} <strong>{price > 0 ? money(price) : p.product_fields?.['판매가'] || '가격 문의'}</strong>{sold && <span>일시품절</span>}</div>
        <div className="pd-swatches">{colors.map(c => <button key={c.value} title={c.label} aria-label={c.label} aria-pressed={color === c.value || (!color && (c.detailPath === `/products/detail/${p.id}` || image === c.image))} disabled={c.disabled} onClick={() => choose(c)} style={{ background: swatchColor(c) }} />)}</div>
        <div className="pd-review">
          <span className="pd-review-star">★</span>

          <strong>
            {reviewCount !== 0 && rating > 0 && rating <= 5 ? Number(rating).toFixed(1) : '-'}
          </strong>

          <span className="pd-review-divider">|</span>

          <Link
            to={reviewPath}
            className="pd-review-link"
          >
            {`리뷰 ${reviewCount.toLocaleString('ko-KR')}개`}
          </Link>

          <div className="pd-review-images">
            {reviewImages.map((url, i) => (
              <img
                key={url}
                src={url}
                alt={`포토 리뷰 ${i + 1}`}
                loading="lazy"
              />
            ))}
          </div>
        </div>
        <div className="pd-quantity">
          <p>{p.name}{color && ` / ${selectedColor?.label || color}`}</p>
          <div>
            <button onClick={() =>
              setQty(q => Math.max(1, q - 1))} aria-label="수량 감소">−</button>
            <span>{qty}</span>
            <button
              onClick={() => setQty(q => q + 1)} aria-label="수량 증가">+</button>
            <div className="pd-quantity-price">
              <strong>{money(price * qty)}</strong>
              <small>적립금 {money(Math.floor(price * qty / 100))} (1%)</small>
            </div>
          </div>
        </div>
        <div className="pd-benefits">
          <dl className="pd-shipping">
            <dt>적립금</dt>
            <dd>{p.product_fields?.['적립금'] || '—'}</dd>
            <dt>배송비</dt>
            <dd>{p.shipping?.label || p.product_fields?.['배송비'] || '상품별 안내'}</dd>
          </dl>
          <button
            className="pd-coupon"
            type="button"
            aria-haspopup="dialog"
            onClick={() => couponDialog.current?.showModal()}>쿠폰 받기 ↓</button>
        </div>
        {purchaseColors.length > 0 && (
          <div className="pd-color-select">
            <select aria-label="색상 선택" value={color} onChange={e => {
              const c = colors.find(x => x.value === e.target.value);
              if (c) choose(c); else { setColor(''); setImage(p.main_image) }
            }}>
              <option value="">색상 선택</option>
              {purchaseColors.map(c =>
                <option key={c.value} value={c.value} disabled={c.disabled}>{c.label}</option>)}
            </select>
          </div>
        )}
        <details className="pd-extras">
          <summary>
            <b>추가 구성 · 선물포장</b>
            <small>추가로 구매를 원할 시 선택</small>
          </summary>

          <div className="pd-extras__content">
            <img
              className="pd-extras__image"
              src="/images/product/gift-wrap.png"
              alt="광주요 선물포장"
            />

            <div className="pd-extras__info">
              <p className="pd-wrap-note">
                [선물 포장] ★배송메시지에 선물 포장 원하는 품목
                기재 필수! (미기재시 품목 임의 포장)
              </p>

              <div className="pd-extras__options">
                {addOns.map(x => (
                  <label
                    key={x.name}
                    className="pd-extras__option"
                  >
                    <input
                      type="checkbox"
                      checked={extras.includes(x.name)}
                      onChange={e =>
                        setExtras(prev =>
                          e.target.checked
                            ? [...prev, x.name]
                            : prev.filter(v => v !== x.name)
                        )
                      }
                    />
                    <span>{x.name}</span>
                    <span className="pd-extras__price">
                      {money(x.price)}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </details>
        <div className="pd-dispatch"><b>오늘출발 · 출고 안내</b><p>출고 마감 시간과 발송 예정일은 주문 시 확인해 주세요.</p></div>
        <div className="pd-total"><span>총 상품금액</span><strong>{money(total)}</strong></div>
        <div className="pd-actions">
          {/* <button className="pd-gift" onClick={buyNow} disabled={sold}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13" /><path d="M12 8C3 8 5 0 9 3l3 5c9 0 7-8 3-5z" /></svg>선물하기</button> */}
          <button onClick={addCart} disabled={sold}>장바구니</button><button onClick={buyNow} disabled={sold}>{sold ? '일시품절' : '구매하기'}</button>
        </div>

        {notice && <p role="status">{notice}</p>}
        {/* 팝업은 상품 상세 스타일(.pd button 등)이 섞이지 않도록 body에 띄움 */}
        {createPortal(<>
          <AccountPopup
            dialogRef={couponDialog}
            title="받을 수 있는 쿠폰이 없습니다."
            closeLabel="확인"
          />
          <AccountPopup
            dialogRef={loginDialog}
            title="로그인이 필요합니다"
            description="찜하기는 로그인 후 이용할 수 있습니다."
            confirmLabel="로그인"
            onConfirm={() => navigate('/login', { state: { from: pathname } })}
          />
          <AccountPopup
            dialogRef={guestPurchaseDialog}
            title="비회원으로 결제하시겠습니까?"
            description="비회원 구매 시 할인 및 적립 혜택이 없습니다. 결제를 진행하시겠습니까?"
            confirmLabel="비회원 구매"
            onLogin={() => navigate('/login', { state: { from: pathname } })}
            onConfirm={() => completePurchase(cartItem())}
          />
          <AccountPopup
            dialogRef={colorDialog}
            title="색상을 선택해 주세요"
            description="이 상품은 색상별로 판매됩니다. 가격 아래 색상 버튼이나 색상 선택칸에서 원하는 색상을 먼저 고른 뒤, 선물하기, 장바구니 또는 구매하기를 다시 눌러 주세요."
            closeLabel="확인"
          />
          <dialog ref={shareDialog} className="pd-share-dialog" aria-label="상품 공유하기" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
            <div className="pd-share-panel">
              <button type="button" className="pd-share-close" aria-label="닫기" onClick={() => shareDialog.current.close()}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
              <div className="pd-share-grid">
                {[
                  ['카카오톡', 'kakao', '#fee500', null],
                  ['페이스북', 'facebook', '#1877f2', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`],
                  ['트위터', 'x', '#000', `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(p.name)}`],
                  ['네이버', 'naver', '#03c75a', `https://share.naver.com/web/shareView?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(p.name)}`],
                  ['밴드', 'band', '#53645a', `https://band.us/plugin/share?body=${encodeURIComponent(p.name + ' ' + shareUrl)}`],
                  ['라인', 'line', '#06c755', `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}`]
                ].map(([label, mark, bg, url]) => <button key={label} type="button" onClick={() => {
                  if (url) window.open(url, '_blank', 'noopener,noreferrer')
                  else if (window.Kakao?.isInitialized?.() && window.Kakao.Share) window.Kakao.Share.sendDefault({ objectType: 'feed', content: { title: p.name, imageUrl: new URL(p.main_image, shareUrl).href, link: { mobileWebUrl: shareUrl, webUrl: shareUrl } } })
                  else setShareNotice('카카오톡 공유는 카카오 SDK 설정이 필요합니다. 아래 주소를 복사해 주세요.')
                }}><span style={{ background: bg, color: label === '카카오톡' ? '#352000' : '#fff' }}><ShareIcon name={mark} /></span>{label}</button>)}
              </div>
              <div className="pd-share-copy"><input aria-label="상품 주소" readOnly value={shareUrl} onFocus={e => e.target.select()} /><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(shareUrl); setShareNotice('상품 링크를 복사했습니다.') } catch { setShareNotice('주소를 선택하여 직접 복사해 주세요.') } }}>주소 복사</button></div>
              <p role="status">{shareNotice}</p>
            </div>
          </dialog>
          <div className="account-cart-toast" role="status">
            {toast && <span key={toast.id}>{toast.text}</span>}
          </div>
          <AccountPopup
            dialogRef={cartDialog}
            title="장바구니에 담았습니다"
            description="장바구니로 이동하시겠습니까?"
            closeLabel="쇼핑 계속하기"
            confirmLabel="장바구니 보기"
            onConfirm={() => navigate('/cart')}
          />
        </>, document.body)}
      </section>
      <section id="showroom" className="pd-content" ref={detailRef}>
        <div className="pd-tabs" role="tablist"><button role="tab" aria-selected={tab === 'detail'} onClick={() => setTab('detail')}>상세정보</button><button role="tab" aria-selected={tab === '3d'} onClick={() => setTab('3d')}>3D 광주요 쇼룸</button></div>
        {tab === 'detail' ? <div className="pd-description"><div className={`pd-description-images ${expanded ? 'is-expanded' : ''}`}><img
          src="/images/product/year-end-gift.webp"
          alt="광주요 연말 선물전"
        />
          {(expanded ? images : []).map((item, i) =>
            <img
              key={`${item.url}-${i}`}
              src={item.url}
              alt={item.alt || `${p.name} 상세정보 ${i + 1}`} loading="lazy" />)}
        </div>
          {<button
            className="pd-expand"
            aria-expanded={expanded}
            onClick={() => { if (expanded) detailRef.current?.scrollIntoView({ block: 'start' }); setExpanded(v => !v) }}>{expanded ? '상세정보 접기' : '상세정보 펼치기'}</button>}{expanded && !images.length && <p>등록된 상세 이미지가 없습니다.</p>}</div> : <Suspense fallback={<p role="status">3D 광주요 쇼룸을 불러오는 중입니다.</p>}><ProductShowroom productId={productId} productName={p.name} productColor={selectedColor?.label || color} /></Suspense>}
        {recommendations.length > 0 &&
          <section className="pd-related">
            <h2>고객님을 위한 추천상품</h2>
            <ul className="product-catalog-grid">
              {recommendations.map(x =>
                <ProductCatalogCard key={x.id} product={x} />)}
            </ul>
          </section>}
        <section className="pd-guides">
          <details>
            <summary>상품 결제 안내</summary>
            <p>{p.detail_purchase_information?.payment?.bank_transfer_deadline_days ? `무통장 입금 기한: ${p.detail_purchase_information.payment.bank_transfer_deadline_days}일` : '상품별 결제 안내를 확인해 주세요.'}
            </p>
          </details>
          <details>
            <summary>배송 안내</summary>
            <p>{p.shipping?.label}</p>
            <p>{p.detail_purchase_information?.shipping?.min_days && `배송 기간: ${p.detail_purchase_information.shipping.min_days}~${p.detail_purchase_information.shipping.max_days}일`}</p>
          </details>
          <details>
            <summary>교환/반품 안내</summary>
            <p>{p.detail_purchase_information?.returns?.request_within_days_after_receipt ? `상품 수령 후 ${p.detail_purchase_information.returns.request_within_days_after_receipt}일 이내 신청` : '상품별 교환 및 반품 조건을 확인해 주세요.'}</p>
          </details>
        </section>
      </section>
    </div>
  </main>
}
