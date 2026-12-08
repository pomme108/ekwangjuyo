// 추가정보 (성별 · 생년월일 · 결혼기념일 · 배우자생일 · 추천인)
// Firestore 규칙을 바꾸지 않도록 UID별로 브라우저 저장소에 따로 보관합니다.
export const emptyMemberExtra = {
  gender: '',
  birthday: '',
  birthdayCalendar: 'solar',
  anniversary: '',
  spouseBirthday: '',
  referrer: '',
}

const extraFields = Object.keys(emptyMemberExtra)
const extraKey = uid => 'kwangjuyo-member-extra-' + uid

export function normalizeMemberExtra(extra) {
  return Object.fromEntries(extraFields.map(key => [key, String(extra?.[key] ?? emptyMemberExtra[key])]))
}

export async function loadMemberExtra(uid) {
  try {
    const saved = JSON.parse(localStorage.getItem(extraKey(uid)))
    return saved?.uid === uid ? normalizeMemberExtra(saved) : null
  } catch {
    return null
  }
}

export async function saveMemberExtra(uid, extra) {
  const data = normalizeMemberExtra(extra)
  localStorage.setItem(extraKey(uid), JSON.stringify({ uid, ...data }))
  return data
}
