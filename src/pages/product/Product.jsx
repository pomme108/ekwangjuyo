import { ProductIntro } from './ProductIntro'
import { ProductNav } from './ProductNav'
import { ProductCategory } from './ProductCategory'

import './scss/product.scss'

export const Product = () => {
  return (
    <main className="product">
      <ProductIntro />
      <ProductNav />
      <ProductCategory />
    </main>
  )
}