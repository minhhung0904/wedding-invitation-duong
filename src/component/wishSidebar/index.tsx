import { emitUiEvent } from "../../events"
import { timeAgo, useWishes } from "../../wishStore"
import "./index.scss"

const AVATAR_COLORS = ["#f4d6dc", "#ecdcd3", "#f6e3c8", "#e3dcef", "#d9e8e0"]
const avatarColor = (name: string) => AVATAR_COLORS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_COLORS.length]

/**
 * Cột bên phải trên máy tính: danh sách lời chúc của mọi người.
 * Ô "Gửi lời chúc…" ở đáy mở cửa sổ gửi lời chúc (dùng chung với nút "Lời chúc" và thanh dưới trên điện thoại).
 */
export const WishSidebar = () => {
  const wishes = useWishes()
  const openWish = () => emitUiEvent("open-wish")

  return (
    <aside className="wish-sidebar">
      <h2 className="ws-title">Lời chúc</h2>

      <div className="ws-list">
        <p className="ws-count">{wishes.length > 0 ? `${wishes.length} lời chúc` : "Chưa có lời chúc nào — hãy là người đầu tiên!"}</p>
        {wishes.map((w, i) => (
          <div className="ws-item" key={`${w.time}-${i}`}>
            <span className="ws-avatar" style={{ background: avatarColor(w.name) }}>
              {w.name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="ws-body">
              <b>{w.name}</b>
              <p>{w.message}</p>
              <time>{timeAgo(w.time)}</time>
            </div>
          </div>
        ))}
      </div>

      <div className="ws-composer">
        <div className="ws-row">
          <button type="button" className="ws-open" onClick={openWish}>
            Gửi lời chúc…
          </button>
          <button type="button" className="ws-send" aria-label="Gửi lời chúc" onClick={openWish}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 3L10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3z" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  )
}
