import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"

/**
 * Cửa sổ hỏi lại trong trang quản trị (thay cho window.confirm / window.prompt của trình duyệt).
 *   if (!(await askConfirm({ title: "Xoá khách?", message: ..., confirmText: "Xoá", danger: true }))) return
 *   const note = await askText({ title: "Ghi chú", value: g.note })   // null = huỷ
 * Cần đặt <DialogHost /> một lần trong khung trang quản trị.
 */

type ConfirmOpts = { title: string; message?: ReactNode; confirmText?: string; cancelText?: string; danger?: boolean }
type TextOpts = { title: string; message?: ReactNode; value?: string; placeholder?: string; maxLength?: number; confirmText?: string }

type Request =
  | ({ kind: "confirm"; resolve: (v: boolean) => void } & ConfirmOpts)
  | ({ kind: "text"; resolve: (v: string | null) => void } & TextOpts)

let show: ((r: Request) => void) | null = null

export const askConfirm = (opts: ConfirmOpts) =>
  new Promise<boolean>((resolve) => (show ? show({ kind: "confirm", resolve, ...opts }) : resolve(window.confirm(opts.title))))

export const askText = (opts: TextOpts) =>
  new Promise<string | null>((resolve) => (show ? show({ kind: "text", resolve, ...opts }) : resolve(window.prompt(opts.title, opts.value ?? ""))))

export const DialogHost = () => {
  const [req, setReq] = useState<Request | null>(null)
  const [text, setText] = useState("")
  const okRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    show = (r) => {
      setText(r.kind === "text" ? (r.value ?? "") : "")
      setReq(r)
    }
    return () => {
      show = null
    }
  }, [])

  const close = (ok: boolean) => {
    if (!req) return
    if (req.kind === "confirm") req.resolve(ok)
    else req.resolve(ok ? text : null)
    setReq(null)
  }

  // vừa mở: đưa con trỏ vào ô nhập (chọn sẵn chữ cũ) / vào nút đồng ý — chỉ chạy 1 lần mỗi lần mở
  useEffect(() => {
    if (!req) return
    const t = window.setTimeout(() => {
      if (req.kind === "text") {
        inputRef.current?.focus()
        inputRef.current?.select()
      } else okRef.current?.focus()
    }, 30)
    return () => window.clearTimeout(t)
  }, [req])

  // Esc = huỷ
  useEffect(() => {
    if (!req) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (req.kind === "confirm") req.resolve(false)
      else req.resolve(null)
      setReq(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [req])

  if (!req) return null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    close(true)
  }
  const danger = req.kind === "confirm" && req.danger

  return (
    <div className="ad-dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
      <form className="ad-dialog" role="alertdialog" aria-modal="true" aria-labelledby="ad-dialog-title" onSubmit={submit}>
        {danger && (
          <span className="ad-dialog-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l.9 12.2a1 1 0 0 0 1 .8h7.2a1 1 0 0 0 1-.8L17.5 7M10.2 11v5.5M13.8 11v5.5" />
            </svg>
          </span>
        )}
        <h3 id="ad-dialog-title">{req.title}</h3>
        {req.message && <div className="ad-dialog-msg">{req.message}</div>}
        {req.kind === "text" && (
          <input
            ref={inputRef}
            className="ad-input"
            value={text}
            placeholder={req.placeholder}
            maxLength={req.maxLength}
            onChange={(e) => setText(e.target.value)}
          />
        )}
        <div className="ad-dialog-actions">
          <button type="button" className="ad-btn" onClick={() => close(false)}>
            {(req.kind === "confirm" && req.cancelText) || "Huỷ"}
          </button>
          <button ref={okRef} type="submit" className={`ad-btn ${danger ? "danger-solid" : "primary"}`}>
            {req.confirmText || (danger ? "Xoá" : "Đồng ý")}
          </button>
        </div>
      </form>
    </div>
  )
}
