import { useEffect, type ReactNode } from "react"
import { createPortal } from "react-dom"
import "./index.scss"

type Props = {
  open: boolean
  onClose: () => void
  title?: string
  /** Ảnh nhỏ nhô lên ở mép trên cửa sổ (vd: trái tim ở cửa sổ lời chúc) */
  icon?: string
  children: ReactNode
}

export const Modal = ({ open, onClose, title, icon, children }: Props) => {
  useEffect(() => {
    if (!open) return
    document.body.classList.add("no-scroll")
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.classList.remove("no-scroll")
      window.removeEventListener("keydown", onKey)
    }
  }, [open, onClose])

  if (!open) return null

  // Render thẳng vào <body> để luôn nằm trên cùng (không bị lớp chứa nút nổi giới hạn)
  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal-wrap ${icon ? "has-icon" : ""}`} onClick={(e) => e.stopPropagation()}>
        {icon && <img className="modal-icon" src={icon} alt="" draggable={false} />}
        <div className="modal-sheet" role="dialog" aria-modal="true">
          <button className="modal-close" onClick={onClose} aria-label="Đóng">
            ×
          </button>
          {title && <h3 className="modal-title">{title}</h3>}
          <div className="modal-body">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
