import {
  EmailAuthProvider, GoogleAuthProvider, createUserWithEmailAndPassword, reauthenticateWithCredential, reauthenticateWithPopup,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, updateProfile, verifyBeforeUpdateEmail,
} from 'firebase/auth'
import { auth } from '../firebase/firebase'
import { saveMemberProfile } from './memberProfile'

function getConfiguredAuth() {
  if (!auth) throw Object.assign(new Error('Firebase 설정 필요'), { code: 'app/auth-not-configured' })
  return auth
}

export const login = (email, password) => signInWithEmailAndPassword(getConfiguredAuth(), email, password)
function googleProvider() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  return provider
}

export const loginWithGoogle = () => signInWithPopup(getConfiguredAuth(), googleProvider())
export const usesGoogleReauth = user => user?.providerData?.some(provider => provider.providerId === GoogleAuthProvider.PROVIDER_ID)
  && !user.providerData.some(provider => provider.providerId === EmailAuthProvider.PROVIDER_ID)

// 테스트 계정: 로그인 화면에 미리 채워 둔 아이디·비밀번호 (Firebase에 일반 회원으로 저장)
export const testAccount = { email: 'demo@example.test', password: 'GJ-e752c4cfb5ce2bbd!' }
const testProfile = { name: 'test', phone: '01000001234', landline: '', postcode: '06500', address: '서울특별시 서초구', detail: '상세주소 예시' }
export const isTestAccount = (email, password) => email.trim().toLowerCase() === testAccount.email && password === testAccount.password

// 테스트 계정으로 로그인 · Firebase에 아직 없으면 일반 회원가입처럼 만들고 회원정보(users/{uid})를 저장
export async function loginTestAccount() {
  const configured = getConfiguredAuth()
  try {
    await signInWithEmailAndPassword(configured, testAccount.email, testAccount.password)
    return null
  } catch (error) {
    if (!['auth/invalid-credential', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(error?.code)) throw error
  }
  const { user } = await createUserWithEmailAndPassword(configured, testAccount.email, testAccount.password)
  try { await updateProfile(user, { displayName: testProfile.name }) } catch { /* 이름은 회원정보에도 저장 */ }
  try {
    return { uid: user.uid, profile: await saveMemberProfile(user.uid, testProfile) }
  } catch {
    return null // 저장하지 못하면 일반 회원처럼 회원정보 입력 안내
  }
}

export const resetPassword = email => sendPasswordResetEmail(getConfiguredAuth(), email)

export async function register({ name, email, password }) {
  const { user } = await createUserWithEmailAndPassword(getConfiguredAuth(), email, password)
  try {
    await updateProfile(user, { displayName: name })
    return { uid: user.uid, nameSaved: true }
  } catch {
    return { uid: user.uid, nameSaved: false }
  }
}

export const emailWillChange = (user, email) => Boolean(user?.email) && user.email.toLowerCase() !== email.toLowerCase()

// 이름은 바로 변경, 이메일은 본인 재확인 후 확인 메일을 거쳐 변경
export async function saveProfile({ name, email, password }) {
  const user = getConfiguredAuth().currentUser
  if (!user?.email) throw Object.assign(new Error('로그인 필요'), { code: 'auth/requires-recent-login' })
  const emailChanged = emailWillChange(user, email)
  if (emailChanged) {
    if (usesGoogleReauth(user)) await reauthenticateWithPopup(user, googleProvider())
    else if (password) await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
    // 비밀번호 칸 없이 변경: 최근 로그인 상태면 바로 처리, 아니면 requires-recent-login 안내
    await verifyBeforeUpdateEmail(user, email)
  }
  if (name !== user.displayName) await updateProfile(user, { displayName: name })
  return emailChanged
}

const errors = {
  'app/auth-not-configured': 'Firebase 웹 앱 설정을 확인해 주세요.',
  'auth/invalid-credential': '이메일 또는 비밀번호를 확인해 주세요.',
  'auth/wrong-password': '비밀번호를 확인해 주세요.',
  'auth/invalid-api-key': 'Firebase 웹 앱의 API 키를 확인해 주세요.',
  'auth/configuration-not-found': 'Firebase 프로젝트에서  설정을 확인해 주세요.',
  'auth/invalid-email': '이메일 주소를 확인해 주세요.',
  'auth/user-not-found': '이메일 또는 비밀번호를 확인해 주세요.',
  'auth/email-already-in-use': '이미 가입된 이메일입니다.',
  'auth/weak-password': '비밀번호 조건을 확인해 주세요.',
  'auth/too-many-requests': '요청이 많습니다. 잠시 후 다시 시도해 주세요.',
  'auth/network-request-failed': '인터넷 연결을 확인해 주세요.',
  'auth/operation-not-allowed': 'Firebase에서 해당 로그인 제공자를 활성화해 주세요.',
  'auth/unauthorized-domain': '현재 사이트 주소를 Firebase Authentication의 승인된 도메인에 추가해 주세요.',
  'auth/auth-domain-config-required': 'Firebase 웹 앱의 Auth Domain을 설정해 주세요.',
  'auth/popup-blocked': '브라우저에서 로그인 팝업을 허용해 주세요.',
  'auth/popup-closed-by-user': '로그인 창이 닫혔습니다.',
  'auth/account-exists-with-different-credential': '이미 등록된 이메일입니다. 기존 가입 방식으로 로그인해 주세요.',
  'auth/requires-recent-login': '보안을 위해 로그아웃 후 다시 로그인한 다음 변경해 주세요.',
  'auth/missing-password': '이메일을 변경하려면 현재 비밀번호를 입력해 주세요.',
  'permission-denied': '저장할 수 없는 값이 있습니다. 입력 내용을 확인해 주세요.',
}

export const authError = error => errors[error?.code] ?? '처리 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.'
