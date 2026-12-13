import { Action, Field, Page, Pagination, ProductPhoto, myCrumbs, productLink, hasOrderReview } from './ui'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAccount } from './AccountContext'
import { money } from '../../service/sampleData'
import { findProduct, productIdOf } from '../../service/accountProducts'

const reviewTags = [
  '손상 없이 배송됐어요', '포장이 꼼꼼해요', '여러 용도로 사용할 수 있어요',
  '사진과 색감이 같아요', '마감이 깔끔해요', '크기가 딱 좋아요', '음식이 돋보여요',
  '선물용으로 좋아요', '세척이 편해요', '무게감이 적당해요', '배송이 빨라요',
]
const maxPhotos = 5

// 첨부 사진은 긴 변 800px JPEG로 줄여 저장 (계정 저장 공간을 넘지 않도록)
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const image = new Image()
      image.onerror = reject
      image.onload = () => {
        const scale = Math.min(1, 720 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.7))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
const postDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: '2-digit', month: '2-digit', day: '2-digit',
})

function formatPostDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return postDate.formatToParts(date)
    .filter(({ type }) => type !== 'literal')
    .map(({ value }) => value)
    .join('.') + ' 작성'
}

// 게시글 사진 확대 보기 (여러 장이면 이전·다음)
function PhotoViewer({ images, index, onClose, onMove }) {
  const dialog = useRef(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return (
    <dialog
      ref={dialog}
      className="account-photo-viewer"
      aria-label="첨부 사진 크게 보기"
      onClose={onClose}
      onClick={event => { if (event.target === dialog.current) dialog.current.close() }}
    >
      <img src={images[index]} alt={`첨부 사진 ${index + 1} / ${images.length}`} />
      <button type="button" className="account-photo-viewer__close" aria-label="닫기" onClick={() => dialog.current.close()}>×</button>
      {images.length > 1 && <>
        <button type="button" className="account-photo-viewer__prev" aria-label="이전 사진" onClick={() => onMove((index + images.length - 1) % images.length)}>‹</button>
        <button type="button" className="account-photo-viewer__next" aria-label="다음 사진" onClick={() => onMove((index + 1) % images.length)}>›</button>
        <p className="account-photo-viewer__count">{index + 1} / {images.length}</p>
      </>}
    </dialog>
  )
}

export function AccountActivity({ kind }) {
  const { recentProducts, wishlist, setWishlist, orders, posts: postList, setPosts } = useAccount()
  // 구매한 상품: 취소·반품하지 않은 주문의 상품 전부 (최근 주문 순, 같은 상품은 한 번만)
  const purchased = [...new Map(orders
    .filter(order => !order.cancelled && !['취소', '반품'].includes(order.request?.type))
    .flatMap(order => (order.items || [{ product: order.product }]).map(({ product }) => [product.id, product]))).values()]
  const [params] = useSearchParams()
  const requestedProduct = kind === 'posts' ? params.get('write') : null
  const requestedOrder = requestedProduct ? params.get('order') : null
  const requestedItem = params.get('item')
  const reviewProducts = requestedOrder
    ? orders.filter(order => String(order.id) === requestedOrder && !order.cancelled && !['취소', '반품'].includes(order.request?.type))
      .flatMap(order => (order.items?.length ? order.items : [{ product: order.product }]).map(({ product }) => product))
    : purchased
  const selectedPurchase = reviewProducts.find(product => productIdOf(product.id) === requestedProduct
    && (!requestedItem || String(product.id) === requestedItem))
  const navigate = useNavigate()
  const [reviewRating, setReviewRating] = useState(3)
  const [formError, setFormError] = useState('')
  const [editor, setEditor] = useState(() => requestedProduct
    ? { productId: selectedPurchase?.id ?? '' }
    : null)
  const [tags, setTags] = useState([])
  const [photos, setPhotos] = useState([])
  const [photoError, setPhotoError] = useState('')
  const [viewer, setViewer] = useState(null)
  const editorForm = useRef(null)
  useEffect(() => {
    if (editor && !requestedProduct) editorForm.current?.elements.namedItem('title')?.focus()
  }, [editor, requestedProduct])
  const [notice, setNotice] = useState(null)
  const noticeVersion = useRef(0)
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 2000)
    return () => window.clearTimeout(timer)
  }, [notice])
  const posts = kind === 'posts'
  const [pages, setPages] = useState({})
  const listRef = useRef(null)
  const title = posts ? '나의 게시글' : '최근 본 상품'
  const items = posts
    ? postList
    : recentProducts.map(findProduct).filter(Boolean)
  const pageSize = posts ? 4 : 12
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const currentPage = Math.min(pages[kind] || 1, pageCount)
  const visibleItems = items.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  function changePage(next) {
    setPages(previous => ({ ...previous, [kind]: next }))
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  function toggleWishlist(product) {
    const saved = wishlist.includes(product.id)
    setWishlist(previous => previous.includes(product.id)
      ? previous.filter(id => id !== product.id)
      : [...previous, product.id])
    setNotice({
      id: ++noticeVersion.current,
      message: saved ? '찜을 해제했습니다.' : '위시리스트에 담았습니다.',
    })
  }

  function openEditor(post = {}) {
    setTags(Array.isArray(post.tags) ? post.tags : [])
    setPhotos(Array.isArray(post.images) ? post.images : [])
    setPhotoError('')
    setEditor(post)
  }

  async function addPhotos(event) {
    const files = [...event.target.files].filter(file => file.type.startsWith('image/'))
    event.target.value = ''
    if (!files.length) return
    const room = maxPhotos - photos.length
    setPhotoError(files.length > room ? `사진은 최대 ${maxPhotos}장까지 올릴 수 있습니다.` : '')
    try {
      const added = await Promise.all(files.slice(0, Math.max(0, room)).map(shrinkImage))
      setPhotos(previous => [...previous, ...added].slice(0, maxPhotos))
    } catch {
      setPhotoError('사진을 불러오지 못했습니다. 다른 사진을 선택해 주세요.')
    }
  }

  // Direct mouse/touch selection uses whole stars; the stepper keeps 0.1-point precision.
  function selectStarAtPointer(event) {
    const stars = [...event.currentTarget.querySelectorAll('button')]
    if (!stars.length) return
    const nearest = stars.reduce((closest, star, index) => {
      const bounds = star.getBoundingClientRect()
      const distance = Math.abs(event.clientX - (bounds.left + bounds.right) / 2)
      return distance < closest.distance ? { score: index + 1, distance } : closest
    }, { score: 1, distance: Infinity })
    setReviewRating(nearest.score)
  }

  function startStarSelection(event) {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    selectStarAtPointer(event)
  }

  function moveStarSelection(event) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) selectStarAtPointer(event)
  }

  function endStarSelection(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    if (event.type !== 'pointercancel') selectStarAtPointer(event)
    event.currentTarget.releasePointerCapture(event.pointerId)
  }

  function toggleTag(tag) {
    setTags(previous => previous.includes(tag)
      ? previous.filter(value => value !== tag)
      : [...previous, tag])
  }

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const body = String(form.get('body') || '').trim()
    const title = requestedProduct ? body.slice(0, 100) : String(form.get('title') || '').trim()
    if (requestedProduct && (!selectedPurchase || String(selectedPurchase.id) !== form.get('product'))) {
      setFormError('구매한 상품만 리뷰를 작성할 수 있습니다.')
      return
    }
    if (requestedOrder && hasOrderReview(postList, requestedOrder, selectedPurchase.id)) {
      setFormError('이미 리뷰를 작성한 상품입니다.')
      return
    }
    if (requestedProduct && body.length > 500) return
    if (!title || !body || !form.get('product') || !Number(form.get('rating'))) return
    const fields = { title, body, productId: String(form.get('product') || ''), rating: Number(form.get('rating') || 0), tags, images: photos, ...(requestedOrder ? { orderId: requestedOrder } : {}) }
    try {
      if (editor?.id && !requestedProduct) {
        setPosts(items => items.map(post => post.id === editor.id ? { ...post, ...fields } : post))
      } else {
        const post = { id: crypto.randomUUID(), ...fields, createdAt: new Date().toISOString() }
        setPosts(items => [post, ...items])
        setPages(previous => ({ ...previous, [kind]: 1 }))
      }
    } catch {
      // 브라우저 저장 공간이 가득 찬 경우 (사진이 많을 때)
      setPhotoError('저장 공간이 부족해 게시글을 저장하지 못했습니다. 사진 수를 줄여 다시 저장해 주세요.')
      return
    }
    setEditor(null)
    if (requestedProduct) navigate('/mypage/posts')
  }
  if (posts && requestedProduct) {
    const product = findProduct(selectedPurchase?.id || requestedProduct)
    const returnPath = '/community/review?product=' + encodeURIComponent(requestedProduct)
    return <main className="review-write-page">
      <nav className="review-write-page__breadcrumb" aria-label="현재 위치">
        <Link to="/">홈</Link><span aria-hidden="true">/</span>
        <span>커뮤니티</span><span aria-hidden="true">/</span>
        <Link to="/community/review">구매후기</Link><span aria-hidden="true">/</span>
        <Link to={returnPath}><span className="review-write-page__desktop-copy">상품별 후기</span><span className="review-write-page__responsive-copy">리뷰 작성</span></Link>
      </nav>
      <h1>리뷰 작성</h1>
      <form className="review-write-page__form" onSubmit={submit}>
        <div className="review-write-page__panel">
          <div className="review-write-page__field">
            <h2>구매 상품</h2>
            <p className="review-write-page__product">{product?.name || '상품 정보를 찾을 수 없습니다.'}</p>
            <input type="hidden" name="product" value={selectedPurchase?.id || ''} />
          </div>
          <section className="review-write-page__rating" aria-labelledby="review-write-rating-title">
            <h2 id="review-write-rating-title">별점</h2>
            <div className="review-write-page__rating-controls">
              <div className="review-write-page__stars" role="group" aria-label="별점 선택"
                onPointerDown={startStarSelection} onPointerMove={moveStarSelection}
                onPointerUp={endStarSelection} onPointerCancel={endStarSelection}>
                {[1, 2, 3, 4, 5].map(score => <button key={score} type="button" aria-label={score + '점'}
                  aria-pressed={reviewRating === score} onClick={() => setReviewRating(score)}>
                  <span className="review-write-page__star-empty" aria-hidden="true" />
                  <span className="review-write-page__star-fill" aria-hidden="true"
                    style={{ width: Math.max(0, Math.min(1, reviewRating - score + 1)) * 100 + '%' }} />
                </button>)}
              </div>
              <div className="review-write-page__stepper" role="group" aria-label="별점 조절">
                <button type="button" aria-label="별점 낮추기" disabled={reviewRating <= 1}
                  onClick={() => setReviewRating(value => Math.max(1, Math.round((value - 0.1) * 10) / 10))}>−</button>
                <output aria-live="polite" aria-label="선택한 별점">{reviewRating.toFixed(1)}</output>
                <button type="button" aria-label="별점 높이기" disabled={reviewRating >= 5}
                  onClick={() => setReviewRating(value => Math.min(5, Math.round((value + 0.1) * 10) / 10))}>+</button>
              </div>
              <input type="hidden" name="rating" value={reviewRating} />
            </div>
            <p className="review-write-page__hint"><span className="review-write-page__desktop-copy">− / + 버튼 또는 위 별을 눌러 선택하세요.</span><span className="review-write-page__responsive-copy">− / + 버튼으로 0.1점씩 조절하세요. (1.0~5.0점)</span></p>
          </section>
          <label className="review-write-page__field">
            <span>내용</span>
            <textarea name="body" required maxLength={500}
              placeholder="상품에 대한 소중한 경험을 들려주세요. (최대 500자)"
              onChange={event => {
                event.target.setCustomValidity(event.target.value.trim() ? '' : '내용을 입력해 주세요.')
                setFormError('')
              }} />
          </label>
          <section className="review-write-page__field" aria-labelledby="review-write-photo-title">
            <h2 id="review-write-photo-title">사진 (선택 · 최대 5장)</h2>
            <ul className="review-write-page__photos">
              {photos.map((src, index) => <li key={index}>
                <img src={src} alt={'첨부 사진 ' + (index + 1)} />
                <button type="button" className="review-write-page__photo-remove"
                  aria-label={'첨부 사진 ' + (index + 1) + ' 삭제'}
                  onClick={() => setPhotos(previous => previous.filter((_, i) => i !== index))}>×</button>
              </li>)}
              {photos.length < maxPhotos && <li>
                <label className="review-write-page__photo-add">
                  <input type="file" accept="image/*" multiple onChange={addPhotos} aria-label="사진 추가" />
                  <span aria-hidden="true">+</span><span>사진 추가</span>
                </label>
              </li>}
            </ul>
            {photoError && <p className="review-write-page__error" role="status">{photoError}</p>}
          </section>
          <section className="review-write-page__tags" aria-labelledby="review-write-tags-title">
            <h2 id="review-write-tags-title">후기 태그 (선택)</h2>
            <div role="group" aria-label="후기 태그">
              {reviewTags.map(tag => <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => toggleTag(tag)}>{tag}</button>)}
            </div>
          </section>
          {formError && <p className="review-write-page__error" role="alert">{formError}</p>}
        </div>
        <div className="review-write-page__actions">
          <Link to={returnPath}>취소</Link><button type="submit">저장</button>
        </div>
      </form>
    </main>
  }
  return (
    <Page
      title={title}
      crumbs={myCrumbs}
      actions={posts && <Action onClick={() => editor ? setEditor(null) : openEditor()}>{editor ? '작성 닫기' : '게시글 작성'}</Action>}
    >
      {posts && editor && (
        <form ref={editorForm} key={editor.id ?? 'new'} className="account-panel account-post-form" onSubmit={submit}>
          {/* 구매 상품 · 별점은 필수 */}
          <div className="account-post-form__row">
            <label className="account-field"><span>구매 상품</span><select name="product" required defaultValue={editor.productId ?? ''}><option value="" disabled>구매 상품을 선택해 주세요</option>{editor.productId && !purchased.some(product => product.id === editor.productId) && <option value={editor.productId}>{findProduct(editor.productId)?.name ?? '기존 구매 상품'}</option>}{purchased.map(product => <option key={product.id} value={product.id}>{product.name}{product.option ? ` (${product.option})` : ''}</option>)}</select>{!purchased.length && !editor.productId && <small className="account-description">구매한 상품이 있어야 게시글을 쓸 수 있습니다.</small>}</label>
            <label className="account-field"><span>별점</span><select name="rating" required defaultValue={editor.rating ? String(editor.rating) : ''}><option value="" disabled>별점을 선택해 주세요</option>{[5,4,3,2,1].map(score => <option key={score} value={score}>{score}점</option>)}</select></label>
          </div>
          <Field label="제목" name="title" defaultValue={editor.title} required maxLength={100} pattern=".*\S.*" />
          <label className="account-field">
            내용
            <textarea
              name="body"
              defaultValue={editor.body}
              rows={5}
              maxLength={1000}
              required
              onChange={(event) =>
                event.target.setCustomValidity(event.target.value.trim() ? '' : '내용을 입력해 주세요.')
              }
            />
          </label>
          <div className="account-field account-post-form__photos">
            <span>사진 (선택 · 최대 {maxPhotos}장)</span>
            <ul>
              {photos.map((src, index) => (
                <li key={index}>
                  <img src={src} alt={`첨부 사진 ${index + 1}`} />
                  <button type="button" aria-label={`첨부 사진 ${index + 1} 삭제`} onClick={() => setPhotos(previous => previous.filter((_, i) => i !== index))}>×</button>
                </li>
              ))}
              {photos.length < maxPhotos && (
                <li>
                  <label className="account-post-form__photo-add">
                    <input type="file" accept="image/*" multiple onChange={addPhotos} />
                    <span aria-hidden="true">+</span>
                    <small>사진 추가</small>
                  </label>
                </li>
              )}
            </ul>
            {photoError && <small className="account-message--error" role="status">{photoError}</small>}
          </div>
          <fieldset className="account-post-form__tags">
            <legend>후기 태그 (선택)</legend>
            {[...new Set([...reviewTags, ...tags])].map(tag => (
              <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => toggleTag(tag)}>{tag}</button>
            ))}
          </fieldset>
          <div className="account-post-form__actions">
            {/* 취소: 작성·수정 중인 내용을 저장하지 않고 닫기 */}
            <Action onClick={() => setEditor(null)}>취소</Action>
            <Action type="submit" kind="primary">
              {editor.id ? '수정 저장' : '저장'}
            </Action>
          </div>
        </form>
      )}
      {viewer && createPortal(
        <PhotoViewer images={viewer.images} index={viewer.index} onClose={() => setViewer(null)} onMove={index => setViewer(current => ({ ...current, index }))} />,
        document.body,
      )}
      {!posts && createPortal(
        <div className="account-cart-toast" role="status">
          {notice && <span key={notice.id}>{notice.message}</span>}
        </div>,
        document.body,
      )}
      {items.length ? (
        <>
        <ul className="account-activity-list" ref={listRef}>
          {visibleItems.map((item) => {
            const product = posts && (purchased.find(product => product.id === item.productId) ?? findProduct(item.productId))
            const rating = Math.min(5, Math.max(0, Math.trunc(Number(item.rating) || 0)))
            return (
            <li key={item.id} className={posts ? 'account-panel account-post' : 'account-panel account-recent-item'}>
              {posts ? (
                <>
                  <details open>
                    <summary>
                      {product ? (
                        <span className="account-product-info account-post__product">
                          {/* 상품 사진 · 이름 → 상품 상세 */}
                          <ProductPhoto product={product} inline to={productLink(product)} />
                          <span><strong>{productLink(product) ? <Link className="account-product-link" to={productLink(product)}>{product.name}</Link> : product.name}</strong><small>{product.option}</small></span>
                        </span>
                      ) : <strong>{item.title}</strong>}
                      <span className="account-post__toggle-open">펼치기</span>
                      <span className="account-post__toggle-close">접기</span>
                    </summary>
                    <div className="account-post__meta">
                      {rating > 0 && <span className="account-post__stars" aria-label={rating + '점'}>{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>}
                      {product && purchased.some(p => p.id === product.id) && <small className="account-post__verified">구매 인증</small>}
                    </div>
                    {item.createdAt && <p className="account-post__date">{formatPostDate(item.createdAt)}</p>}
                    <div className="account-post__body">
                      {product && <strong>{item.title}</strong>}
                      <p>{item.body}</p>
                    </div>
                    {Array.isArray(item.images) && item.images.length > 0 && (
                      <ul className="account-post__photos" aria-label="첨부 사진">
                        {item.images.map((src, index) => (
                          <li key={index}>
                            <button type="button" aria-label={`첨부 사진 ${index + 1} 크게 보기`} onClick={() => setViewer({ images: item.images, index })}>
                              <img src={src} alt="" loading="lazy" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {Array.isArray(item.tags) && item.tags.length > 0 && (
                      <ul className="account-post__tags" aria-label="후기 태그">
                        {item.tags.map(tag => <li key={tag}>{tag}</li>)}
                      </ul>
                    )}
                  </details>
                  <div className="account-post__actions">
                    <button type="button" onClick={() => openEditor(item)}>수정</button>
                    <button type="button" onClick={() => {
                      if (!window.confirm('이 게시글을 삭제하시겠습니까?')) return
                      setPosts(previous => previous.filter(post => post.id !== item.id))
                      if (editor?.id === item.id) setEditor(null)
                    }}>삭제</button>
                  </div>
                </>
              ) : (
                <>
                <div className="account-product-info">
                  <ProductPhoto product={item} />
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.option}</p>
                    <p className="account-recent-item__price">{money(item.price)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="account-recent-item__wish"
                  aria-label={item.name + ' 찜하기'}
                  aria-pressed={wishlist.includes(item.id)}
                  onClick={() => toggleWishlist(item)}
                >
                  <svg viewBox="0 0 26 24" aria-hidden="true" focusable="false">
                    <path d="M13 22C11 20.5 1 13.1 1 7.8A6.8 6.8 0 0 1 13 3.5a6.8 6.8 0 0 1 12 4.3C25 13.1 15 20.5 13 22Z" />
                  </svg>
                </button>
                </>
              )}
            </li>
          )})}
        </ul>
        <Pagination page={currentPage} pageCount={pageCount} onChange={changePage} label={title} />
        </>
      ) : (
        <p className="account-empty account-activity-empty">{posts ? '작성한 게시글이 없습니다.' : '최근 본 상품이 없습니다.'}</p>
      )}
    </Page>
  )
}
