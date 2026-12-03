import { useEffect, useRef } from 'react'
import { Check, ProductPhoto } from './ui'

export function SelectAll({ ids, selection, onChange }) {
  const ref = useRef(null)
  const count = ids.filter((id) => selection.has(id)).length
  const allSelected = Boolean(ids.length && count === ids.length)

  useEffect(() => {
    ref.current.indeterminate = count > 0 && !allSelected
  }, [count, allSelected])

  return (
    <Check
      inputRef={ref}
      checked={allSelected}
      disabled={!ids.length}
      onChange={() => onChange(new Set(allSelected ? [] : ids))}
    >
      전체 선택 ({count}/{ids.length})
    </Check>
  )
}

export function ProductInfo({ product }) {
  return (
    <div className="account-product-info">
      <ProductPhoto product={product} />
      <div>
        <h2>{product.name}</h2>
        <p>{product.option}</p>
      </div>
    </div>
  )
}
