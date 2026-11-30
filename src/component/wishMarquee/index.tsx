import { useLayoutEffect, useRef, useState } from "react"
import { useWishes } from "../../wishStore"
import "./index.scss"

const MAX_ITEMS = 30 // chỉ chạy tối đa 30 lời chúc mới nhất
const SPEED = 30 // px mỗi giây (thiệp gốc: khối cao 180px chạy hết trong 6s)

/**
 * Lời chúc trôi lên liên tục ở góc dưới bên trái thiệp — như thiệp gốc (#blessing-box):
 * danh sách được nhân đôi và dịch lên 50% chiều cao theo vòng lặp => chạy liền mạch không giật.
 */
export const WishMarquee = () => {
  const wishes = useWishes().slice(0, MAX_ITEMS)
  const copyRef = useRef<HTMLDivElement>(null)
  const [duration, setDuration] = useState(6)

  // thời gian một vòng tỉ lệ với chiều cao danh sách => tốc độ trôi luôn đều
  useLayoutEffect(() => {
    const h = copyRef.current?.offsetHeight ?? 180
    setDuration(Math.max(6, h / SPEED))
  }, [wishes.length])

  if (wishes.length === 0) return null

  const copy = (hidden: boolean) => (
    <div className="blessing-copy" ref={hidden ? undefined : copyRef} aria-hidden={hidden || undefined}>
      {wishes.map((w, i) => (
        <div className="blessing-message" key={`${w.time}-${i}`}>
          <span>
            <strong>{w.name}</strong>: {w.message}
          </span>
        </div>
      ))}
    </div>
  )

  return (
    <div className="blessing-box" aria-label="Lời chúc">
      <div className="blessing-offset">
        <div className="blessing-track" style={{ animationDuration: `${duration}s` }}>
          {copy(false)}
          {copy(true)}
        </div>
      </div>
    </div>
  )
}
