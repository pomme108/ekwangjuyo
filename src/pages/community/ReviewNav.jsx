const reviewTabs = [
  { id: 'product', name: '상품별' },
  { id: 'photo', name: '사진별' },
  { id: 'board', name: '리스트별' },
]

export const ReviewNav = ({
  activeTab,
  setActiveTab,
}) => {
  return (
    <nav className="review-nav">
      {reviewTabs.map((tab) => (
        <button
          type="button"
          key={tab.id}
          className={activeTab === tab.id ? 'active' : ''}
          onClick={() => setActiveTab(tab.id)}
        >
          {tab.name}
        </button>
      ))}
    </nav>
  )
}