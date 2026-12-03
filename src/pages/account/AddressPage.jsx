import { useRef, useState } from 'react'
import { useNavigate, useSearchParams, useOutletContext } from 'react-router-dom'
import { AccountPopup } from './AccountPopup'
import { blankAddress, saveAddress } from '../../service/sampleData'
import { Action, Check, Field, FormMessage, Page } from './ui'
import { ProfileTabs } from './ProfilePage'
import { profileCrumbs } from './accountUtils'

function AddressDeleteAction({ label = '삭제', onDelete }) {
  const dialogRef = useRef(null)

  return (
    <>
      <Action kind="danger" onClick={() => dialogRef.current.showModal()}>
        {label}
      </Action>
      <AccountPopup
        dialogRef={dialogRef}
        title="배송지를 삭제하시겠습니까?"
        description="저장된 배송지가 목록에서 제거됩니다."
        confirmLabel="삭제"
        confirmKind="danger-filled"
        onConfirm={onDelete}
      />
    </>
  )
}

export function AddressBook() {
  const { addresses, setAddresses } = useOutletContext()
  const onDeleteAddress = (id) => setAddresses((list) => list.filter((address) => address.id !== id))
  return (
    <Page title="배송지 관리" description="주문에 사용할 주소를 관리하세요." crumbs={profileCrumbs}>
      <ProfileTabs addresses />
      <section className="account-inset">
        <div className="account-section-heading">
          <h2>저장된 배송지</h2>
          <Action to="/mypage/addresses/new">배송지 추가</Action>
        </div>
        {addresses.length ? (
          <ul className="account-addresses">
            {addresses.map((address) => (
              <li className="account-panel" key={address.id}>
                <div>
                  <h2>
                    {address.label}
                    {address.primary && ' · 기본 배송지'}
                  </h2>
                  <p>
                    {address.recipient} · {address.phone}
                  </p>
                  <p className="account-description">
                    {address.address} · {address.detail}
                  </p>
                </div>
                <div className="account-actions account-addresses__actions">
                  <Action to={`/mypage/addresses/new?edit=${encodeURIComponent(address.id)}`}>수정</Action>
                  <AddressDeleteAction onDelete={() => onDeleteAddress(address.id)} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="account-addresses__empty" role="status">
            저장된 배송지가 없습니다.
          </p>
        )}
      </section>
    </Page>
  )
}

export function AddressForm() {
  const { addresses, setAddresses } = useOutletContext()
  const onDeleteAddress = (id) => setAddresses((list) => list.filter((address) => address.id !== id))
  const navigate = useNavigate()
  const [query] = useSearchParams()
  const current = addresses.find((address) => address.id === query.get('edit'))
  const values = current ?? blankAddress
  const [message, setMessage] = useState(null)
  const fields = [
    ['label', '배송지 이름', '예: 집'],
    ['recipient', '받는 분', '이름을 입력해 주세요.'],
    ['phone', '연락처', '010-0000-0000', 'tel'],
    ['postcode', '우편번호', '우편번호 입력'],
    ['address', '주소', '도로명 주소를 입력해 주세요.'],
    ['detail', '상세주소', '동·호수 등 상세주소'],
  ]

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const entry = { id: current?.id ?? crypto.randomUUID(), primary: form.has('primary') }
    for (const [name] of fields) entry[name] = form.get(name).trim()
    if (!entry.label || !entry.recipient || !entry.phone || !entry.postcode || !entry.address) {
      return setMessage({ error: true, text: '필수 배송지 정보를 입력해 주세요.' })
    }
    setAddresses((previous) => saveAddress(previous, entry))
    navigate('/mypage/addresses')
  }

  return (
    <Page
      title={current ? '배송지 수정' : '배송지 추가'}
      description="받는 분과 배송지 정보를 입력해 주세요."
      crumbs={profileCrumbs}
    >
      <ProfileTabs addresses />
      <form className="account-inset account-address-form" onSubmit={submit} key={current?.id ?? 'new'}>
        <div className="account-columns">
          {fields.map(([name, label, placeholder, type]) => (
            <Field
              key={name}
              name={name}
              label={label}
              placeholder={placeholder}
              type={type}
              defaultValue={values[name]}
              required={name !== 'detail'}
              inputMode={name === 'postcode' ? 'numeric' : undefined}
              className={name === 'address' || name === 'detail' ? 'account-field--wide' : ''}
            />
          ))}
        </div>
        <Check name="primary" defaultChecked={values.primary}>
          기본 배송지로 설정
        </Check>
        <div className="account-actions account-address-form__actions">
          <Action to="/mypage/addresses">취소</Action>
          <Action type="submit" kind="primary">
            배송지 저장
          </Action>
          {current && (
            <AddressDeleteAction
              label="배송지 삭제"
              onDelete={() => {
                onDeleteAddress(current.id)
                navigate('/mypage/addresses', { replace: true })
              }}
            />
          )}
        </div>
        <FormMessage message={message} />
      </form>
    </Page>
  )
}
