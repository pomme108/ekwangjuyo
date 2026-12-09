import { AccountPopup } from './AccountPopup'
import { Action, Check, Field, FormMessage, Page, profileCrumbs } from './ui'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams, useOutletContext } from 'react-router-dom'
import { blankAddress, formatPhone, saveAddress } from '../../service/sampleData'
import { saveMemberProfile } from '../../service/memberProfile'
import { authError } from '../../service/authActions'
import { useAccount } from './AccountContext'
import { AddressSearch } from './AddressSearch'
import { PhoneField, readPhone, displayPhone } from './MemberFields'
import './scss/member-profile.scss'
import { ProfileTabs } from './AccountSubTabs'

function AddressDeleteAction({ onDelete }) {
  const dialogRef = useRef(null)

  return (
    <>
      <Action className="account-address-remove" aria-label="배송지 삭제" onClick={() => dialogRef.current.showModal()}>
        ×
      </Action>
      <AccountPopup
        dialogRef={dialogRef}
        title="배송지를 삭제하시겠습니까?"
        description="저장된 배송지가 목록에서 제거됩니다. 기본 배송지를 지우면 남은 첫 번째 배송지가 기본 배송지가 됩니다."
        confirmLabel="삭제"
        confirmKind="primary"
        onConfirm={onDelete}
      />
    </>
  )
}

