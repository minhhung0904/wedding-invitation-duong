import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react"
import { createPortal } from "react-dom"
import { INV } from "../../invitation"
import "./index.scss"

type Props = { images: string[]; index: number; onIndex?: (i: number) => void; onClose: () => void }
type Dir = "next" | "prev"
/** Một lần chuyển ảnh: bấm nút / phím / ảnh nhỏ ("auto") hoặc kéo theo tay ("drag") */
type Turn = { dir: Dir; to: number; mode: "auto" | "drag" }

// Một kiểu chuyển động dùng chung cho MỌI cách chuyển ảnh => tốc độ hai chiều luôn như nhau
const DURATION = 480 // ms
const EASING = "cubic-bezier(0.22, 0.8, 0.3, 1)"

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Một tấm ảnh in: ảnh dán có viền trắng + góc giữ ảnh + số trang */
const Page = ({ src, no, total }: { src: string; no: number; total: number }) => (
  <div className="av-page">
    <div className="av-photo">
      <img src={src} alt={`Ảnh ${no}`} draggable={false} decoding="async" />
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
    </div>
    <div className="av-pageno">
      — {no} / {total} —
    </div>
  </div>
)

/**
 * Xem ảnh dạng chồng ảnh. Chuyển ảnh = tấm mới trượt vào đè lên tấm hiện tại
 * (ảnh sau: từ phải sang; ảnh trước: từ trái sang — đối xứng nhau), tấm cũ lùi nhẹ & tối đi.
 * Vuốt / kéo chuột: tấm mới đi theo tay; thả ra thì trượt nốt hoặc bật về.
 */
