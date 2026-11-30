import { useEffect, useRef, useState } from "react"
import { MUSIC_URL } from "../../const"
import "./index.scss"

/**
 * Nút nhạc góc trên bên phải, dạng đĩa than xoay khi đang phát.
 * Trình duyệt chặn tự phát nhạc, nên nhạc bắt đầu ở lần chạm / bấm đầu tiên của khách.
 */
export const MusicButton = () => {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [available, setAvailable] = useState(true)
  const userPaused = useRef(false)

  const play = () =>
    audioRef.current
      ?.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))

  useEffect(() => {
    play()
    const first = () => {
      if (!userPaused.current && audioRef.current?.paused) play()
      window.removeEventListener("pointerdown", first)
      window.removeEventListener("keydown", first)
    }
    window.addEventListener("pointerdown", first)
    window.addEventListener("keydown", first)
    return () => {
      window.removeEventListener("pointerdown", first)
      window.removeEventListener("keydown", first)
    }
  }, [])

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      userPaused.current = false
      play()
    } else {
      userPaused.current = true
      audio.pause()
      setPlaying(false)
    }
  }

  return (
    <>
      <audio ref={audioRef} src={MUSIC_URL} loop preload="auto" onError={() => setAvailable(false)} />
      {available && (
        <button
          className={`music-btn ${playing ? "playing" : "paused"}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={toggle}
          aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}
          title={playing ? "Tắt nhạc" : "Bật nhạc"}
        >
          <span className="music-ripple" />
          <span className="music-ripple delay" />
          <span className="music-disc">
            <span className="music-label">
              {playing ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9.5 17.5a2.5 2.5 0 1 1-1.5-2.3V6.8l9-1.8v9.6a2.5 2.5 0 1 1-1.5-2.3V8.2l-6 1.2v8.1z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true" className="muted">
                  {/* loa tắt tiếng */}
                  <path d="M3.8 9.4h3.1l4.2-3.5a.6.6 0 0 1 1 .5v11.2a.6.6 0 0 1-1 .5l-4.2-3.5H3.8a.8.8 0 0 1-.8-.8V10.2a.8.8 0 0 1 .8-.8z" />
                  <path d="M15.5 9.5l5 5m0-5l-5 5" fill="none" stroke="#430404" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
            </span>
          </span>
        </button>
      )}
    </>
  )
}
