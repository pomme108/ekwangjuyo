import { catalog, swatchColor, optionImage, shouldHideColorChip } from './product-catalog-data'
import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '../account/AccountContext'
import { AccountPopup } from '../account/AccountPopup'
import { itemKey } from '../../service/accountProducts'
import { ProductCatalogCard } from './ProductCatalogCard'
import { categoryItems } from './product-categories'
import './scss/product-detail.scss'
import './scss/product-list.scss'

const ProductShowroom = lazy(() => import('./ProductShowroom'))

const money = n => `${Number(n || 0).toLocaleString('ko-KR')}원`
const unique = a => [...new Set(a.filter(Boolean))]
export function ProductDetail() {
  const { id } = useParams()
  const product = catalog.products.find(p => String(p.id) === String(id))
  return product ? <Detail key={id} p={product} /> : <main className="pd"><p>상품을 찾을 수 없습니다.</p><Link to="/products">전체 상품 보기</Link></main>
}
function Detail({ p }) {
  const category = categoryItems.find(item =>
    p.category_ids?.includes(item.jsonId)
  )
  const [image, setImage] = useState(p.main_image)
  const [color, setColor] = useState('')
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('detail')
  const [expanded, setExpanded] = useState(false)
  const [extras, setExtras] = useState([])
  const [notice, setNotice] = useState('')
  const detailRef = useRef(null)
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
  const { pathname } = useLocation()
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
  const colors = p.options?.find(o => o.name === '색상')?.values || []
  const [gallery, setGallery] = useState(
    [p.main_image].filter(Boolean)
  )

  useEffect(() => {
    let cancelled = false

    const removeDuplicates = async () => {
      const protectedImages = new Set(colors.map(c => optionImage(p, c)).filter(Boolean))
      const candidates = unique([
        p.main_image,
        ...(p.gallery_images || []),
        ...colors.map(c => optionImage(p, c))
      ]).filter(url => protectedImages.has(url) || !url.includes('/small/') || url.includes('/extra/small/'))
      const preferred = candidates.filter(url => protectedImages.has(url) || !url.includes('/extra/small/') || !candidates.some(other => other === url.replace('/extra/small/', '/extra/big/')))

      const result = []
      const signatures = []

      for (const url of preferred) {
        const signature = await getImageSignature(url)

        const duplicated = !protectedImages.has(url) && signatures.some(
          prev => isSameImage(prev, signature)
        )

        if (!duplicated) {
          result.push(url)
          signatures.push(signature)
        }
      }

      if (!cancelled) setGallery(result)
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
          ctx.drawImage(img, 0, 0, 32, 32)

          resolve(ctx.getImageData(0, 0, 32, 32).data)
        } catch {
          resolve(null)
        }
      }

      img.onerror = () => resolve(null)
      img.src = url
    })

  const isSameImage = (a, b) => {
    if (!a || !b) return false

    let diff = 0

    for (let i = 0; i < a.length; i++) {
      diff += Math.abs(a[i] - b[i])
    }

    return diff / a.length < 1.5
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
    const nextImage = optionImage(p, c)

    setColor(c.value)
    setImage(nextImage || p.main_image)
  }
  const selectedColor = colors.find(c => c.value === color)
  const parseReviewNumber = value => {
    if (value == null || String(value).trim() === '') return null
    const n = Number(String(value).replace(/,/g, ''))
    return Number.isFinite(n) && n >= 0 ? n : null
  }
  const reviewCount = parseReviewNumber(p.review_count)
  const rating = parseReviewNumber(p.rating)
  const purchase = () => setNotice('선물하기는 준비 중입니다.')
  // 장바구니 · 구매하기에 담을 상품(색상이 있으면 색상까지) 확인
  const cartItem = () => {
    if (sold) return null
    if (colors.length && !color) { setNotice(''); colorDialog.current?.showModal(); return null }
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
  // 구매하기: 고른 수량으로 담고 바로 주문·결제 페이지로 이동 (비회원은 비회원 주문)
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
  return <main className="pd">
    <div className="pd-layout">
      <section className="pd-gallery" aria-label="상품 이미지">
        <div className="pd-thumbs">
          {gallery.map(url => (
            <button
              key={url}
              aria-pressed={image === url}
              onClick={() => setImage(url)}
            >
              <img
                src={url}
                alt="상품 이미지 선택"
                className={
                  shouldHideColorChip(p, url)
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
            className={
              shouldHideColorChip(p, image || gallery[0])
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
        <div className="pd-name"><h1>{p.name}</h1><button aria-label="관심상품" aria-pressed={liked} onClick={toggleLike}>{liked ? '♥' : '♡'}</button><button aria-label="공유" onClick={async () => { try { await navigator.clipboard.writeText(window.location.href); setNotice('주소를 복사했습니다.') } catch { setNotice('주소창의 링크를 복사해 주세요.') } }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m9 10 6-4m-6 8 6 4" /></svg></button></div>
        {discount > 0 && <del>{money(p.retail_price)}</del>}
        <div className="pd-price">{discount > 0 && <b>{discount}%</b>} <strong>{price > 0 ? money(price) : p.product_fields?.['판매가'] || '가격 문의'}</strong>{sold && <span>일시품절</span>}</div>
        <div className="pd-swatches">{colors.map(c => <button key={c.value} title={c.label} aria-label={c.label} aria-pressed={color === c.value} disabled={c.disabled} onClick={() => choose(c)} style={{ background: swatchColor(c) }} />)}</div>
        <div className="pd-review">
          <span className="pd-review-star">★</span>

          <strong>
            {reviewCount !== 0 && rating > 0 && rating <= 5 ? rating.toFixed(1) : '-'}
          </strong>

          <span className="pd-review-divider">|</span>

          <Link
            to={`/product/${p.id}/reviews`}
            className="pd-review-link"
          >
            {reviewCount == null ? '리뷰 정보 없음' : `리뷰 ${reviewCount.toLocaleString('ko-KR')}개`}
          </Link>

          <div className="pd-review-images">
            {(p.review_images || []).slice(0, 3).map((url, i) => (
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
            onClick={() => setNotice("쿠폰 서비스 준비 중입니다.")}>쿠폰 받기 ↓</button>
        </div>
        {colors.length > 0 && (
          <div className="pd-color-select">
            <select aria-label="색상 선택" value={color} onChange={e => {
            const c = colors.find(x => x.value === e.target.value);
            if (c) choose(c); else { setColor(''); setImage(p.main_image) }
          }}>
            <option value="">색상 선택</option>
            {colors.map(c =>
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
        <div className="pd-actions"><button onClick={purchase} disabled={sold}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13" /><path d="M12 8C3 8 5 0 9 3l3 5c9 0 7-8 3-5z" /></svg>선물하기</button><button onClick={addCart} disabled={sold}>장바구니</button><button onClick={buyNow} disabled={sold}>{sold ? '일시품절' : '구매하기'}</button></div>
        <button className="pd-npay" onClick={() => setNotice("네이버페이 연동 준비 중입니다.")} disabled={sold}><b>Ⓝ pay</b> 결제하기</button>
        {notice && <p role="status">{notice}</p>}
        {/* 팝업은 상품 상세 스타일(.pd button 등)이 섞이지 않도록 body에 띄움 */}
        {createPortal(<>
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
          description="이 상품은 색상별로 판매됩니다. 원하는 색상을 선택한 후 장바구니 또는 구매하기를 눌러 주세요."
          closeLabel="확인"
        />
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
      <section className="pd-content" ref={detailRef}>
        <div className="pd-tabs" role="tablist"><button role="tab" aria-selected={tab === 'detail'} onClick={() => setTab('detail')}>상세정보</button><button role="tab" aria-selected={tab === '3d'} onClick={() => setTab('3d')}>3D 광주요 소품</button></div>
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
            onClick={() => { if (expanded) detailRef.current?.scrollIntoView({ block: 'start' }); setExpanded(v => !v) }}>{expanded ? '상세정보 접기' : '상세정보 펼치기'}</button>}{expanded && !images.length && <p>등록된 상세 이미지가 없습니다.</p>}</div> : <Suspense fallback={<p role="status">3D 광주요 소품을 불러오는 중입니다.</p>}><ProductShowroom productName={p.name} productColor={selectedColor?.label || color} /></Suspense>}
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
