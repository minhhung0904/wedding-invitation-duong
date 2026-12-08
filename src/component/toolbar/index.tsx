import { useEffect, useState, type FormEvent } from "react"
import QRCode from "qrcode"
import { GIFT_ACCOUNTS } from "../../const"
import { emitUiEvent, onUiEvent } from "../../events"
import { DECOR, IMG } from "../../images"
import { addWish, useWishes } from "../../wishStore"
import { Modal } from "../modal"
import { WishMarquee } from "../wishMarquee"
import "./index.scss"

/** Mã QR của đường dẫn thiệp hiện tại (dùng chung cho nút "Mã QR" và cột bên phải) */
export const usePageQr = (enabled: boolean) => {
  const [qr, setQr] = useState("")
  useEffect(() => {
    if (!enabled || qr) return
    // mức sửa lỗi H: chừa được chỗ giữa mã cho chữ lồng "QD ❤ TD" mà vẫn quét được
    QRCode.toDataURL(window.location.href, { width: 480, margin: 1, errorCorrectionLevel: "H", color: { dark: "#430404" } }).then(setQr)
  }, [enabled, qr])
  return qr
}

/** Bộ icon nét cho cột nút bên phải */
const RailIcon = ({ name }: { name: "wish" | "gift" | "share" | "phone" }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {/* mỗi icon được dịch (translate) để tâm hình trùng tâm khung 24x24 */}
    {name === "wish" && (
      // khung chat tròn có đuôi ở góc dưới trái (kiểu thiệp gốc); dịch nhẹ để tâm hình trùng tâm khung
      <g transform="translate(0.5 0)">
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z" />
      </g>
    )}
    {name === "gift" && (
      <g transform="translate(0 -0.45)">
        <rect x="3.5" y="8.5" width="17" height="4" rx="1" />
        <path d="M5 12.5v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7M12 8.5v12" />
        <path d="M12 8.5S10.8 4 8.3 4.5C6.6 4.9 7 7.3 8.8 8.1M12 8.5s1.2-4.5 3.7-4c1.7.4 1.3 2.8-.5 3.6" />
      </g>
    )}
    {name === "share" && (
      <>
        <circle cx="17.5" cy="5.5" r="2.5" />
        <circle cx="6.5" cy="12" r="2.5" />
        <circle cx="17.5" cy="18.5" r="2.5" />
        <path d="M8.7 10.7l6.6-3.9M8.7 13.3l6.6 3.9" />
      </>
    )}
    {name === "phone" && (
      // điện thoại có mã QR nhỏ trên màn hình => "quét để mở trên điện thoại" (khác icon quà mừng)
      <>
        <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
        <path d="M10.5 18.5h3" />
        <rect x="8.8" y="6.3" width="2.6" height="2.6" rx="0.4" className="fill" />
        <rect x="12.6" y="6.3" width="2.6" height="2.6" rx="0.4" className="fill" />
        <rect x="8.8" y="10.1" width="2.6" height="2.6" rx="0.4" className="fill" />
        <rect x="13.2" y="10.7" width="1.4" height="1.4" className="fill" />
      </>
    )}
  </svg>
)

const share = async (toast: (m: string) => void) => {
  const data = { title: document.title, url: window.location.href }
  try {
    if (navigator.share) return void (await navigator.share(data))
    await navigator.clipboard.writeText(data.url)
    toast("Đã sao chép đường dẫn thiệp")
  } catch {
    /* huỷ chia sẻ */
  }
}

