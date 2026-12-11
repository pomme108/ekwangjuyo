import { useState } from 'react'
import { useAccount } from '../account/AccountContext'

import { StoryTimeline } from './StoryTimeline'
import { SoundToggle } from './SoundToggle'
import { PlayToggle } from './PlayToggle'

import './scss/main-hero.scss'

const captions = [
  { start: 0, end: 2, text: '전통의 아름다움에' },
  { start: 2.5, end: 4, text: '현대적인 쓰임을 더해' },
  { start: 4, end: 6, text: '일상의 식탁에 품격을 전합니다.' },
]

export const MainHero = () => {
  const { language } = useAccount()

  const [videoEl, setVideoEl] = useState(null)
  const [time, setTime] = useState(0)
  const [isMuted, setIsMuted] = useState(true)
  const caption = captions.find(({ start, end }) => time >= start && time < end)

  // 재생 상태 관리
  const [isPlaying, setIsPlaying] = useState(false)

  // 타임라인 라벨 클릭 → 해당 시간으로 이동
  const handleSeek = (start) => {
    if (!videoEl) return

    videoEl.currentTime = start
    setTime(start)
  }

  // 영상 재생 및 일시정지
  const handlePlayToggle = async () => {
    if (!videoEl) return

    if (videoEl.paused) {
      try {
        await videoEl.play()
      } catch (error) {
        console.error('영상 재생 실패:', error)
      }
    } else {
      videoEl.pause()
    }
  }

  return (
    <section className="main-hero">

      <video
        ref={setVideoEl}
        className="main-hero__video"
        src="/videos/main-hero.mp4"
        poster="/images/main/hero-poster.png"
        autoPlay
        muted={isMuted}
        loop
        playsInline
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      />

      {/* 언어에 따른 메인 로고 및 문구 변경 */}
      {language === 'en' ? (
        <h1 className="main-hero__english">
          Korean ceramics for everyday rituals
        </h1>
      ) : (
        <>
          <h1 className="main-hero__sr-title">광주요</h1>
          {caption && <p className="main-hero__caption">{caption.text}</p>}
        </>
      )}

      {/* 영상 위 컨트롤 */}
      <div className="main-hero__controls">

        <StoryTimeline
          time={time}
          onSeek={handleSeek}
        />

        {/* 재생 및 일시정지 버튼 */}
        <PlayToggle
          isPlaying={isPlaying}
          onToggle={handlePlayToggle}
        />

        {/* 음소거 및 소리 재생 버튼 */}
        <SoundToggle
          isMuted={isMuted}
          onToggle={() => setIsMuted((prev) => !prev)}
        />

      </div>

    </section>
  )
}