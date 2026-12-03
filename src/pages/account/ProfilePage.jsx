import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { authError, saveProfile, usesGoogleReauth } from '../../service/authActions'
import { Action, Check, Field, FormMessage, Page } from './ui'
import { myCrumbs } from './accountUtils'

export function ProfileTabs({ addresses = false }) {
  return (
    <nav className="account-order-tabs" aria-label="회원정보 관리">
      <Link to="/mypage/profile" aria-current={!addresses ? 'page' : undefined}>
        회원정보 수정
      </Link>
      <Link to="/mypage/addresses" aria-current={addresses ? 'page' : undefined}>
        배송지 관리
      </Link>
    </nav>
  )
}

export function ProfilePage() {
  const { profile, setProfile } = useOutletContext()
  const { user, refreshUser, isDemoUser } = useAccount()
  const googleReauth = usesGoogleReauth(user)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const name = values.get('name').trim()
    if (!name) return setMessage({ error: true, text: '이름을 입력해 주세요.' })
    setBusy(true)
    setMessage(null)
    try {
      let emailChanged = false
      if (!isDemoUser) {
        emailChanged = await saveProfile({
          name,
          email: values.get('email').trim(),
          password: values.get('password'),
        })
        refreshUser()
      }
      setProfile({
        phone: values.get('phone'),
        emailOptIn: values.has('emailOptIn'),
        smsOptIn: values.has('smsOptIn'),
      })
      if (form.elements.password) form.elements.password.value = ''
      setMessage({
        text: emailChanged
          ? '새 이메일로 보낸 확인 링크를 열어 이메일 변경을 완료해 주세요.'
          : '변경사항을 저장했습니다.',
      })
    } catch (error) {
      setMessage({ error: true, text: authError(error) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page title="회원정보 수정" description="이메일과 연락처 등 기본 정보를 관리하세요." crumbs={myCrumbs}>
      <ProfileTabs />
      <form className="account-profile" onSubmit={submit}>
        <h2>회원정보</h2>
        <Field
          label="이름"
          name="name"
          defaultValue={user.displayName ?? ''}
          autoComplete="name"
          required
          maxLength={80}
          readOnly={isDemoUser}
        />
        <Field
          label="이메일"
          name="email"
          type="email"
          defaultValue={user.email}
          autoComplete="email"
          required={!isDemoUser}
          readOnly={isDemoUser}
        />
        <Field label="연락처" name="phone" type="tel" defaultValue={profile.phone} autoComplete="tel" />
        {!isDemoUser && !googleReauth && (
          <Field
            label="현재 비밀번호"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="변경 사항 저장 시 입력"
            required
          />
        )}
        {googleReauth && (
          <p className="account-description">변경사항을 저장할 때 Google 계정을 다시 확인합니다.</p>
        )}
        <fieldset>
          <legend>수신 설정</legend>
          <Check name="emailOptIn" defaultChecked={profile.emailOptIn}>
            이메일 혜택 안내 받기
          </Check>
          <Check name="smsOptIn" defaultChecked={profile.smsOptIn}>
            문자 혜택 안내 받기
          </Check>
        </fieldset>
        <Action type="submit" kind="primary" disabled={busy}>
          변경사항 저장
        </Action>
        <FormMessage message={message} />
      </form>
    </Page>
  )
}
