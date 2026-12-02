import { useState } from 'react'
import { BrandHeading } from './BrandCommon'
import './scss/brand.scss'

// 시안에 제공된 매장 정보 (실제 운영 정보 검증 전)
const stores = [
  ['백화점', '경기', '현대 판교점', '경기도 성남시 분당구 판교역로 146번길 20, 현대백화점 판교점 8층', '031-5170-2812'],
  ['백화점', '서울', '롯데 본점', '서울특별시 중구 을지로 30 롯데백화점 본점 8층', '02-772-3822'],
  ['백화점', '서울', '롯데 잠실점', '서울특별시 송파구 올림픽로 240 9층', '02-2143-7768'],
  ['백화점', '부산', '신세계 센텀시티점', '부산광역시 해운대구 센텀남대로 35 7층', '051-745-2319'],
  ['백화점', '대구', '신세계 대구점', '대구광역시 동구 동부로 149 7층', '053-661-6762'],
  ['백화점', '서울', '신세계 타임스퀘어점', '서울특별시 영등포구 영중로 9 리빙관 2층', '02-2639-4070'],
  ['백화점', '서울', '신세계 강남점', '서울특별시 서초구 신반포로 176 9층', '02-3479-1737'],
  ['직영점', '서울', '광주요 한남점', '서울특별시 용산구 한남대로20길 28', '02-3446-4800'],
  ['직영점', '서울', '광주요 안녕인사동점', '서울 종로구 인사동길 49 안녕인사동 1층 104호', '070-4112-4994'],
  ['직영점', '경기', '광주요 이천센터점', '경기도 이천시 신둔면 경충대로 3234', '031-632-4864'],
].map(([type, region, name, address, phone], i) => ({ id: i + 1, type, region, name, address, phone }))
const initial = { type: '', region: '', query: '' }
export const Store = () => {
  const [draft, setDraft] = useState(initial)
  const [filter, setFilter] = useState(initial)
  const [selected, setSelected] = useState(1)
  const results = stores.filter(s => (!filter.type || s.type === filter.type) && (!filter.region || s.region === filter.region) && `${s.name} ${s.address} ${s.region}`.toLowerCase().includes(filter.query.trim().toLowerCase()))
  const current = results.find(s => s.id === selected) || results[0]
  const update = (key, value) => setDraft(old => ({ ...old, [key]: value }))
  return <main className="brand-page brand-store">
    <BrandHeading title="스토어" />
    <section className="brand-inner brand-store__body">
      <form className="brand-store__filter"
        onSubmit={e => { e.preventDefault(); setFilter({ ...draft }); setSelected(null) }}>
        <select aria-label="매장 유형"
          value={draft.type}
          onChange={e => update('type', e.target.value)}>
          <option value="">전체 매장</option>
          <option>백화점</option>
          <option>직영점</option>
        </select>
        <select aria-label="지역"
          value={draft.region}
          onChange={e => update('region', e.target.value)}>
          <option value="">전체 지역</option>
          {['서울', '경기', '부산', '대구'].map(r =>
            <option key={r}>{r}</option>)}
        </select>
        <input aria-label="매장명 또는 지역 검색"
          placeholder="매장명 또는 지역 검색"
          value={draft.query}
          onChange={e => update('query', e.target.value)} />
        <button type="submit">검색</button>
      </form>
      <p className="brand-store__count" aria-live="polite">전체 매장 {results.length}개</p>
      <div className="brand-store__layout">
        <ul className="brand-store__list">{results.map(s =>
          <li key={s.id}>
            <button
              type="button"
              aria-pressed={current?.id === s.id}
              onClick={() => setSelected(s.id)}>
              <span>{s.type}</span>
              <div>
                <strong>{s.name}</strong>
                <p>{s.address}</p>
                <p>{s.phone}</p>
              </div>
            </button>
          </li>)}
          {!results.length &&
            <li className="brand-store__empty">검색 결과가 없습니다.</li>}
        </ul>
        {current && <aside className="brand-store__map-panel">
          <div className="brand-store__info">
            <h2>{current.name}</h2>
            <p>{current.address}</p>
            <a href={`tel:${current.phone}`}>{current.phone}</a>
          </div>
          <div className="brand-store__map"
            aria-label="지도 연동 예정 영역">
            <svg viewBox="0 0 400 430" preserveAspectRatio="none" aria-hidden="true">
              <path d="M90 -20L180 450 M350 -20L235 450 M-20 60L420 150 M-20 290L420 225" stroke="white" strokeWidth="17" fill="none" />
            </svg>
            <div>
              <svg viewBox="0 0 48 64" width="64" aria-hidden="true">
                <path fill="currentColor" d="M24 0C11 0 0 11 0 24c0 16 24 40 24 40s24-24 24-40C48 11 37 0 24 0Z" /><circle cx="24" cy="24" r="8" fill="white" />
              </svg>
              <strong>지도 연동 영역</strong>
              <p>실제 지도는 API 연동 후 표시됩니다.</p>
            </div>
          </div>
          <a className="brand-store__map-link"
            target="_blank"
            rel="noreferrer"
            href={`https://map.naver.com/p/search/${encodeURIComponent(current.name + ' ' + current.address)}`}>지도에서 열기 ↗</a>
        </aside>}
      </div>
    </section>
  </main>
}
