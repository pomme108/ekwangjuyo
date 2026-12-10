import { colorOptions, shouldHideColorChip } from './product-catalog-data'
import { Link } from 'react-router-dom'
const money = n => `${n.toLocaleString('ko-KR')}원`
export const ProductCatalogCard = ({ product: p }) => {
  const colors = colorOptions(p).flatMap(o => o.values || [])
  const discount = p.price > 0 && p.retail_price > p.price ? Math.round((1 - p.price / p.retail_price) * 100) : 0
  const image = p.listing_image || p.main_image
  return <li className="product-catalog-card">
    <Link to={`/products/detail/${p.id}`} className="product-catalog-image">
      <img
        src={image}
        alt={p.name}
        loading="lazy"
        className={shouldHideColorChip(p, image) ? 'hide-color-chip' : ''}
      />
      {!p.fixedGiftImage && p.hover_image &&
        <img className={`product-catalog-hover${shouldHideColorChip(p, p.hover_image) ? ' hide-color-chip' : ''}`} src={p.hover_image} alt="" loading="lazy" />}
    </Link>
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
