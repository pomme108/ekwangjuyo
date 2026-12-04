import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ReviewNav } from './ReviewNav'
import { ReviewProduct } from './ReviewProduct'
import { ReviewPhoto} from './ReviewPhoto'
import { ReviewList } from './ReviewList'
import './scss/review.scss'

export const Review = () => {
  const [activeTab, setActiveTab] = useState('product')
  const [selectedReview, setSelectedReview] = useState(null)

  function openReview(productId, index) {
    setSelectedReview(productId + '-' + index)
    setActiveTab('board')
  }

  return (
    <section className="community-review">
      <div className="review-breadcrumb">
        <Link to="/">홈</Link>
        <span>/</span>
        <span>커뮤니티</span>
        <span>/</span>
        <span>구매후기</span>
      </div>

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