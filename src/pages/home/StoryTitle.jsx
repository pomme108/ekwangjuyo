import { useEffect, useRef, useState } from 'react'
import './scss/story-title.scss'

export const StoryTitle = ({ children }) => (
  <h2 className="story-title">{children}</h2>
)

export const StoryIntro = ({ children, className }) => {
  const headerRef = useRef(null)
  const [isHeaderVisible, setIsHeaderVisible] = useState(false)

  useEffect(() => {
    const header = headerRef.current
    if (!header || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.2) return
      setIsHeaderVisible(true)
      observer.disconnect()
    }, { threshold: 0.2 })

    header.setAttribute('data-story-intro', '')
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={headerRef} className={className} data-story-intro-visible={isHeaderVisible || undefined}>
      {children}
    </div>
  )
}
