import { useParams } from 'react-router-dom'
import { DinnerwareSets } from './DinnerwareSets'
import './scss/product-list.scss'

export const ProductList = () => {
  const { category } = useParams()
  if (category === 'rice-bowl-set' || category === 'rice-soup-bowl-set') return <DinnerwareSets key={category} isRiceBowlSet />
  if (category === 'small-dish' || category === 'sauce-dish') return <DinnerwareSets key={category} isSauceDish />
  if (category === 'cup-mug' || category === 'cup') return <DinnerwareSets key={category} isCupMug />
  if (category === 'plate') return <DinnerwareSets key={category} isPlate />
  if (category === 'side-dish') return <DinnerwareSets key={category} isSideDish />
  if (category === 'bowl') return <DinnerwareSets key={category} isBowl />
  if (category === 'tea-set') return <DinnerwareSets key={category} isTeaSet />
  if (category === 'spoon-rest') return <DinnerwareSets key={category} isSpoonRest />
  if (category === 'wonho') return <DinnerwareSets key={category} isWonho />
  if (category === 'objet') return <DinnerwareSets key={category} isObjet />
  if (category === 'cup-series') return <DinnerwareSets key={category} isCupSeries />
  if (category === 'dinnerware-set' || category === 'bowl-set') return <DinnerwareSets key={category} />

  return (
    <main className="product-list">
      <div className="product-list-title">
        <h1>존재하지 않는 카테고리</h1>
      </div>
    </main>
  )
}
