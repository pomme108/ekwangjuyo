import { shouldHideColorChip } from './product-catalog-data'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './scss/product-color-gallery.scss'

export const ProductColorGallery = ({ name, colors, imageLink }) => {
  const [selection, setSelection] = useState({ current: null, previous: null })
  const images = useRef(new Map())
  const lastRequest = useRef(0)
  const activeColor = colors.find(color => color.name === selection.current) ?? colors.find(c => c.detailPath === imageLink) ?? colors[0]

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

  const photos = colors.map(color => {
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
        alt={selected ? `${name} ${color.name}` : ''}
        aria-hidden={!selected}
        loading="lazy"
        width="366"
        height="366"
      />
    )
  })

  return (
    <div className={`product-gift-card__gallery${colors.length === 2 ? " product-gift-card__gallery--two-colors" : ""}`}>
      {colors.map(color => {
        const selected = color.name === activeColor.name

        return (
          <img
            key={color.name}
            className={`product-gift-card__variant-image${selected ? ' is-active' : color.name === selection.previous ? ' is-previous' : ''}${shouldHideColorChip(null, color.image) ? ' hide-color-chip' : ''}`}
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
