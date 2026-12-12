import { CommunityBreadcrumb } from './CommunityBreadcrumb'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ReviewProductDetail } from './ReviewProductDetail'
import reviewData from './review-data.json'
import { ReviewNav } from './ReviewNav'
import { ReviewProduct } from './ReviewProduct'
import { ReviewPhoto} from './ReviewPhoto'
import { ReviewList } from './ReviewList'
import './scss/review.scss'

export const Review = () => {
  const [params] = useSearchParams()
  const productId = params.get('product')
  const product = productId && reviewData.products.find(item => String(item.productId) === productId)
  const [activeTab, setActiveTab] = useState('product')
  const [selectedReview, setSelectedReview] = useState(null)

  function openReview(productId, index) {
    setSelectedReview(productId + '-' + index)
    setActiveTab('board')
  }

  if (product) return <ReviewProductDetail key={productId} product={product} />

  return (
    <section className="community-review">
      <CommunityBreadcrumb current="구매후기" />

      <h1 className="review-title">구매후기</h1>

      <ReviewNav
        activeTab={activeTab}
        setActiveTab={tab => { setSelectedReview(null); setActiveTab(tab) }}
      />

      {activeTab === 'photo' && <ReviewPhoto/>}

      {activeTab === 'board' && <ReviewList selectedReview={selectedReview} />}

      {activeTab === 'product' && <ReviewProduct onOpenReview={openReview} />}
    </section>
  )
}