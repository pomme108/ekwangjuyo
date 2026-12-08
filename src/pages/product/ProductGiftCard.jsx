import { ProductColorGallery } from './ProductColorGallery'

const formatPrice = new Intl.NumberFormat('ko-KR')

export const ProductGiftCard = ({ item, showColorCount = false }) => {
  const colors = item.colorVariants
  const hasColorVariants = Boolean(colors?.length)

  return (
    <article className="product-gift-card">
      {hasColorVariants ? (
        <ProductColorGallery name={item.name} colors={colors} />
      ) : item.image ? (
        <img src={item.image} alt="" loading="lazy" width="366" height="366" />
      ) : (
        <div className="product-gift-card__placeholder" aria-hidden="true" />
      )}
      <h2>{item.name}</h2>
      {item.originalPrice && <del>{formatPrice.format(item.originalPrice)}원</del>}
      <p>
        {item.discount && <span className="product-gift-card__discount">{item.discount}%</span>}
        <strong>{formatPrice.format(item.price)}원</strong>
      </p>
      {item.soldOut && <span className="product-gift-card__sold-out">일시품절</span>}
      {(!hasColorVariants || showColorCount) && item.colors && <small>+{item.colors}Colors</small>}
    </article>
  )
}
