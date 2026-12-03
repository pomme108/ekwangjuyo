import catalog from '../json/gwangjuyo-products.json'

const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
const categories = new Map(catalog.categories.map(({ id, name }) => [id, name]))
const index = catalog.products.flatMap(product => {
  const { id, name, main_image, source_url, sku, options, variants } = product
  if (!name || !source_url) return []
  const categoryNames = [...(product.category_ids ?? []), ...(product.breadcrumb_category_ids ?? [])]
    .map(id => categories.get(id)).filter(Boolean)
  const optionNames = (options ?? []).flatMap(option => option.values.map(value => value.label))
  const skuTerms = [sku, ...(variants ?? []).map(variant => variant.sku)].filter(Boolean)
  const fields = [...optionNames, ...categoryNames, ...skuTerms].map(normalize)
  if (name.includes('세트') && categoryNames.some(category => category.includes('선물'))) {
    fields.push('선물세트')
  }
  return [{
    id,
    name,
    image: main_image,
    url: source_url,
    price: product.selling_price ?? product.price,
    title: normalize(name),
    fields,
  }]
})

export function findProducts(query) {
  const phrase = normalize(query)
  if (!phrase) return []
  const terms = query.split(/\s+/).map(normalize).filter(Boolean)

  return index.flatMap(product => {
    const { title, fields } = product
    if (title === phrase) return [{ product, rank: 0 }]
    if (title.startsWith(phrase)) return [{ product, rank: 1 }]
    if (title.includes(phrase)) return [{ product, rank: 2 }]
    if (terms.every(term => title.includes(term))) return [{ product, rank: 3 }]
    if (fields.some(field => field.includes(phrase))
      || terms.every(term => title.includes(term) || fields.some(field => field.includes(term)))) {
      return [{ product, rank: 4 }]
    }
    return []
  }).sort((a, b) => a.rank - b.rank).map(({ product }) => product)
}
