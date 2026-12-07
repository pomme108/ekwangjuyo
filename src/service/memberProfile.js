import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/firebase'

// users/{uid} : 이름 · 휴대전화 · 일반전화 · 주소 (회원가입 시 저장, 기존 Firestore 규칙 그대로)
const profileFields = ['name', 'phone', 'landline', 'postcode', 'address', 'detail']

function ownProfile(uid) {
  if (!db || auth?.currentUser?.uid !== uid || !uid) {
    throw new Error('회원정보에 접근하려면 로그인해 주세요.')
  }
  return doc(db, 'users', uid)
}

// 규칙상 주소까지 있어야 users 문서를 저장할 수 있음
export const canSaveMemberProfile = profile => Boolean(profile?.postcode && profile?.address)

export async function loadMemberProfile(uid) {
  const snapshot = await getDoc(ownProfile(uid))
  return snapshot.exists() ? snapshot.data() : null
}

export async function saveMemberProfile(uid, profile) {
  const data = Object.fromEntries(profileFields.map(key => [key, String(profile?.[key] ?? '')]))
  await setDoc(ownProfile(uid), data)
  return data
}
