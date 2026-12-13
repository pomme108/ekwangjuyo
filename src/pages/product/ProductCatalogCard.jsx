import { colorOptions, shouldHideColorChip } from './product-catalog-data'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAccount } from '../account/AccountContext'
import { AccountPopup } from '../account/AccountPopup'
import { itemKey } from '../../service/accountProducts'
import './scss/product-list.scss'
const money = n => `${n.toLocaleString('ko-KR')}원`
export const ProductCatalogCard = ({ product: p }) => {
  const colors = colorOptions(p).flatMap(o => o.values || [])
  const discount = p.price > 0 && p.retail_price > p.price ? Math.round((1 - p.price / p.retail_price) * 100) : 0
  const image = p.listing_image || p.main_image
  return <li className="product-catalog-card">
    <div className="product-card-media">
    <Link to={`/products/detail/${p.id}`} className="product-catalog-image">
      <img
        src={image}
        alt={p.name}
        loading="lazy"
        className={(p.hideSeriesChip || shouldHideColorChip(p, image)) ? 'hide-color-chip' : ''}
      />
      {!p.fixedGiftImage && p.hover_image &&
        <img className={`product-catalog-hover${(p.hideSeriesChip || shouldHideColorChip(p, p.hover_image)) ? ' hide-color-chip' : ''}`} src={p.hover_image} alt="" loading="lazy" />}
    </Link>
      <ProductWishlistButton productId={p.id} name={p.name} />
    </div>
    <Link to={`/products/detail/${p.id}`}>
      <h2>{p.name}</h2>
    </Link>
    {!!discount && <del>{money(p.retail_price)}</del>}
    <p className="product-catalog-price">
      {!!discount && <strong>{discount}%</strong>} {p.price > 0 ? money(p.price) : (p.product_fields?.['판매가'] || '가격 문의')}</p>
    {colors.length > 0 && <small>+{new Set(colors.map(c => String(c.value || c.label || c.swatch_color || "").trim()).filter(Boolean)).size}Colors</small>}
    {p.availability === 'OutOfStock' &&
      <span className="product-catalog-soldout">일시품절</span>}
  </li>
}

// The same account wishlist is used by category cards, collection cards and My Page.
export function ProductWishlistButton({ productId, name }) {
  const { user, ready, wishlist, setWishlist } = useAccount()
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const loginDialog = useRef(null)
  const [showLogin, setShowLogin] = useState(false)
  const key = itemKey(productId)
  const liked = Boolean(user) && wishlist.includes(key)

  useEffect(() => {
    if (showLogin) loginDialog.current?.showModal()
  }, [showLogin])

  function toggleWishlist() {
    if (!ready) return
    if (!user) { setShowLogin(true); return }
    setWishlist(current => current.includes(key)
      ? current.filter(id => id !== key)
      : [...current, key])
  }

  return <>
    <button type="button" className="product-card-wish"
      aria-label={name + (liked ? ' 찜 해제' : ' 찜하기')}
      aria-pressed={liked} disabled={!ready} onClick={toggleWishlist}>
      <span className="product-card-wish__circle" aria-hidden="true" />
      <span className="product-card-wish__heart" aria-hidden="true" />
      <span className="product-card-wish__active" aria-hidden="true" />
      <span className="product-card-wish__fill" aria-hidden="true" />
    </button>
    {showLogin && createPortal(<AccountPopup
      dialogRef={loginDialog} title="로그인이 필요합니다"
      description="찜하기는 로그인 후 이용할 수 있습니다."
      confirmLabel="로그인" onClose={() => setShowLogin(false)}
      onConfirm={() => navigate('/login', { state: { from: pathname + search + hash } })}
    />, document.body)}
  </>
}
