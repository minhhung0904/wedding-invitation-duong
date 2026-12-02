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
    const audio = audioRef.current
    if (!audio) return
    // Giống thiệp gốc: thử phát ngay; nếu bị chặn thì thử lại ở mọi thao tác của khách
    // (pha capture), chỉ ngừng khi đã phát được.
    const events = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const
    let done = false
    const stop = () => {
      done = true
      events.forEach((ev) => document.removeEventListener(ev, onGesture, true))
    }
    const attempt = () => {
      if (done) return
      if (userPaused.current || !audio.paused) return stop()
      audio.play().then(() => {
        setPlaying(true)
        stop()
      }, () => {})
    }
    function onGesture(e: Event) {
      if ((e.target as Element | null)?.closest?.(".music-btn")) return // nút nhạc tự xử lý
      attempt()
    }
    events.forEach((ev) => document.addEventListener(ev, onGesture, { capture: true, passive: true }))
    attempt()

    // Ẩn tab thì tạm dừng, quay lại thì phát tiếp
    let resume = false
    const onVisibility = () => {
      if (document.hidden) {
        resume = !audio.paused
        if (resume) audio.pause()
      } else if (resume && !userPaused.current) {
        resume = false
        audio.play().catch(() => {})
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    const sync = () => setPlaying(!audio.paused)
    audio.addEventListener("play", sync)
    audio.addEventListener("pause", sync)
    return () => {
      stop()
      document.removeEventListener("visibilitychange", onVisibility)
      audio.removeEventListener("play", sync)
      audio.removeEventListener("pause", sync)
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
