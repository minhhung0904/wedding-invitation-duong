import { useState, type FormEvent } from "react"
import { getSavedRsvp, sendRsvp } from "../../api"
import { RSVP_NOTE } from "../../const"
import { emitUiEvent } from "../../events"
import { Box, FONT, Text } from "../canvas"
import "./index.scss"

const MAX_GUESTS = 10

/** Ghi chú + thẻ "Xác nhận tham dự" (y 5794 → 6190) */
export const Rsvp = () => {
  const saved = getSavedRsvp()
  const [name, setName] = useState(saved?.name ?? "")
  const [attend, setAttend] = useState<"yes" | "no" | "">(saved?.attend ?? "")
  const [guests, setGuests] = useState(saved?.guests || 1)
  const [error, setError] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done">(saved ? "done" : "idle")

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError("Vui lòng nhập họ và tên")
    if (!attend) return setError("Vui lòng chọn bạn có tham dự hay không")
    setError("")
    setStatus("sending")
    try {
      await sendRsvp({ name: name.trim(), attend, guests: attend === "yes" ? guests : 0 })
      setStatus("done")
      emitUiEvent("open-wish", name.trim()) // gửi xong thì mời khách viết lời chúc, điền sẵn tên
    } catch (err) {
      // gửi lỗi (mất mạng / máy chủ lỗi) => báo lỗi, giữ nguyên form để gửi lại
      setError(err instanceof Error ? err.message : "Không gửi được, vui lòng thử lại")
      setStatus("idle")
    }
  }

  return (
    <>
      <Text top={5793.92} left={47.73} w={394} z={177} anim="slide-up" font={FONT.lora} size={16} lh={1.5} lines={RSVP_NOTE} />

      <Box top={5865.8} left={18} w={464} h={330} z={69} delay={0}>
        <div className="rsvp-card">
          <h3 className="rsvp-title">Xác nhận tham dự</h3>

          {status === "done" ? (
            // như thiệp gốc: "Hẹn gặp {tên}!" (tham dự) / "Cảm ơn {tên}!" (không tham dự) + dòng hồi âm
            <div className="rsvp-done" role="status">
              <p className="rsvp-done-title">{attend === "yes" ? `Hẹn gặp ${name.trim()}!` : `Cảm ơn ${name.trim()}!`}</p>
              <p className="rsvp-done-text">Lời hồi âm đã gửi tới cô dâu chú rể.</p>
              {/* mở lại form với thông tin đã gửi; gửi lại sẽ cập nhật đúng hồi âm cũ (không tạo bản mới) */}
              <button type="button" className="rsvp-edit" onClick={() => setStatus("idle")}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" />
                </svg>
                Chỉnh sửa hồi âm
              </button>
            </div>
          ) : (
            <form className="rsvp-form" onSubmit={submit} noValidate>
              <label className="rsvp-field">
                <span className="rsvp-label">Họ và tên</span>
                <input autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
              </label>

              <div className="rsvp-field">
                <span className="rsvp-label">Bạn sẽ tham dự chứ?</span>
                <div className="rsvp-choices" role="radiogroup" aria-label="Bạn sẽ tham dự chứ?">
                  <button type="button" role="radio" aria-checked={attend === "yes"} className={attend === "yes" ? "active" : ""} onClick={() => setAttend("yes")}>
                    Có, tôi sẽ tham dự
                  </button>
                  <button type="button" role="radio" aria-checked={attend === "no"} className={attend === "no" ? "active" : ""} onClick={() => setAttend("no")}>
                    Tôi bận, rất tiếc không thể tham dự
                  </button>
                </div>
              </div>

              <div className={`rsvp-count ${attend === "no" ? "disabled" : ""}`}>
                <span className="rsvp-label">Số lượng người tham dự</span>
                <div className="stepper">
                  <button type="button" aria-label="Bớt" disabled={attend === "no" || guests <= 1} onClick={() => setGuests((g) => Math.max(1, g - 1))}>
                    −
                  </button>
                  <b>{guests} người</b>
                  <button type="button" aria-label="Thêm" disabled={attend === "no" || guests >= MAX_GUESTS} onClick={() => setGuests((g) => Math.min(MAX_GUESTS, g + 1))}>
                    +
                  </button>
                </div>
              </div>

              <p className="rsvp-error" role="alert">
                {error}
              </p>

              <button className="rsvp-submit" type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Đang gửi…" : "Gửi xác nhận"}
              </button>
            </form>
          )}
        </div>
      </Box>
    </>
  )
}
