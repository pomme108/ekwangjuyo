import { Link, useParams } from 'react-router-dom'
import { promotions } from './Promotion'
import { PromotionArticleLayout } from './PromotionArticleLayout'
import { PromotionHoliday } from './PromotionHoliday'
import promotionArticles from './promotionArticles.json'
import './scss/promotion.scss'

export const PromotionDetail = () => {
  const { promotionId } = useParams()
  const index = promotions.findIndex(({ id }) => id === promotionId)
  const item = promotions[index]

  if (!item) {
    return (
      <main className="promotion-page">
        <p>프로모션을 찾을 수 없습니다.</p>
        <Link to="/community/promotion">목록으로 돌아가기</Link>
      </main>
    )
  }

  const articleNumber = item.image.match(/^event-(\d+)\.jpg$/)?.[1]
  const images = promotionArticles[articleNumber]

  return (
    <PromotionArticleLayout
      item={item}
      previous={promotions[index - 1]}
      next={promotions[index + 1]}
    >
      {item.id === 'holiday' ? <PromotionHoliday /> : images?.length > 0 && (
        <div className="promotion-holiday__article-images">
          {images.map(({ src, href }, imageIndex) => {
            const image = (
              <img
                src={src}
                alt={`${item.title} 안내 ${imageIndex + 1}`}
                loading={imageIndex === 0 ? 'eager' : 'lazy'}
              />
            )

            return href ? (
              <a key={src} href={href} target="_blank" rel="noopener noreferrer">{image}</a>
            ) : (
              <div key={src}>{image}</div>
            )
          })}
        </div>
      )}
    </PromotionArticleLayout>
  )
}
