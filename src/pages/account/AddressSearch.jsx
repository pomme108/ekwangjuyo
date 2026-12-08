import { useRef, useState } from 'react'

let postcodeScript
function loadPostcode() {
  if (window.kakao?.Postcode) return Promise.resolve(window.kakao.Postcode)
  if (!postcodeScript) {
    postcodeScript = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'
      script.onload = () => window.kakao?.Postcode ? resolve(window.kakao.Postcode) : reject(new Error('Postcode API unavailable'))
      script.onerror = reject
      document.head.append(script)
    }).catch(error => {
      postcodeScript = null
      throw error
    })
  }
  return postcodeScript
}

export function AddressSearch({ disabled, onSelect, className }) {
  const addressDialog = useRef(null)
  const searchContainer = useRef(null)
  const [searchStatus, setSearchStatus] = useState('')

  async function searchAddress() {
    const dialog = addressDialog.current
    const container = searchContainer.current
    if (dialog.open) return
    container.replaceChildren()
    setSearchStatus('주소 검색을 불러오는 중입니다.')
    dialog.showModal()

    try {
      const Postcode = await loadPostcode()
      if (!dialog.open || !dialog.isConnected) return
      new Postcode({
        width: '100%',
        height: '100%',
        oncomplete({ zonecode, address }) {
          if (!dialog.open || !dialog.isConnected) return
          dialog.close()
          onSelect({ postcode: zonecode, address })
        },
      }).embed(container)
      setSearchStatus('')
    } catch {
      if (dialog.open) setSearchStatus('주소 검색을 불러오지 못했습니다. 창을 닫고 다시 시도해 주세요.')
    }
  }
  return <>
    <button type="button" className={className} disabled={disabled} aria-haspopup="dialog" onClick={searchAddress}>주소 입력</button>
    <dialog className="account-address-dialog" ref={addressDialog} aria-label="주소 검색"
      onClose={() => searchContainer.current?.replaceChildren()}>
      <div className="account-address-dialog__heading">
        <h2>주소 검색</h2>
        <button type="button" onClick={() => addressDialog.current.close()}>닫기</button>
      </div>
      {searchStatus && <p role="status">{searchStatus}</p>}
      <div className="account-address-dialog__search" ref={searchContainer} />
    </dialog>
  </>
}
