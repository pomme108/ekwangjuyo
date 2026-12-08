import { useParams } from 'react-router-dom'
import { DinnerwareSets } from './DinnerwareSets'
import './scss/product-list.scss'

const categoryNames = {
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
  if (category === 'rice-bowl-set' || category === 'rice-soup-bowl-set') return <DinnerwareSets key={category} isRiceBowlSet />
  if (category === 'cup-series') return <DinnerwareSets key={category} isCupSeries />
  if (category === 'dinnerware-set' || category === 'bowl-set') return <DinnerwareSets key={category} />

  const categoryName = categoryNames[category]

  return (
    <main className="product-list">
      <div className="product-list-title">
        <h1>{categoryName || '존재하지 않는 카테고리'}</h1>
      </div>
    </main>
  )
}