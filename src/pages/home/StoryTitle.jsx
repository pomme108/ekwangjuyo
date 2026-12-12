import { useEffect, useRef } from 'react'
import './scss/story-title.scss'

export const StoryTitle = ({ children }) => (
  <h2 className="story-title">{children}</h2>
)

export const StoryIntro = ({ children, className }) => {
  const headerRef = useRef(null)

  useEffect(() => {
    const header = headerRef.current
    if (!header || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.2) return

      header.dataset.storyIntro = 'visible'
      observer.disconnect()
    }, { threshold: 0.2 })

    header.dataset.storyIntro = 'pending'
    observer.observe(header)

    return () => {
      observer.disconnect()
      delete header.dataset.storyIntro
    }
  }, [])

  return <div ref={headerRef} className={className}>{children}</div>
}