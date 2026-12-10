import { useEffect, useState } from "react"
import { GIFT_ACCOUNTS, GIFT_SECTION_H, type GiftAccount } from "../../const"
import { onUiEvent } from "../../events"
import { SIDE } from "../../invitation"
import { Box } from "../canvas"
import { Modal } from "../modal"
import { saveQrImage } from "./saveQr"
import "./index.scss"

/** Mã VietQR (kèm logo ngân hàng & NAPAS 247), quét bằng mọi app ngân hàng */
const qrUrl = (acc: GiftAccount) =>
  acc.qr || `https://img.vietqr.io/image/${acc.bankBin}-${acc.accountNumber}-compact.png?accountName=${encodeURIComponent(acc.name)}`

const ROLE_LABEL: Record<GiftAccount["role"], string> = { groom: "Chú rể", bride: "Cô dâu" }

// thiệp nhà trai: chú rể trước — thiệp nhà gái: cô dâu trước
const firstRole: GiftAccount["role"] = SIDE === "nha-gai" ? "bride" : "groom"
const ACCOUNTS = [...GIFT_ACCOUNTS].sort((a, b) => Number(b.role === firstRole) - Number(a.role === firstRole))

/** Khối "Quà mừng" hiện thẳng trên thiệp (y 6215 →): khách thấy ngay mã QR, không cần đoán hộp quà là gì */
export const GiftSection = () => {
  if (!ACCOUNTS.length) return null
  return (
    <Box top={6215} left={18} w={464} h={GIFT_SECTION_H} z={70} delay={0}>
      <div className="gift-section">
        <h3 className="gift-section-title">Quà mừng</h3>
        <p className="gift-intro">Quét mã QR để gửi yêu thương trực tiếp tới:</p>
        <div className="gift-grid">
          {ACCOUNTS.map((acc) => (
            <GiftCard key={acc.accountNumber} acc={acc} />
          ))}
        </div>
      </div>
    </Box>
  )
}

/** Cửa sổ quà mừng: thông tin chuyển khoản chú rể & cô dâu (mở từ hộp quà, nút "Quà mừng") */
export const Gift = () => {
  const [open, setOpen] = useState(false)
  useEffect(() => onUiEvent("open-gift", () => ACCOUNTS.length && setOpen(true)), [])
  if (!ACCOUNTS.length) return null

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Gửi quà mừng">
      <p className="gift-intro">Quét mã QR để gửi yêu thương trực tiếp tới:</p>
      <div className="gift-grid">
        {ACCOUNTS.map((acc) => (
          <GiftCard key={acc.accountNumber} acc={acc} />
        ))}
      </div>
    </Modal>
  )
}

const GiftCard = ({ acc }: { acc: GiftAccount }) => {
  const [saving, setSaving] = useState<"" | "busy" | "done">("")

  const save = async () => {
    if (saving === "busy") return
    setSaving("busy")
    const r = await saveQrImage(acc, ROLE_LABEL[acc.role], qrUrl(acc))
    setSaving(r === "shared" || r === "downloaded" ? "done" : "")
    if (r !== "cancelled") setTimeout(() => setSaving(""), 1800)
  }

  return (
    <div className="gift-col">
      <p className="gift-role">{ROLE_LABEL[acc.role]}</p>
      <div className="gift-card">
        <img className="gift-qr" src={qrUrl(acc)} alt={`Mã QR chuyển khoản ${ROLE_LABEL[acc.role].toLowerCase()} — ${acc.bank}`} loading="lazy" />
        <p className="gift-name">{acc.name}</p>
        <p className="gift-bank">{acc.bank}</p>
        <p className="gift-number">{acc.accountNumber}</p>
        <div className="gift-actions">
          <button type="button" className={`gift-copy gift-save ${saving === "done" ? "done" : ""}`} onClick={save} disabled={saving === "busy"}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />
            </svg>
            {saving === "busy" ? "Đang lưu…" : saving === "done" ? "Đã lưu ✓" : "Lưu ảnh QR"}
          </button>
        </div>
      </div>
    </div>
  )
}
