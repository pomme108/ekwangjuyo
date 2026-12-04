import { useState, useEffect } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from 'react-leaflet'

import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import { BrandHeading } from './BrandCommon'
import './scss/brand.scss'

const stores = [
  ['백화점', '경기', '현대 판교점',
    '경기도 성남시 분당구 판교역로 146번길 20, 현대백화점 판교점 8층',
    '031-5170-2812', 37.39265, 127.11203],

  ['백화점', '서울', '롯데 본점',
    '서울특별시 중구 을지로 30 롯데백화점 본점 8층',
    '02-772-3822', 37.564809, 126.981090],

  ['백화점', '서울', '롯데 잠실점',
    '서울특별시 송파구 올림픽로 240 9층',
    '02-2143-7768', 37.51128, 127.09793],

  ['백화점', '부산', '신세계 센텀시티점',
    '부산광역시 해운대구 센텀남대로 35 7층',
    '051-745-2319', 35.16892, 129.12963],

  ['백화점', '대구', '신세계 대구점',
    '대구광역시 동구 동부로 149 7층',
    '053-661-6762', 35.87736, 128.62807],

  ['백화점', '서울', '신세계 타임스퀘어점',
    '서울특별시 영등포구 영중로 9 리빙관 2층',
    '02-2639-4070', 37.5171711, 126.905633],

  ['백화점', '서울', '신세계 강남점',
    '서울특별시 서초구 신반포로 176 9층',
    '02-3479-1737', 37.5055521, 127.0035662],

  ['직영점', '서울', '광주요 한남점',
    '서울특별시 용산구 한남대로20길 28',
    '02-3446-4800', 37.5349419, 127.0083809],

  ['직영점', '서울', '광주요 안녕인사동점',
    '서울 종로구 인사동길 49 안녕인사동 1층 104호',
    '070-4112-4994', 37.5744294, 126.9835457],

  ['직영점', '경기', '광주요 이천센터점',
    '경기도 이천시 신둔면 경충대로 3234',
    '031-632-4864', 37.314842, 127.3979703],

].map(([type, region, name, address, phone, lat, lng], i) => ({
  id: i + 1,
  type,
  region,
  name,
  address,
  phone,
  lat,
  lng
}))

const storeIcon = L.divIcon({
  className: 'store-marker',
  html: '<div class="store-marker__pin"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
})

const MapMove = ({ position }) => {
  const map = useMap()
  const [lat, lng] = position

  useEffect(() => {
    map.flyTo([lat, lng], 16, {
      animate: true,
      duration: 0.8,
    })
  }, [map, lat, lng])

  return null
}

const StoreMap = ({ store }) => {
  if (
    !Number.isFinite(store?.lat) ||
    !Number.isFinite(store?.lng)
  ) {
    return <p>매장 위치를 확인할 수 없습니다.</p>
  }

  const position = [store.lat, store.lng]

  return (
    <MapContainer
      center={position}
      zoom={16}
      scrollWheelZoom={false}
      style={{
        width: '100%',
        height: '100%',
      }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapMove position={position} />

      <Marker
        position={position}
        icon={storeIcon}
      >
        <Popup>
          <strong>{store.name}</strong>
          <br />
          {store.address}
          <br />
          {store.phone}
        </Popup>
      </Marker>
    </MapContainer>
  )
}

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
        {current && (
          <aside className="brand-store__map-panel">

            <div className="brand-store__info">
              <h2>{current.name}</h2>
              <p>{current.address}</p>
              <a href={`tel:${current.phone}`}>
                {current.phone}
              </a>
            </div>

            <div className="brand-store__map">
              <StoreMap store={current} />
            </div>

            <div className="brand-store__map-actions">
              <a
                className="brand-store__map-link naver"
                href={`https://map.naver.com/p/search/${encodeURIComponent(
                  current.address
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                네이버 지도
                <span aria-hidden="true">↗</span>
              </a>

              <a
                className="brand-store__map-link kakao"
                href={`https://map.kakao.com/link/to/${encodeURIComponent(
                  current.name
                )},${current.lat},${current.lng}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                카카오맵 길찾기
                <span aria-hidden="true">↗</span>
              </a>
            </div>

          </aside>
        )}
      </div>
    </section>
  </main>
}
