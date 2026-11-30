import { useEffect, useRef, useState } from "react"
import { AUTO_SCROLL } from "../../const"
import "./index.scss"

const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2

/** Khối "play" bo tròn (theo kiểu icon của thiệp gốc) */
const BLOB = "M38 36.5C38 31.5 42 29 47.5 30c8.5 1.3 16 5 20 10 3 3.8 1.6 8.6-2.4 12.4-5.6 5.3-12.6 9.4-19.6 10.6-5 .9-8.4-2-8.4-7.2z"

/** Icon tự động cuộn — vẽ lại theo icon gốc, đổi sang màu của thiệp */
const AutoScrollIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <radialGradient id="as-bg" cx="38%" cy="32%" r="75%">
        <stop offset="0%" stopColor="#8e1b24" />
        <stop offset="60%" stopColor="#6a0c13" />
        <stop offset="100%" stopColor="#430404" />
      </radialGradient>
      <filter id="as-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3.5" />
      </filter>
      <clipPath id="as-clip">
        <circle cx="50" cy="50" r="40" />
      </clipPath>
    </defs>

    {/* quầng mờ viền ngoài */}
    <circle cx="50" cy="50" r="42" fill="#430404" opacity="0.35" filter="url(#as-glow)" />
    {/* nền tròn */}
    <circle cx="50" cy="50" r="40" fill="url(#as-bg)" />
    <circle cx="50" cy="50" r="39.2" fill="none" stroke="#d9b98a" strokeWidth="1.2" opacity="0.8" />

    {/* bóng đổ dài chéo xuống */}
    <g clipPath="url(#as-clip)">
      <path d="M45 30 L68 40 L100 72 L100 100 L72 100 L45 63 Z" fill="#000" opacity="0.14" />
    </g>

    {/* đường viền mảnh lệch phía sau */}
    <path d={BLOB} transform="translate(-4.5 2.5)" fill="none" stroke="#fff9f4" strokeWidth="1.6" opacity="0.85" />
    {/* khối play */}
    <path d={BLOB} fill="#fff9f4" />
    {/* chấm nhỏ */}
    <circle cx="63" cy="29" r="2.8" fill="#d9b98a" />
  </svg>
)

/**
 * Nút tự động cuộn (góc trên bên trái) — như thiệp gốc.
 * Bấm để bắt đầu cuộn; trong lúc đang cuộn nút được ẩn đi.
 * Khách tự cuộn hoặc chạm màn hình thì dừng cuộn và nút hiện lại.
 */
export const AutoScrollButton = () => {
  const [running, setRunning] = useState(false)
  const pos = useRef(0)

  // Tự bật sau khi mở trang (nếu cấu hình cho phép)
  useEffect(() => {
    if (!AUTO_SCROLL.enabled) return
    const t = setTimeout(() => setRunning(true), 1500)
    return () => clearTimeout(t)
  }, [])

  // Vòng lặp cuộn
  useEffect(() => {
    if (!running) return
    let raf = 0
    let last = 0
    pos.current = window.scrollY
    const step = (t: number) => {
      if (last) {
        pos.current += (t - last) * AUTO_SCROLL.speed
        window.scrollTo(0, pos.current)
        if (atBottom()) return setRunning(false)
      }
      last = t
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)

    // Khách tự thao tác => dừng (trừ khi bấm chính nút này)
    const stop = (e: Event) => {
      const target = e.target as Element | null
      if (target?.closest?.(".autoscroll-btn")) return
      setRunning(false)
    }
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const
    events.forEach((ev) => window.addEventListener(ev, stop, { passive: true }))
    return () => {
      cancelAnimationFrame(raf)
      events.forEach((ev) => window.removeEventListener(ev, stop))
    }
  }, [running])

  const toggle = () => {
    if (!running && atBottom()) window.scrollTo(0, 0) // hết trang => cuộn lại từ đầu
    setRunning((r) => !r)
  }

  return (
    <button
      className={`autoscroll-btn ${running ? "running" : ""}`}
      onClick={toggle}
      aria-label={running ? "Dừng tự động cuộn" : "Tự động cuộn"}
      title={running ? "Dừng tự động cuộn" : "Tự động cuộn"}
    >
      <AutoScrollIcon />
    </button>
  )
}
