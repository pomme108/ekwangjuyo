import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAccount } from './AccountContext'
import { starterRequests } from '../../service/sampleData'

export function MemberLayout() {
  const { user } = useAccount()
  return <MemberSession key={user.uid} />
}

function MemberSession() {
  const { addresses, setAddresses } = useAccount()
  const [profile, setProfile] = useState({ phone: '', smsOptIn: false, emailOptIn: false })
  const [requests, setRequests] = useState(starterRequests)
  const navigate = useNavigate()

  function onRequest(order, type, reason) {
    setRequests((list) => {
      const id = `${order.id}-${type}`
      return list.some((entry) => entry.order.id === order.id && entry.type === type)
        ? list
        : [{ id, order, type, reason, status: `${type} 요청 접수 중` }, ...list]
    })
    navigate('/mypage/requests')
  }

  return <Outlet context={{ addresses, setAddresses, profile, setProfile, requests, onRequest }} />
}
