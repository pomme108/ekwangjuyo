/* eslint-disable react-refresh/only-export-components */
// 회원가입 · 회원정보 수정 · 배송지 · 주문결제에서 같이 쓰는 입력 묶음
import { useState } from 'react'

const mobilePrefixes = ['010', '011', '016', '017', '018', '019']
const landlinePrefixes = [
  '02', '031', '032', '033', '041', '042', '043', '044', '051',
  '052', '053', '054', '055', '061', '062', '063', '064', '070',
]

// 휴대전화 / 일반전화 / 연락처(둘 다 가능) 앞번호 목록
const prefixesFor = kind => (kind === 'mobile' ? mobilePrefixes : kind === 'landline' ? landlinePrefixes : [...mobilePrefixes, ...landlinePrefixes])

// 화면에 보여줄 때는 항상 하이픈 포함: 01015152525 → 010-1515-2525, 0212345678 → 02-1234-5678
export function displayPhone(value = '') {
  if (!value || String(value).includes('•')) return value || ''
  const digits = String(value).replace(/[^0-9]/g, '')
  if (digits.length < 9) return digits
  const head = digits.startsWith('02') ? 2 : 3
  return [digits.slice(0, head), digits.slice(head, -4), digits.slice(-4)].join('-')
}

const onlyDigits = event => {
  event.currentTarget.value = event.currentTarget.value.replace(/[^0-9]/g, '')
}

export function splitPhone(value = '', mobile = false) {
  const digits = value.replace(/[^0-9]/g, '')
  if (!digits) return { prefix: mobile ? '010' : '02', middle: '', last: '' }
  const head = !mobile && digits.startsWith('02') ? 2 : 3
  return { prefix: digits.slice(0, head), middle: digits.slice(head, -4), last: digits.slice(-4) }
}

export function readPhone(form, name) {
  const middle = form.get(name + 'Middle') ?? ''
  const last = form.get(name + 'Last') ?? ''
  if (!middle && !last) return ''
  return form.get(name + 'Prefix') + middle + last
}

