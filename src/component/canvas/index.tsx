import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { GIFT_BLOCK_H } from "../../const"
import "./index.scss"

/** Kích thước thiết kế gốc của thiệp (px) — giống thiệp CineLove. */
export const CANVAS_W = 500
export const CANVAS_H = 6577 + GIFT_BLOCK_H

/** Font gốc của thiệp (file trong public/fonts, khai báo ở public/fonts/fonts.css). */
export const FONT = {
  alisheia: '"Alisheia", serif',
  lora: '"Lora Regular", Georgia, serif',
  arcittya: '"Arcittya Begatri", cursive',
  beyond: '"Beyond Perfection", cursive',
  hoatay: '"HoaTay1", cursive',
  alexandria: '"Alexandria Signature 400", cursive',
  hastegi: '"Hastegi", cursive',
  activists: '"Activists Regular", serif',
  garamond: '"Ebgaramond Regular", Georgia, serif',
  luxurious: '"Luxurious Script", cursive',
}

export const INK = "#430404"

/** Khung thiệp 500px, tự co giãn theo chiều rộng màn hình. */
export const Canvas = ({ children }: { children: ReactNode }) => {
  const outer = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)

  useLayoutEffect(() => {
    const el = outer.current
    if (!el) return
    const update = () => setK(el.clientWidth / CANVAS_W)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="canvas-outer" ref={outer} style={{ height: CANVAS_H * k }}>
      <div className="canvas" style={{ width: CANVAS_W, height: CANVAS_H, transform: `scale(${k})` }}>
        {children}
      </div>
    </div>
  )
}

export type Anim = "fade-in" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "zoom-in" | "none"

const HIDDEN: Record<Anim, string> = {
  "fade-in": "none",
  "slide-up": "translateY(50px)",
  "slide-down": "translateY(-50px)",
  "slide-left": "translateX(50px)",
  "slide-right": "translateX(-50px)",
  "zoom-in": "scale(0.1)",
  none: "none",
}

type BoxProps = {
  top: number
  left?: number
  w: number
  h?: number
  z?: number
  rotate?: number
  anim?: Anim
  dur?: number
  delay?: number
  ease?: string
  className?: string
  style?: CSSProperties
  onClick?: () => void
  href?: string
  children?: ReactNode
}

/** Một phần tử đặt tuyệt đối trên thiệp, có hiệu ứng xuất hiện khi cuộn tới. */
export const Box = ({
  top,
  left = 0,
  w,
  h,
  z,
  rotate = 0,
  anim = "fade-in",
  dur = 1.5,
  delay = 0.5,
  ease = "ease",
  className = "",
  style,
  onClick,
  href,
  children,
}: BoxProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(anim === "none")

  useEffect(() => {
    if (shown) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.05 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shown])

  const inner: CSSProperties = {
    width: "100%",
    height: "100%",
    transition: `all ${dur}s ${ease} ${delay}s`,
    transform: shown ? "none" : HIDDEN[anim],
    opacity: shown ? 1 : 0,
  }

  const content = (
    <div className={`box-inner ${className}`} style={{ ...inner, ...style }}>
      {children}
    </div>
  )

  return (
    <div
      ref={ref}
      className={`box ${onClick || href ? "clickable" : ""}`}
      style={{
        top,
        left,
        width: w,
        height: h ?? "auto",
        zIndex: z,
        transform: `rotate(${rotate}deg)`,
      }}
      onClick={onClick}
    >
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className="box-link">
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  )
}

type TextProps = Omit<BoxProps, "children"> & {
  font: string
  size: number
  color?: string
  align?: "left" | "center" | "right" | "justify"
  lh?: number | "normal"
  weight?: number | "bold"
  italic?: boolean
  upper?: boolean
  shadow?: boolean
  frame?: CSSProperties
  frameClass?: string
  lines: string[] | string
}

/** Khối chữ. `lines` là mảng => mỗi phần tử một dòng (như <br/> trong thiệp gốc). */
export const Text = ({
  font,
  size,
  color = INK,
  align = "center",
  lh = 1,
  weight,
  italic,
  upper,
  shadow,
  frame,
  frameClass = "",
  lines,
  ...box
}: TextProps) => (
  <Box {...box}>
    <div className={`text-frame ${frameClass}`} style={frame}>
      <div
        className="text"
        style={{
          fontFamily: font,
          fontSize: size,
          color,
          textAlign: align,
          lineHeight: lh,
          fontWeight: weight,
          fontStyle: italic ? "italic" : undefined,
          textTransform: upper ? "uppercase" : undefined,
          textShadow: shadow ? "0px 2px 4px rgba(0,0,0,0.25)" : undefined,
        }}
      >
        {(Array.isArray(lines) ? lines : [lines]).map((l, i, arr) => (
          <span key={i}>
            {l}
            {i < arr.length - 1 && <br />}
          </span>
        ))}
      </div>
    </div>
  </Box>
)

type PhotoProps = Omit<BoxProps, "children" | "h"> & {
  h: number
  src: string
  /** Vùng cắt [x, y, w, h] trên ảnh gốc kích thước [W, H] — giống tham số crop của thiệp gốc */
  crop?: { x: number; y: number; w: number; h: number; W: number; H: number }
  border?: number
  shadow?: boolean
}

export const Photo = ({ src, crop, border = 0, shadow, ...box }: PhotoProps) => {
  const iw = box.w - border * 2
  const ih = box.h - border * 2
  const bg: CSSProperties = crop
    ? {
        backgroundSize: `${(crop.W / crop.w) * iw}px ${(crop.H / crop.h) * ih}px`,
        backgroundPosition: `${(-crop.x / crop.w) * iw}px ${(-crop.y / crop.h) * ih}px`,
      }
    : { backgroundSize: "cover", backgroundPosition: "50% 50%" }
  return (
    <Box {...box}>
      <div
        className="photo-frame"
        style={{
          border: border ? `${border}px solid #fff` : undefined,
          boxShadow: shadow ? "0px 2px 8px 0px rgba(0,0,0,0.25)" : undefined,
        }}
      >
        <div className="photo" style={{ backgroundImage: `url(${src})`, ...bg }} />
      </div>
    </Box>
  )
}
