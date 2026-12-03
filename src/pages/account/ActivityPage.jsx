import { useState } from 'react'
import { useAccount } from './AccountContext'
import { money, products } from '../../service/sampleData'
import { Action, Field, Page, ProductPhoto } from './ui'
import { myCrumbs } from './accountUtils'

export function AccountActivity({ kind }) {
  const { recentProducts, posts: postList, setPosts } = useAccount()
  const [open, setOpen] = useState(false)
  const posts = kind === 'posts'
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
    setPosts((items) => [{ id: crypto.randomUUID(), title, body }, ...items])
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
      {items.length ? (
        <ul className="account-activity-list">
          {items.map((item) => (
            <li key={item.id} className={posts ? 'account-panel account-post' : 'account-panel'}>
              {posts ? (
                <>
                  <details>
                    <summary>{item.title}</summary>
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
                <div className="account-product-info">
                  <ProductPhoto product={item} />
                  <div>
                    <strong>{item.name}</strong>
                    <p>{money(item.price)}</p>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="account-empty">{posts ? '작성한 게시글이 없습니다.' : '최근 본 상품이 없습니다.'}</p>
      )}
    </Page>
  )
}