/** Thanh công cụ dưới thiệp + cột nút bên phải (máy tính) + lời chúc bay lên — như thiệp gốc */
export const Toolbar = () => {
  const wishes = useWishes()
  const [wishOpen, setWishOpen] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const qr = usePageQr(qrOpen)
  const [toastMsg, setToastMsg] = useState("")

  const toast = (m: string) => {
    setToastMsg(m)
    setTimeout(() => setToastMsg(""), 1800)
  }

  // Bấm "Lời chúc" / "Gửi lời chúc..." => luôn mở cửa sổ gửi lời chúc.
  // Mở từ phần xác nhận tham dự thì có kèm tên khách để điền sẵn (vẫn sửa được).
  const [wishName, setWishName] = useState("")
  const openWish = () => {
    setWishName("")
    setWishOpen(true)
  }
  useEffect(
    () =>
      onUiEvent("open-wish", (name) => {
        setWishName(name ?? "")
        setWishOpen(true)
      }),
    [],
  )

  return (
    <>
      {/* Lời chúc trôi lên ở góc dưới bên trái thiệp (như thiệp gốc) */}
      <WishMarquee />

      {/* Thanh dưới (điện thoại): chỉ còn ô gửi lời chúc (đã bỏ nút "Bắn tim" & nút quà — quà mừng mở từ hộp quà cuối thiệp) */}
      <div className="toolbar">
        <button className="toolbar-input" onClick={openWish}>
          <span>Gửi lời chúc...</span>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M4 5h16v11H8l-4 4V5z" fill="#ffffff" stroke="#9b9b9b" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* Cột nút bên phải (màn hình rộng) */}
      <nav className="rail">
        <img className="rail-avatar" src={IMG.cover} alt="" />
        <button onClick={openWish}>
          <span className="rail-icon">
            <RailIcon name="wish" />
          </span>
          {/* như thiệp gốc: dưới icon hiện số lời chúc (chưa có thì ghi "Lời chúc") */}
          <span className="rail-label">{wishes.length > 0 ? wishes.length : "Lời chúc"}</span>
        </button>
        {GIFT_ACCOUNTS.length > 0 && (
          <button onClick={() => emitUiEvent("open-gift")}>
            <span className="rail-icon">
              <RailIcon name="gift" />
            </span>
            <span className="rail-label">Quà mừng</span>
          </button>
        )}
        <button onClick={() => share(toast)}>
          <span className="rail-icon">
            <RailIcon name="share" />
          </span>
          <span className="rail-label">Chia sẻ</span>
        </button>
        <button onClick={() => setQrOpen(true)}>
          <span className="rail-icon">
            <RailIcon name="phone" />
          </span>
          <span className="rail-label">Điện thoại</span>
        </button>
      </nav>

      {/* Nút lên / xuống (màn hình rộng) */}
      <div className="page-nav">
        <button onClick={() => window.scrollBy({ top: -window.innerHeight * 0.8, behavior: "smooth" })} aria-label="Lên">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 15l6-6 6 6" />
          </svg>
        </button>
        <button onClick={() => window.scrollBy({ top: window.innerHeight * 0.8, behavior: "smooth" })} aria-label="Xuống">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      {toastMsg && <div className="toast">{toastMsg}</div>}

      <Modal open={wishOpen} onClose={() => setWishOpen(false)} title="Lời chúc" icon={DECOR.messageHeart}>
        <WishPanel
          defaultName={wishName}
          onSent={() => {
            setWishOpen(false)
            toast("Đã gửi lời chúc. Cảm ơn bạn!")
          }}
        />
      </Modal>

      <Modal open={qrOpen} onClose={() => setQrOpen(false)} title="Mở thiệp trên điện thoại">
        <div className="qr-panel">
          {/* mã đặt trong khung điện thoại + chữ lồng tên cô dâu chú rể => không nhầm với mã chuyển khoản mừng cưới */}
          <div className="qr-phone">
            <span className="qr-phone-notch" aria-hidden="true" />
            <div className="qr-code">
              {qr ? <img src={qr} alt="Mã QR mở thiệp cưới trên điện thoại" /> : <p className="qr-loading">Đang tạo mã…</p>}
              {qr && (
                <span className="qr-mono" aria-hidden="true">
                  QD<i>❤</i>TD
                </span>
              )}
            </div>
            <span className="qr-phone-tag">Thiệp cưới online</span>
          </div>
          <p className="qr-step">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.7l1.3-2h5l1.3 2h1.7A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" />
              <circle cx="12" cy="12.3" r="3.3" />
            </svg>
            <span>
              Mở <b>camera</b> điện thoại, hướng vào mã để xem thiệp
            </span>
          </p>
        </div>
      </Modal>
    </>
  )
}

/** Ô gửi lời chúc — gửi thành công thì xoá nội dung, đóng cửa sổ; lỗi thì báo và giữ nguyên nội dung */
const WishPanel = ({ defaultName, onSent }: { defaultName: string; onSent: () => void }) => {
  const [name, setName] = useState(defaultName)
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !message.trim()) return
    setSending(true)
    setError("")
    try {
      await addWish({ name: name.trim(), message: message.trim() })
      setName("")
      setMessage("")
      onSent()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không gửi được, vui lòng thử lại")
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="wish-form" onSubmit={submit}>
      <input placeholder="Tên của bạn" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
      <textarea placeholder="Một lời chúc của bạn là cả niềm vui của tụi mình ♡" value={message} maxLength={500} onChange={(e) => setMessage(e.target.value)} />
      {error && (
        <p className="wish-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending || !name.trim() || !message.trim()}>
        {sending ? "Đang gửi…" : "Gửi lời chúc"}
      </button>
    </form>
  )
}