export const Lightbox = ({ images, index, onIndex, onClose }: Props) => {
  const n = images.length
  const [page, setPage] = useState(index)
  const [turn, setTurn] = useState<Turn | null>(null)
  const [opening, setOpening] = useState(true)

  const stackRef = useRef<HTMLDivElement>(null)
  const thumbsRef = useRef<HTMLDivElement>(null)
  const underRef = useRef<HTMLDivElement>(null)
  const underShadeRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; t: number; dx: number; active: boolean } | null>(null)
  const settle = useRef<{ commit: boolean } | null>(null)
  const turnRef = useRef<Turn | null>(null)
  turnRef.current = turn

  /* ---------- Tải & giải nén trước tất cả ảnh => chuyển ảnh không bị khựng ---------- */
  useEffect(() => {
    images.forEach((src) => {
      const img = new Image()
      img.src = src
      img.decode?.().catch(() => {})
    })
  }, [images])

  /* ---------- Vẽ vị trí các lớp theo tiến độ p (0 → 1), cập nhật trực tiếp DOM ---------- */
  const paint = (p: number, animate: boolean) => {
    const t = turnRef.current
    if (!t) return
    const sign = t.dir === "next" ? 1 : -1
    const tr = animate ? `transform ${DURATION}ms ${EASING}` : "none"
    const top = topRef.current
    const under = underRef.current
    const shade = underShadeRef.current
    if (top) {
      top.style.transition = tr
      top.style.transform = `translateX(${sign * (1 - p) * 112}%) rotate(${sign * (1 - p) * 6}deg)`
    }
    if (under) {
      under.style.transition = tr
      under.style.transform = `translateX(${-sign * 3 * p}%) scale(${1 - 0.05 * p})`
    }
    if (shade) {
      shade.style.transition = animate ? `opacity ${DURATION}ms ${EASING}` : "none"
      shade.style.opacity = String(0.28 * p)
    }
  }

  const resetUnder = () => {
    const under = underRef.current
    const shade = underShadeRef.current
    if (under) {
      under.style.transition = "none"
      under.style.transform = ""
    }
    if (shade) {
      shade.style.transition = "none"
      shade.style.opacity = "0"
    }
  }

  // Khi bắt đầu một lần chuyển: đặt tấm mới ở vị trí xuất phát, rồi (nếu bấm nút) chạy tới đích
  useLayoutEffect(() => {
    if (!turn) return
    if (turn.mode === "auto") {
      paint(0, false)
      topRef.current?.getBoundingClientRect() // ép trình duyệt nhận vị trí xuất phát
      requestAnimationFrame(() => paint(1, true))
      settle.current = { commit: true }
    } else {
      paint(clamp(Math.abs(drag.current?.dx ?? 0) / width(), 0, 0.98), false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn])

  const finish = () => {
    const t = turnRef.current
    const s = settle.current
    if (!t || !s) return
    settle.current = null
    if (s.commit) {
      setPage(t.to)
      onIndex?.(t.to)
    }
    setTurn(null)
  }

  // sau khi kết thúc: tấm nằm dưới về trạng thái bình thường
  useLayoutEffect(() => {
    if (!turn) resetUnder()
  }, [turn, page])

  // dự phòng nếu transitionend không bắn
  useEffect(() => {
    if (!turn) return
    const id = setInterval(() => settle.current && finish(), DURATION + 200)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn])

  const goTo = (to: number, dir?: Dir) => {
    to = (to + n) % n
    if (turnRef.current || to === page) return
    const d = dir ?? (to > page ? "next" : "prev")
    if (reducedMotion()) {
      setPage(to)
      onIndex?.(to)
      return
    }
    setTurn({ dir: d, to, mode: "auto" })
  }
  const next = () => goTo(page + 1, "next")
  const prev = () => goTo(page - 1, "prev")

  useEffect(() => {
    document.body.classList.add("no-scroll")
    return () => document.body.classList.remove("no-scroll")
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") next()
      if (e.key === "ArrowLeft") prev()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  // giữ ảnh nhỏ đang chọn luôn nằm trong vùng nhìn thấy
  useEffect(() => {
    const el = thumbsRef.current?.children[page] as HTMLElement | undefined
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
  }, [page])

  /* ---------- Kéo theo tay ---------- */
  const width = () => stackRef.current?.clientWidth || 300

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (turnRef.current || n < 2) return
    drag.current = { x: e.clientX, t: performance.now(), dx: 0, active: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    d.dx = e.clientX - d.x
    if (!d.active && Math.abs(d.dx) < 6) return
    d.active = true
    const dir: Dir = d.dx < 0 ? "next" : "prev"
    const t = turnRef.current
    if (!t || t.dir !== dir) {
      // bắt đầu kéo, hoặc đổi chiều kéo => gắn tấm ảnh tương ứng
      setTurn({ dir, to: (page + (dir === "next" ? 1 : -1) + n) % n, mode: "drag" })
      return
    }
    paint(clamp(Math.abs(d.dx) / width(), 0, 0.98), false) // chỉ cập nhật vị trí, không vẽ lại
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d || !d.active || !turnRef.current) return
    const v = d.dx / Math.max(1, performance.now() - d.t) // px/ms
    const commit = Math.abs(d.dx) > width() * 0.2 || Math.abs(v) > 0.45
    settle.current = { commit }
    paint(commit ? 1 : 0, true)
  }

  // Render thẳng vào <body>: khung thiệp có transform: scale(...) nên position: fixed
  // bên trong nó sẽ bám theo khung thiệp thay vì màn hình.
  return createPortal(
    <div className="album-viewer" onClick={onClose}>
      <header className="av-head" onClick={(e) => e.stopPropagation()}>
        <h2>Album</h2>
        <p>
          {INV.firstName} &amp; {INV.secondName}
        </p>
        <button className="av-close" onClick={onClose} aria-label="Đóng album">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <div className="av-stage" onClick={(e) => e.stopPropagation()}>
        <button className="av-nav prev" onClick={prev} aria-label="Ảnh trước">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>

        <div
          className={`av-stack ${drag.current?.active ? "dragging" : ""}`}
          ref={stackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* hai tấm thẻ giấy lệch góc phía sau tạo cảm giác chồng ảnh */}
          <div className="av-card-behind b1" />
          <div className="av-card-behind b2" />

          <div className={`av-sheet ${opening ? "opening" : ""}`} onAnimationEnd={(e) => e.target === e.currentTarget && setOpening(false)}>
            {/* key theo số ảnh: tấm vừa trượt vào được GIỮ LẠI làm tấm nằm dưới (không tạo lại => không khựng) */}
            <div className="av-layer under" key={`p${page}`} ref={underRef}>
              <Page src={images[page]} no={page + 1} total={n} />
              <div className="av-shade" ref={underShadeRef} />
            </div>

            {turn && (
              <div
                className="av-layer top"
                key={`p${turn.to}`}
                ref={topRef}
                onTransitionEnd={(e) => {
                  if (e.target === e.currentTarget && e.propertyName === "transform") finish()
                }}
              >
                <Page src={images[turn.to]} no={turn.to + 1} total={n} />
                <div className="av-shade" />
              </div>
            )}
          </div>
        </div>

        <button className="av-nav next" onClick={next} aria-label="Ảnh sau">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="av-thumbs" ref={thumbsRef} onClick={(e) => e.stopPropagation()}>
        {images.map((src, i) => (
          <button key={src} className={i === page ? "active" : ""} onClick={() => goTo(i)} aria-label={`Xem ảnh ${i + 1}`}>
            <img src={src} alt="" draggable={false} decoding="async" />
          </button>
        ))}
      </div>
    </div>,
    document.body,
  )
}
