import './scss/product-gift-sort.scss'
import { useRef, useState } from 'react'
import { catalog, colorOptions, shouldHideColorChip } from './product-catalog-data'
import { Link } from 'react-router-dom'
import { ProductWishlistButton } from './ProductCatalogCard'
import './scss/product-gift.scss'
import './scss/product-color-gallery.scss'

const formatPrice = new Intl.NumberFormat('ko-KR')

export const ProductGiftCard = ({ item, showColorCount = false, detailPath }) => {
  const colors = item.colorVariants
  const original = catalog.products.find(p => String(p.id) === String(item.id))
  const count = colors?.length || (original ? new Set(colorOptions(original).flatMap(o => o.values || []).map(c => c.value || c.label).filter(Boolean)).size : item.colors || 0)
  const hasColorVariants = Boolean(colors?.length)
  const photo = item.image && <img className={shouldHideColorChip(item, item.image) ? 'hide-color-chip' : ''} src={item.image} alt="" loading="lazy" width="366" height="366" />

  return (
    <article className="product-gift-card">
      <div className="product-card-media">
      {hasColorVariants ? (
        <ProductColorGallery name={item.name} item={item} colors={colors} detailPath={detailPath} />
      ) : item.image ? (
        detailPath ? <Link to={detailPath} aria-label={item.name}>{photo}</Link> : photo
      ) : (
        <div className="product-gift-card__placeholder" aria-hidden="true" />
      )}
        <ProductWishlistButton productId={item.id} name={item.name} />
      </div>
      <h2>{detailPath ? <Link to={detailPath}>{item.name}</Link> : item.name}</h2>
      {item.originalPrice && <del>{formatPrice.format(item.originalPrice)}원</del>}
      <p>
        {item.discount && <span className="product-gift-card__discount">{item.discount}%</span>}
        <strong>{item.priceLabel ?? `${formatPrice.format(item.price)}원`}</strong>
      </p>
      {item.soldOut && <span className="product-gift-card__sold-out">일시품절</span>}
      {(!hasColorVariants || showColorCount) && count > 0 && <small>+{count}Colors</small>}
    </article>
  )
}

export const ProductColorGallery = ({ name, item, colors, detailPath }) => {
  const [selection, setSelection] = useState({ current: null, previous: null })
  const images = useRef(new Map())
  const lastRequest = useRef(0)
  const activeColor = colors.find(color => color.name === selection.current) ?? colors.find(c => c.detailPath === detailPath) ?? colors[0]

  async function selectColor(name) {
    const request = ++lastRequest.current
    if (name === activeColor.name) return

    try {
      await images.current.get(name)?.decode()
    } catch {
      return
    }

    if (request !== lastRequest.current) return
    setSelection(({ current }) => ({ current: name, previous: current ?? activeColor.name }))
  }

  return (
    <div className={`product-gift-card__gallery${colors.length === 2 ? " product-gift-card__gallery--two-colors" : ""}`}>
      {colors.map(color => {
        const selected = color.name === activeColor.name

        return (
          <img
            key={color.name}
            className={`product-gift-card__variant-image${selected ? ' is-active' : color.name === selection.previous ? ' is-previous' : ''}${shouldHideColorChip(item, color.image) ? ' hide-color-chip' : ''}`}
            ref={node => {
              if (node) images.current.set(color.name, node)
              else images.current.delete(color.name)
            }}
            src={color.image}
            alt={selected ? `${name} ${color.name}` : ''}
            aria-hidden={!selected}
            loading="lazy"
            width="366"
            height="366"
          />
        )
      })}
      {detailPath && (
        <Link className="product-gift-card__photo-link" to={activeColor.detailPath ?? detailPath}
          aria-label={activeColor.detailPath ? `${activeColor.name} 상품 상세 보기` : name} />
      )}
      <div className="product-gift-card__swatches" role="group" aria-label={`${name} 색상`}>
        {colors.map(color => (
          <button
            key={color.name}
            type="button"
            aria-label={color.name}
            title={color.name}
            aria-pressed={color.name === activeColor.name}
            style={{ background: color.swatch }}
            onClick={() => selectColor(color.name)}
          />
        ))}
      </div>
    </div>
  )
}



const sortOptions = [
  ['newest', '신상품순'],
  ['name', '상품명순'],
  ['lowest', '낮은 가격순'],
  ['highest', '높은 가격순'],
  ['reviews', '리뷰순']
]

export const ProductGiftSort = ({ sort, count, onSort, supportsReviewSort = false }) => (
  <div className="product-gift-sort">
    <div className="product-gift-sort__options" role="group" aria-label="상품 정렬">
      {sortOptions.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={sort === id} disabled={id === 'reviews' && !supportsReviewSort} onClick={() => onSort(id)}>
          {label}
        </button>
      ))}
    </div>
    <p className="product-gift-sort__count" aria-live="polite"><span>{count}</span> Items</p>
  </div>
)

