import { ProfileTabs } from './AccountSubTabs'
import { Action, FormMessage, Page, myCrumbs } from './ui'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AccountPopup } from './AccountPopup'
import { AddressSearch } from './AddressSearch'
import { useAccount } from './AccountContext'
import { MemberExtraFields, PhoneField, readMemberExtra, readPhone } from './MemberFields'
import { authError, emailWillChange, saveProfile, usesGoogleReauth } from '../../service/authActions'
import { saveMemberProfile } from '../../service/memberProfile'
import { emptyMemberExtra, saveMemberExtra } from '../../service/memberExtra'
import './scss/member-profile.scss'

export function ProfilePage() {
  const { user, member, setMember, refreshUser, isDemoUser, onboarding } = useAccount()
  const googleReauth = usesGoogleReauth(user)
  const navigate = useNavigate()
  const onboardingDialog = useRef(null)
  const [editing, setEditing] = useState(false)
  const [formVersion, setFormVersion] = useState(0)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const nameInput = useRef(null)
  const detailInput = useRef(null)
  // 주소: 회원가입 때 입력한 주소(회원정보) · 수정 중에는 주소 입력 버튼으로 변경
  const [place, setPlace] = useState(null)

  useEffect(() => {
    if (editing) nameInput.current?.focus()
  }, [editing])

  // 구글 가입 등 회원정보가 없는 경우: 안내 팝업 → 확인 시 수정 중 상태
  useEffect(() => {
    const dialog = onboardingDialog.current
    if (onboarding === 'profile' && dialog && !dialog.open) dialog.showModal()
  }, [onboarding])

  const profile = member.profile ?? {}
  const extra = { ...emptyMemberExtra, ...member.extra }
  // 저장된 값이 있으면 그대로, 없으면 구글 계정에 연동된 값으로 채움
  const name = profile.name || user.displayName || ''
  const phone = profile.phone || (user.phoneNumber ?? '').replace(/^\+82/, '0').replace(/[^0-9]/g, '')
  const email = isDemoUser ? member.email ?? '' : user.email ?? ''
  const shownPlace = place ?? { postcode: profile.postcode ?? '', address: profile.address ?? '' }

  function startEdit() {
    setMessage(null)
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    setMessage(null)
    setPlace(null)
    setFormVersion(version => version + 1) // 입력값을 저장된 값으로 되돌림
  }

  async function submit(event) {
    event.preventDefault()
    if (!editing) return
    const element = event.currentTarget
    // 회원가입과 같이 비어 있는 필수 칸 옆에 '입력해 주세요' 안내를 띄움
    const flag = (name, text) => {
      const field = element.elements.namedItem(name)
      field.setCustomValidity(text)
      field.reportValidity()
      field.addEventListener('input', () => field.setCustomValidity(''), { once: true })
    }
    if (!element.reportValidity()) return
    const form = new FormData(element)
    const nextName = form.get('name').trim()
    const nextEmail = form.get('email').trim()
    const nextPhone = readPhone(form, 'mobile')
    const extraInput = readMemberExtra(form)
    if (!nextName) return flag('name', '이름을 입력해 주세요.')
    if (!/^[0-9]{10,11}$/.test(nextPhone)) return flag('mobileMiddle', '휴대전화 번호를 확인해 주세요.')
    if (extraInput.error) return setMessage({ error: true, text: extraInput.error })
    const { landline } = extraInput.values
    const nextAddress = { postcode: shownPlace.postcode, address: shownPlace.address, detail: String(form.get('detail') ?? '').trim() }
    if (!onboarding && !nextAddress.address) return setMessage({ error: true, text: '주소 입력 버튼을 눌러 주소를 선택해 주세요.' })
    // 주소가 아직 없으면(구글 가입) Firestore 규칙상 users 문서를 저장할 수 없으므로
    // 이름·전화번호는 임시로 들고 있다가 배송지 단계에서 주소와 함께 저장 (주소를 함께 입력하면 바로 저장)
    const draftOnly = Boolean(onboarding) && !nextAddress.address
    const emailChanged = !isDemoUser && emailWillChange(user, nextEmail)

    setBusy(true)
    setMessage(null)
    try {
      const nextProfile = { ...profile, name: nextName, phone: nextPhone, landline, ...(nextAddress.address ? nextAddress : {}) }
      if (isDemoUser) {
        setMember({ profile: nextProfile, extra: extraInput.values, email: nextEmail })
      } else {
        await saveProfile({ name: nextName, email: nextEmail })
        const savedProfile = draftOnly ? nextProfile : await saveMemberProfile(user.uid, nextProfile)
        const savedExtra = await saveMemberExtra(user.uid, extraInput.values)
        setMember({ profile: savedProfile, extra: savedExtra })
        refreshUser()
      }
      if (draftOnly) {
        navigate('/mypage/addresses/new', { state: { onboarding: true } })
        return
      }
      setEditing(false)
      setPlace(null)
      setFormVersion(version => version + 1)
      setMessage({
        text: emailChanged
          ? '회원정보를 저장했습니다. 새 이메일로 보낸 확인 링크를 열면 이메일 변경이 완료됩니다.'
          : '회원정보를 저장했습니다.',
      })
    } catch (error) {
      setMessage({ error: true, text: authError(error) })
    } finally {
      setBusy(false)
    }
  }

  if (member.status === 'loading') {
    return (
      <Page title="회원정보 수정" crumbs={myCrumbs}>
        <ProfileTabs />
        <p className="member-profile__status" role="status">회원정보를 불러오는 중입니다.</p>
      </Page>
    )
  }

  return (
    <Page title="회원정보 수정" crumbs={myCrumbs}>
      <ProfileTabs />
      <form
        key={formVersion}
        className={'member-profile' + (editing ? ' is-editing' : '')}
        onSubmit={submit}
      >
        {member.status === 'error' && (
          <p className="account-message account-message--error" role="status">
            저장된 회원정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}
        <fieldset className="member-profile__body" disabled={!editing || busy}>
          <section className="member-profile__section" aria-labelledby="member-basic">
            <h2 id="member-basic">기본정보</h2>
            <label className="signup-field member-field">
              <span>이름 *</span>
              <input ref={nameInput} name="name" defaultValue={name} autoComplete="name" maxLength={80} required />
            </label>
            <PhoneField name="mobile" label="휴대전화 *" mobile defaultValue={phone} />
            <PhoneField name="landline" label="일반전화" defaultValue={profile.landline} />
            <label className="signup-field member-field">
              <span>이메일 *</span>
              <input name="email" type="email" defaultValue={email} autoComplete="email" required />
            </label>
            {/* 주소: 회원가입 때 저장한 주소 (배송지 관리와 별개인 회원 기본 주소) */}
            <div className="signup-field member-field member-field--address">
              <span>주소 *</span>
              <div className="member-address">
                <input name="postcode" aria-label="우편번호" placeholder="우편번호" value={shownPlace.postcode} readOnly />
                {editing && (
                  <AddressSearch className="account-action" disabled={busy} onSelect={next => {
                    if (next.address !== shownPlace.address && detailInput.current) detailInput.current.value = ''
                    setPlace(next)
                    detailInput.current?.focus()
                  }} />
                )}
              </div>
              <input name="address" aria-label="기본주소" placeholder="주소 입력 버튼을 눌러 주소를 선택해 주세요" value={shownPlace.address} readOnly />
              <input ref={detailInput} name="detail" aria-label="상세주소" placeholder="동·호수 등 상세주소" defaultValue={profile.detail ?? ''} maxLength={200} autoComplete="address-line2" />
            </div>
            {editing && googleReauth && (
              <p className="member-profile__hint">이메일을 변경하면 저장할 때 Google 계정을 다시 확인합니다.</p>
            )}
          </section>
          <section className="member-profile__section" aria-labelledby="member-extra">
            <h2 id="member-extra">추가정보 <span>(선택)</span></h2>
            <MemberExtraFields extra={extra} />
          </section>
        </fieldset>
        <FormMessage message={message} />
        <div className="member-profile__actions">
          {editing ? (
            <>
              {!onboarding && <Action key="cancel" onClick={cancelEdit} disabled={busy}>취소</Action>}
              <Action key="save" type="submit" kind="primary" disabled={busy}>{busy ? '저장 중' : onboarding ? '저장하고 배송지 입력' : '저장하기'}</Action>
            </>
          ) : (
            <Action key="edit" kind="primary" onClick={startEdit}>수정하기</Action>
          )}
        </div>
      </form>
      <AccountPopup
        dialogRef={onboardingDialog}
        title="회원정보를 적어주세요"
        description="주문과 배송에 필요한 회원정보를 입력한 뒤 저장해 주세요."
        closeLabel="확인"
        onClose={startEdit}
      />
    </Page>
  )
}
