import { useRef, useState } from 'react'

const formatPrice = new Intl.NumberFormat('ko-KR')

export const ProductGiftCard = ({ item }) => {
  const [selection, setSelection] = useState({ current: null, previous: null })
  const images = useRef(new Map())
  const lastRequest = useRef(0)
  const colors = item.colorVariants
  const activeColor = colors?.find(color => color.name === selection.current) ?? colors?.[0]

  async function selectColor(name) {
    const request = ++lastRequest.current
    if (name === activeColor.name) return

    try {
      await images.current.get(name)?.decode()
    } catch {
      return
    }

    if (request !== lastRequest.current) return
    setSelection(({ current }) => ({ current: name, previous: current ?? colors[0].name }))
  }

  return (
    <article className="product-gift-card">
      {activeColor ? (
        <div className={`product-gift-card__gallery${colors.length === 2 ? " product-gift-card__gallery--two-colors" : ""}`}>
          {colors.map(color => {
            const selected = color.name === activeColor.name

            return (
              <img
                key={color.name}
                className={`product-gift-card__variant-image${selected ? ' is-active' : color.name === selection.previous ? ' is-previous' : ''}`}
                ref={node => {
                  if (node) images.current.set(color.name, node)
                  else images.current.delete(color.name)
                }}
                src={color.image}
                alt={selected ? `${item.name} ${color.name}` : ''}
                aria-hidden={!selected}
                loading="lazy"
                width="366"
                height="366"
              />
            )
          })}
          <div className="product-gift-card__swatches" role="group" aria-label={`${item.name} 색상`}>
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
      ) : (
        <img src={item.image} alt="" loading="lazy" width="366" height="366" />
      )}
      <h2>{item.name}</h2>
      {item.originalPrice && <del>{formatPrice.format(item.originalPrice)}원</del>}
      <p>
        {item.discount && <span className="product-gift-card__discount">{item.discount}%</span>}
        <strong>{formatPrice.format(item.price)}원</strong>
      </p>
      {!activeColor && item.colors && <small>+{item.colors}Colors</small>}
    </article>
  )
}