export function AddressBook() {
  const { addresses, setAddresses } = useOutletContext()
  const { state } = useLocation()
  // 기본 배송지도 삭제 가능 · 지우면 남은 첫 번째 배송지가 기본 배송지가 됨
  const onDeleteAddress = (id) => setAddresses((list) => {
    const rest = list.filter((address) => address.id !== id)
    return rest.length && !rest.some((address) => address.primary) ? rest.map((address, index) => ({ ...address, primary: index === 0 })) : rest
  })
  return (
    <Page title="배송지 관리" crumbs={profileCrumbs}>
      <ProfileTabs addresses />
      {state?.setupComplete && (
        <p className="account-message account-inset" role="status">회원정보와 기본 배송지를 저장했습니다.</p>
      )}
      <section className="account-inset">
        <div className="account-section-heading">
          <h2>저장된 배송지</h2>
        </div>
        {addresses.length ? (
          <ul className="account-addresses">
            {addresses.map((address) => (
              <li className="account-panel" key={address.id}>
                <div>
                  <h2>
                    {address.label}
                    {address.primary && ' (기본)'}
                  </h2>
                  <p>
                    {address.recipient} · {displayPhone(address.phone)}
                  </p>
                  <p className="account-description">
                    {address.address} · {address.detail}
                  </p>
                </div>
                <div className="account-actions account-addresses__actions">
                  {/* 하단 수정하기 버튼을 없앴으므로 배송지가 1개여도 각 배송지에서 수정 가능 */}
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
        <div className="account-actions account-address-book-actions">
          <Action kind="primary" to="/mypage/addresses/new">배송지 추가</Action>
        </div>
      </section>
    </Page>
  )
}

export function AddressForm() {
  const { addresses } = useOutletContext()
  const { onboarding, member } = useAccount()
  const [query] = useSearchParams()
  const current = addresses.find((address) => address.id === query.get('edit'))
  const settingUp = onboarding === 'address'
  // 회원정보 입력 직후에는 저장한 이름·휴대전화로 집 / 기본 배송지를 미리 채움
  const values = current ?? (settingUp
    ? { ...blankAddress, label: '집', recipient: member.profile?.name ?? '', phone: formatPhone(member.profile?.phone), primary: true }
    : blankAddress)
  return <AddressFormBody key={current?.id ?? (settingUp ? 'setup' : 'new')} current={current} values={values} settingUp={settingUp} />
}

function AddressFormBody({ current, values: initialValues, settingUp }) {
  const { setAddresses } = useOutletContext()
  const { user, member, setMember } = useAccount()
  const navigate = useNavigate()
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  // '내 주소 입력': 회원정보(기본정보)의 이름·휴대전화·주소로 채움 → 다시 누르면 비움
  const [values, setValues] = useState(initialValues)
  const [useMine, setUseMine] = useState(false)
  const [fieldsVersion, setFieldsVersion] = useState(0)
  const [place, setPlace] = useState({ postcode: initialValues.postcode ?? '', address: initialValues.address ?? '' })
  const profile = member.profile ?? {}
  const hasMyAddress = Boolean(profile.postcode && profile.address)
  function fillMine(checked) {
    const label = formRef.current?.elements.namedItem('label')?.value ?? values.label
    const next = checked
      ? { ...values, label: label || '집', recipient: profile.name ?? '', phone: formatPhone(profile.phone), postcode: profile.postcode, address: profile.address, detail: profile.detail ?? '' }
      : { ...blankAddress, label, primary: values.primary }
    setUseMine(checked)
    setValues(next)
    setPlace({ postcode: next.postcode ?? '', address: next.address ?? '' })
    setFieldsVersion(version => version + 1)
  }
  const setupDialog = useRef(null)
  const formRef = useRef(null)
  const detailInput = useRef(null)
  const fields = [
    ['label', '배송지 이름', '예: 집'],
    ['recipient', '받는 분', '이름을 입력해 주세요.'],
    ['phone', '연락처', '010-0000-0000', 'tel'],
  ]

  useEffect(() => {
    const dialog = setupDialog.current
    if (settingUp && dialog && !dialog.open) dialog.showModal()
  }, [settingUp])

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const entry = {
      id: settingUp ? 'home' : current?.id ?? crypto.randomUUID(),
      // 기본 배송지는 다른 배송지를 기본으로 지정할 때만 바뀜
      primary: settingUp || Boolean(current?.primary) || form.has('primary'),
      ...place,
      detail: form.get('detail').trim(),
    }
    for (const [name, , , type] of fields) entry[name] = type === 'tel' ? readPhone(form, name) : form.get(name).trim()
    if (!entry.label || !entry.recipient || !entry.phone) {
      return setMessage({ error: true, text: '필수 배송지 정보를 입력해 주세요.' })
    }
    if (!/^0[0-9]{8,10}$/.test(entry.phone.replace(/-/g, '')) || /[^0-9-]/.test(entry.phone)) {
      return setMessage({ error: true, text: '연락처는 숫자로 된 전화번호만 입력해 주세요.' })
    }
    entry.phone = formatPhone(entry.phone)
    if (!entry.postcode || !entry.address) {
      return setMessage({ error: true, text: '주소 입력 버튼을 눌러 주소를 선택해 주세요.' })
    }
    setBusy(true)
    setMessage(null)
    try {
      if (settingUp) {
        // 회원정보(이름·휴대전화·일반전화) + 주소를 Firestore users/{uid}에 함께 저장 (배송지 관리에는 만들지 않음)
        const profile = await saveMemberProfile(user.uid, {
          ...member.profile, postcode: entry.postcode, address: entry.address, detail: entry.detail,
        })
        setMember({ profile })
        navigate('/mypage/profile')
        return
      }
      setAddresses((previous) => saveAddress(previous, entry))
      navigate('/mypage/addresses')
    } catch (error) {
      setMessage({ error: true, text: authError(error) })
      setBusy(false)
    }
  }

  return (
    <Page title="배송지 관리" crumbs={profileCrumbs}>
      <ProfileTabs addresses />
      <form ref={formRef} className="account-inset account-address-form" onSubmit={submit}>
        {!current && !settingUp && (
          <div className="account-address-form__mine">
            <Check checked={useMine} disabled={!hasMyAddress} onChange={event => fillMine(event.target.checked)}>
              내 주소 입력{!hasMyAddress && ' (회원정보에 주소를 먼저 저장해 주세요)'}
            </Check>
          </div>
        )}
        <div className="account-columns" key={fieldsVersion}>
          {fields.map(([name, label, placeholder, type]) =>
            type === 'tel' ? (
              // 연락처: 앞번호 선택 + 중간번호 + 끝번호 (숫자만)
              <PhoneField
                key={name}
                name={name}
                label={label}
                kind="any"
                required
                defaultValue={values[name]}
                className="account-field phone-field"
                tripletClassName="phone-triplet"
              />
            ) : (
              <Field
                key={name}
                name={name}
                label={label}
                placeholder={placeholder}
                type={type}
                defaultValue={values[name]}
                required
              />
            ),
          )}
          <div className="account-field account-field--wide account-address-field">
            <span>주소</span>
            <div className="account-address-search">
              <input name="postcode" aria-label="우편번호" placeholder="우편번호" value={place.postcode} disabled />
              <AddressSearch
                className="account-action"
                disabled={busy}
                onSelect={(next) => {
                  if (next.address !== place.address && detailInput.current) detailInput.current.value = ''
                  setPlace(next)
                  detailInput.current?.focus()
                }}
              />
            </div>
            <input name="address" aria-label="기본주소" placeholder="주소 입력 버튼을 눌러 주소를 선택해 주세요" value={place.address} disabled />
            <input ref={detailInput} name="detail" aria-label="상세주소" placeholder="동·호수 등 상세주소" defaultValue={values.detail} maxLength={200} />
          </div>
        </div>
        {!settingUp && (
          <Check name="primary" defaultChecked={values.primary} disabled={Boolean(current?.primary)}>
            기본 배송지로 설정
          </Check>
        )}
        <div className="account-actions account-address-form__actions">
          {/* 구글 가입 후 필수 입력 단계에서는 취소 없이 저장만 가능 */}
          {!settingUp && (
            <Action disabled={busy} onClick={() => navigate('/mypage/addresses')}>
              취소
            </Action>
          )}
          <Action type="submit" kind="primary" disabled={busy}>
            {busy ? '저장 중' : settingUp ? '배송지 저장하기' : current ? '변경사항 수정하기' : '저장하기'}
          </Action>
        </div>
        <FormMessage message={message} />
      </form>
      <AccountPopup
        dialogRef={setupDialog}
        title="배송지 정보를 적어주세요"
        description="입력한 주소는 집 / 기본 배송지로 저장됩니다."
        closeLabel="확인"
        onClose={() => formRef.current?.elements.namedItem('label')?.focus()}
      />
    </Page>
  )
}
