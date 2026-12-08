import { Action, Field, Page, ProductPhoto, myCrumbs } from './ui'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAccount } from './AccountContext'
import { money, products } from '../../service/sampleData'

const reviewTags = ['손상 없이 배송됐어요', '포장이 꼼꼼해요', '여러 용도로 사용할 수 있어요']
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

export function AccountActivity({ kind }) {
  const { recentProducts, wishlist, setWishlist, orders, posts: postList, setPosts } = useAccount()
  const [editor, setEditor] = useState(null)
  const [tags, setTags] = useState([])
  const editorForm = useRef(null)
  useEffect(() => {
    if (editor) editorForm.current?.elements.namedItem('title')?.focus()
  }, [editor])
  const [notice, setNotice] = useState(null)
  const noticeVersion = useRef(0)
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 2000)
    return () => window.clearTimeout(timer)
  }, [notice])
  const posts = kind === 'posts'
  const purchased = [...new Map(orders.filter(order => order.status === '배송 완료').flatMap(order => (order.items || [{ product: order.product }]).map(({ product }) => [product.id, product]))).values()]
  const title = posts ? '나의 게시글' : '최근 본 상품'
  const items = posts
    ? postList
    : recentProducts.map((id) => products.find((product) => product.id === id)).filter(Boolean)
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
    setEditor(post)
  }

  function toggleTag(tag) {
    setTags(previous => previous.includes(tag)
      ? previous.filter(value => value !== tag)
      : [...previous, tag])
  }

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = form.get('title').trim()
    const body = form.get('body').trim()
    if (!title || !body) return
    const fields = { title, body, productId: String(form.get('product') || ''), rating: Number(form.get('rating') || 0), tags }
    if (editor.id) {
      setPosts(items => items.map(post => post.id === editor.id ? { ...post, ...fields } : post))
    } else {
      const post = { id: crypto.randomUUID(), ...fields, createdAt: new Date().toISOString() }
      setPosts(items => [post, ...items])
    }
    setEditor(null)
  }
  return (
    <Page
      title={title}
      crumbs={myCrumbs}
      actions={posts && <Action onClick={() => editor ? setEditor(null) : openEditor()}>{editor ? '작성 닫기' : '게시글 작성'}</Action>}
    >
      {posts && editor && (
        <form ref={editorForm} key={editor.id ?? 'new'} className="account-panel account-post-form" onSubmit={submit}>
          <label className="account-field"><span>구매 상품 (선택)</span><select name="product" defaultValue={editor.productId ?? ''}><option value="">일반 게시글</option>{editor.productId && !purchased.some(product => product.id === editor.productId) && <option value={editor.productId}>{products.find(product => product.id === editor.productId)?.name ?? '기존 구매 상품'}</option>}{purchased.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
          <label className="account-field"><span>별점 (선택)</span><select name="rating" defaultValue={editor.rating ?? 0}><option value="0">선택 안 함</option>{[5,4,3,2,1].map(score => <option key={score} value={score}>{score}점</option>)}</select></label>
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
          <fieldset className="account-post-form__tags">
            <legend>후기 태그 (선택)</legend>
            {[...new Set([...reviewTags, ...tags])].map(tag => (
              <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => toggleTag(tag)}>{tag}</button>
            ))}
          </fieldset>
          <Action type="submit" kind="primary">
            {editor.id ? '수정 저장' : '저장'}
          </Action>
        </form>
      )}
      {!posts && createPortal(
        <div className="account-cart-toast" role="status">
          {notice && <span key={notice.id}>{notice.message}</span>}
        </div>,
        document.body,
      )}
      {items.length ? (
        <ul className="account-activity-list">
          {items.map((item) => {
            const product = posts && (purchased.find(product => product.id === item.productId) ?? products.find(product => product.id === item.productId))
            const rating = Math.min(5, Math.max(0, Math.trunc(Number(item.rating) || 0)))
            return (
            <li key={item.id} className={posts ? 'account-panel account-post' : 'account-panel account-recent-item'}>
              {posts ? (
                <>
                  <details open>
                    <summary>
                      {product ? (
                        <span className="account-product-info account-post__product">
                          <ProductPhoto product={product} inline />
                          <span><strong>{product.name}</strong><small>{product.option}</small></span>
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
      ) : (
        <p className="account-empty account-activity-empty">{posts ? '작성한 게시글이 없습니다.' : '최근 본 상품이 없습니다.'}</p>
      )}
    </Page>
  )
}
