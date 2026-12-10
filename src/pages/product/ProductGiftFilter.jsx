import './scss/product-gift-filter.scss'

const priceOptions = ['전체', '1~5만원대', '5~10만원대', '10~20만원대', '20만원 이상']
const purposeOptions = ['전체', '결혼', '집들이', '선물', '명절']

export const ProductGiftFilter = ({ price, purpose, onPrice, onPurpose }) => (
  <div className="product-gift-filter">
    <div className="product-gift-filter__row" role="group" aria-label="가격대">
      <strong>가격대</strong>
      <div className="product-gift-filter__track">{priceOptions.map((label, index) => (
        <button key={label} type="button" aria-pressed={price === index} onClick={() => onPrice(index)}>{label}</button>
      ))}</div>
    </div>
    <div className="product-gift-filter__row" role="group" aria-label="선물 목적">
      <strong>선물 목적</strong>
      <div className="product-gift-filter__track">{purposeOptions.map(label => (
        <button key={label} type="button" aria-pressed={purpose === label} onClick={() => onPurpose(label)}>{label}</button>
      ))}</div>
    </div>
  </div>
)