// 년·월·일이 모두 선택되면 YYYY-MM-DD, 하나도 없으면 '', 일부만 있으면 null
export function readDate(form, name) {
  const parts = [0, 1, 2].map(i => form.get(name + i) || '')
  if (parts.every(part => !part)) return ''
  if (parts.some(part => !part)) return null
  const [year, month, day] = parts.map(Number)
  const date = new Date(year, month - 1, day)
  if (date.getMonth() !== month - 1) return null
  return [year, String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-')
}

export function readMemberExtra(form) {
  const values = {
    landline: readPhone(form, 'landline'),
    gender: form.get('gender') || '',
    birthday: readDate(form, 'birthday'),
    birthdayCalendar: form.get('calendar') === 'lunar' ? 'lunar' : 'solar',
    anniversary: readDate(form, 'anniversary'),
    spouseBirthday: readDate(form, 'spouseBirthday'),
    referrer: (form.get('referrer') || '').trim(),
  }
  const error =
    (form.get('landlineMiddle') || form.get('landlineLast')) && !/^[0-9]{9,11}$/.test(values.landline)
      ? '일반전화 중간번호와 끝번호를 모두 입력해 주세요.'
      : [values.birthday, values.anniversary, values.spouseBirthday].includes(null)
        ? '날짜는 년·월·일을 모두 선택해 주세요.'
        : values.referrer && !/^[a-z0-9]{4,16}$/.test(values.referrer)
          ? '추천인 아이디는 영문 소문자/숫자 4~16자로 입력해 주세요.'
          : null
  return { values, error }
}

// 폼 제출용(비제어) 전화번호 입력: 앞번호 선택 + 중간번호 + 끝번호
export function PhoneField({
  name, label, mobile = false, kind = mobile ? 'mobile' : 'landline', required = mobile, defaultValue = '',
  className = 'signup-field member-field', tripletClassName = 'signup-triplet member-triplet',
}) {
  const value = splitPhone(defaultValue, kind !== 'landline')
  const prefixes = prefixesFor(kind)
  return (
    <div className={className}>
      <span>{label}</span>
      <div className={tripletClassName}>
        <select name={name + 'Prefix'} aria-label={label + ' 앞번호'} defaultValue={value.prefix} required={required}>
          {[...new Set([...prefixes, value.prefix])].map(code => <option key={code}>{code}</option>)}
        </select>
        <input
          name={name + 'Middle'} aria-label={label + ' 중간번호'} type="tel" inputMode="numeric"
          pattern="[0-9]{3,4}" maxLength={4} defaultValue={value.middle} onInput={onlyDigits} required={required}
        />
        <input
          name={name + 'Last'} aria-label={label + ' 끝번호'} type="tel" inputMode="numeric"
          pattern="[0-9]{4}" maxLength={4} defaultValue={value.last} onInput={onlyDigits} required={required}
        />
      </div>
    </div>
  )
}

// 상태로 관리하는(제어) 전화번호 입력 — 값은 숫자만 이어붙인 문자열 (예: 01015152525)
export function PhoneInput({ label, value = '', onChange, kind = 'mobile', required = false, disabled = false, className = 'account-field phone-field' }) {
  const [parts, setParts] = useState(() => splitPhone(value, kind !== 'landline'))
  const [synced, setSynced] = useState(value)
  const compose = next => (next.middle || next.last ? next.prefix + next.middle + next.last : '')
  // 바깥에서 값이 바뀌면(저장 배송지 선택 등) 입력칸도 다시 나눔
  if (value !== synced) {
    setSynced(value)
    if (value !== compose(parts)) setParts(splitPhone(value, kind !== 'landline'))
  }
  const prefixes = prefixesFor(kind)
  function update(key, raw) {
    const next = { ...parts, [key]: key === 'prefix' ? raw : raw.replace(/[^0-9]/g, '').slice(0, 4) }
    setParts(next)
    const digits = compose(next)
    setSynced(digits)
    onChange(digits)
  }
  return (
    <div className={className}>
      <span>{label}</span>
      <div className="phone-triplet">
        <select aria-label={label + ' 앞번호'} value={parts.prefix} disabled={disabled} onChange={e => update('prefix', e.target.value)}>
          {[...new Set([...prefixes, parts.prefix])].map(code => <option key={code}>{code}</option>)}
        </select>
        <input aria-label={label + ' 중간번호'} type="tel" inputMode="numeric" pattern="[0-9]{3,4}" maxLength={4}
          value={parts.middle} disabled={disabled} required={required} onChange={e => update('middle', e.target.value)} />
        <input aria-label={label + ' 끝번호'} type="tel" inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
          value={parts.last} disabled={disabled} required={required || Boolean(parts.middle)} onChange={e => update('last', e.target.value)} />
      </div>
    </div>
  )
}

export function DateField({ name, label, calendar = false, defaultValue = '', defaultCalendar = 'solar' }) {
  const [year = '', month = '', day = ''] = defaultValue ? defaultValue.split('-').map(Number).map(String) : []
  const current = [year, month, day]
  return (
    <div className="signup-field member-field">
      <span>{label}</span>
      <div className="signup-triplet member-triplet">
        {[
          ['년', Array.from({ length: 121 }, (_, i) => new Date().getFullYear() - i)],
          ['월', Array.from({ length: 12 }, (_, i) => i + 1)],
          ['일', Array.from({ length: 31 }, (_, i) => i + 1)],
        ].map(([part, options], i) => (
          <select key={part} name={name + i} aria-label={label + ' ' + part} defaultValue={current[i]}>
            <option value="">{part}</option>
            {options.map(option => <option key={option} value={option}>{option}{part}</option>)}
          </select>
        ))}
      </div>
      {calendar && (
        <div className="signup-radio member-radio">
          <label>
            <input type="radio" name="calendar" value="solar" defaultChecked={defaultCalendar !== 'lunar'} />
            양력
          </label>
          <label>
            <input type="radio" name="calendar" value="lunar" defaultChecked={defaultCalendar === 'lunar'} />
            음력
          </label>
        </div>
      )}
    </div>
  )
}

export function GenderField({ defaultValue = '' }) {
  return (
    <div className="signup-field member-field member-field--gender">
      <span>성별</span>
      <div className="signup-radio member-radio">
        <label>
          <input type="radio" name="gender" value="male" defaultChecked={defaultValue === 'male'} />
          남자
        </label>
        <label>
          <input type="radio" name="gender" value="female" defaultChecked={defaultValue === 'female'} />
          여자
        </label>
      </div>
    </div>
  )
}

// 추가정보 묶음 (회원가입 · 회원정보 수정 공통)
export function MemberExtraFields({ extra = {} }) {
  return (
    <>
      <GenderField defaultValue={extra.gender} />
      <DateField name="birthday" label="생년월일" calendar defaultValue={extra.birthday} defaultCalendar={extra.birthdayCalendar} />
      <DateField name="anniversary" label="결혼기념일" defaultValue={extra.anniversary} />
      <DateField name="spouseBirthday" label="배우자생일" defaultValue={extra.spouseBirthday} />
      <label className="signup-field member-field">
        <span>추천인 아이디</span>
        <input
          name="referrer" placeholder="추천인 아이디를 입력해 주세요" autoComplete="off"
          pattern="[a-z0-9]{4,16}" maxLength={16} defaultValue={extra.referrer}
        />
      </label>
    </>
  )
}
