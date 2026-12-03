import { useParams } from 'react-router-dom'
import './scss/product-list.scss'

const categoryNames = {
  'dinnerware-set': '그릇세트',
  'cup-series': '잔 시리즈',
  'rice-soup-bowl-set': '공기대접 세트',
  'bowl': '볼',
  'sauce-dish': '종지',
  'side-dish': '찬기',
  'plate': '접시',
  'cup': '잔/머그',
  'tea-set': '다기/주기',
  'spoon-rest': '수저받침',
  'wonho': '원호',
  'objet': '기타/오브제'
}

export const ProductList = () => {
  const { category } = useParams()

  const categoryName = categoryNames[category]

  return (
    <main className="product-list">
      <div className="product-list-title">
        <h1>{categoryName || '존재하지 않는 카테고리'}</h1>
      </div>
    </main>
  )
}