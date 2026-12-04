import { useState } from 'react'

import { PlayToggle } from '../home/PlayToggle'
import '../home/scss/story-timeline.scss'

export const ReviewVideoPlayer = ({ videoRef, src }) => {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [duration, setDuration] = useState(0)
  const [time, setTime] = useState(0)

  function togglePlayback() {
    const video = videoRef.current
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }

  function changeDuration(event) {
    const length = event.currentTarget.duration
    setDuration(Number.isFinite(length) ? length : 0)
  }

  function seek(event) {
    const nextTime = Number(event.currentTarget.value)
    videoRef.current.currentTime = nextTime
    setTime(nextTime)
  }

  const progress = duration > 0 ? Math.min(100, time / duration * 100) : 0

  return (
    <>
      <video
        ref={videoRef}
        className="review-photo-main"
        src={src}
        muted={muted}
        autoPlay
        loop
        playsInline
        preload="metadata"
        aria-label="구매 후기 동영상"
        onDurationChange={changeDuration}
        onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onVolumeChange={event => setMuted(event.currentTarget.muted)}
      />
      <div className="review-video-controls" role="group" aria-label="동영상 재생 제어">
        <div className="story-timeline__track" aria-hidden="true">
          <span className="story-timeline__bar" style={{ width: progress + '%' }} />
        </div>
        <input
          className="review-video-progress"
          type="range"
          min="0"
          max={duration}
          step="any"
          value={Math.min(time, duration)}
          style={{ '--review-video-progress': progress + '%' }}
          aria-label="동영상 재생 위치"
          disabled={duration === 0}
          onChange={seek}
        />
        <PlayToggle isPlaying={playing} onToggle={togglePlayback} />
        <button type="button" className="review-video-audio" data-muted={muted || undefined} aria-label={muted ? '음소거 해제' : '음소거'} onClick={() => setMuted(value => !value)}>
          <img src="/images/main/sound.svg" alt="" />
        </button>
      </div>
    </>
  )
}
