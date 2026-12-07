import { collection, doc, onSnapshot, runTransaction } from 'firebase/firestore'
import { auth, db } from '../firebase/firebase'

export const emptyMemberActivity = {
  cart: {}, wishlist: [], recentProducts: [], posts: [], addresses: [],
  orders: [], requests: [], preferences: {},
}

function activityCollection(uid) {
  return collection(db, 'users', uid, 'activity')
}

export function watchMemberActivity(uid, onData, onError) {
  return onSnapshot(activityCollection(uid), snapshot => {
    onData(Object.fromEntries(snapshot.docs.map(entry => [entry.id, entry.data()])))
  }, onError)
}

export function updateMemberActivity(uid, transforms) {
  const documents = Object.entries(transforms).map(([key, transform]) => ({
    key, transform, ref: doc(activityCollection(uid), key),
  }))
  return runTransaction(db, async transaction => {
    if (auth.currentUser?.uid !== uid) throw new Error('로그인 계정이 변경되었습니다.')
    const snapshots = await Promise.all(documents.map(({ ref }) => transaction.get(ref)))
    return Object.fromEntries(documents.map(({ key, transform, ref }, index) => {
      const current = snapshots[index].data()
      const value = transform(current?.value ?? emptyMemberActivity[key])
      const entry = { value: JSON.parse(JSON.stringify(value)), revision: (current?.revision ?? 0) + 1 }
      transaction.set(ref, entry)
      return [key, entry]
    }))
  })
}
