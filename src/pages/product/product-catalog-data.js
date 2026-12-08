import catalog from '../../json/gwangjuyo-products.json'
export { catalog }

export const colorOptions = p => (p.options || []).filter(o => /^색상(?:\s*\d+)?$/.test(o.name.trim()))
export const swatchColor = c => c.swatch_color || '#e5e5e5'
export const optionImage = (p, c) => c?.image || null
export const shouldHideColorChip = (p, url) => !!url && (p.color_chip_images || []).includes(url)
