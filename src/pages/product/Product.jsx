import { ProductIntro } from './ProductIntro'
import { ProductNav } from './ProductNav'
import { ProductCategory } from './ProductCategory'


export const Product = () => {
  return (
    <main className="product">
      <ProductIntro />
      <ProductNav />
      <ProductCategory />
    </main>
  )
}