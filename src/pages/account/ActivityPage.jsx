import { Action, Field, Page, ProductPhoto, myCrumbs } from './ui'
import { useState } from 'react'
import { useAccount } from './AccountContext'
import { addToCart, money, products } from '../../service/sampleData'

export function AccountActivity({ kind }) {
  const { recentProducts, setRecentProducts, setCart, orders, posts: postList, setPosts } = useAccount()
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const posts = kind === 'posts'
  const purchased = [...new Map(orders.filter(order => order.status === '배송 완료').flatMap(order => (order.items || [{ product: order.product }]).map(({ product }) => [product.id, product]))).values()]
  const title = posts ? '나의 게시글' : '최근 본 상품'
  const items = posts
    ? postList
    : recentProducts.map((id) => products.find((product) => product.id === id)).filter(Boolean)
  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = form.get('title').trim(),
      body = form.get('body').trim()
    if (!title || !body) return
    setPosts((items) => [{ id: crypto.randomUUID(), title, body, productId: String(form.get('product') || ''), rating: Number(form.get('rating') || 0), createdAt: new Date().toISOString() }, ...items])
    setOpen(false)
  }
  return (
    <Page
      title={title}
      crumbs={myCrumbs}
      actions={posts && <Action onClick={() => setOpen(!open)}>{open ? '작성 닫기' : '게시글 작성'}</Action>}
    >
      {open && (
        <form className="account-panel account-post-form" onSubmit={submit}>
          <label className="account-field"><span>구매 상품 (선택)</span><select name="product"><option value="">일반 게시글</option>{purchased.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
          <label className="account-field"><span>별점 (선택)</span><select name="rating"><option value="0">선택 안 함</option>{[5,4,3,2,1].map(score => <option key={score} value={score}>{score}점</option>)}</select></label>
          <Field label="제목" name="title" required maxLength={100} pattern=".*\S.*" />
          <label className="account-field">
            내용
            <textarea
              name="body"
              rows={5}
              maxLength={1000}
              required
              onChange={(event) =>
                event.target.setCustomValidity(event.target.value.trim() ? '' : '내용을 입력해 주세요.')
              }
            />
          </label>
          <Action type="submit" kind="primary">
            저장
          </Action>
        </form>
      )}
      {notice && <p className="account-message" role="status">{notice}</p>}
      {items.length ? (
        <ul className="account-activity-list">
          {items.map((item) => {
            const product = posts && products.find(product => product.id === item.productId)
            return (
            <li key={item.id} className={posts ? 'account-panel account-post' : 'account-panel account-recent-item'}>
              {posts ? (
                <>
                  {product && <div className="account-product-info account-post__product"><ProductPhoto product={product}/><div><strong>{product.name}</strong><p>{product.option}</p></div></div>}
                  <details open>
                    <summary>{item.title}</summary>
                    {item.rating > 0 && <span className="account-post__stars" aria-label={item.rating + '점'}>{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</span>}
                    {product && purchased.some(p => p.id === product.id) && <small className="account-post__verified">구매 인증</small>}
                    {item.createdAt && <small>{new Date(item.createdAt).toLocaleDateString('ko-KR')} 작성</small>}
                    <p>{item.body}</p>
                  </details>
                  <button
                    type="button"
                    className="account-post__remove"
                    aria-label={item.title + ' 게시글 삭제'}
                    onClick={() => setPosts((previous) => previous.filter((post) => post.id !== item.id))}
                  >
                    ×
                  </button>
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
                <button type="button" className="account-recent-item__cart" aria-label={item.name + ' 장바구니 담기'} onClick={() => { setCart(cart => addToCart(cart, [item.id])); setNotice(item.name + ' 장바구니에 담았습니다.') }}>
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 3h2l2 13h12l2-9H6"/><circle cx="9" cy="21" r="1"/><circle cx="18" cy="21" r="1"/></svg>
                </button>
                <button type="button" className="account-post__remove" aria-label={item.name + ' 최근 본 상품 삭제'} onClick={() => setRecentProducts(previous => previous.filter(id => id !== item.id))}>×</button>
                </>
              )}
            </li>
          )})}
        </ul>
      ) : (
        <p className="account-empty">{posts ? '작성한 게시글이 없습니다.' : '최근 본 상품이 없습니다.'}</p>
      )}
    </Page>
  )
}
