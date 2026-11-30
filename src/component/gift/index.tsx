import { useEffect, useState } from "react"
import { GIFT_ACCOUNTS, type GiftAccount } from "../../const"
import { onUiEvent } from "../../events"
import { SIDE } from "../../invitation"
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
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState<"" | "busy" | "done">("")

  const save = async () => {
    if (saving === "busy") return
    setSaving("busy")
    const r = await saveQrImage(acc, ROLE_LABEL[acc.role], qrUrl(acc))
    setSaving(r === "shared" || r === "downloaded" ? "done" : "")
    if (r !== "cancelled") setTimeout(() => setSaving(""), 1800)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(acc.accountNumber)
    } catch {
      // trình duyệt cũ / không cho phép clipboard
      const t = document.createElement("textarea")
      t.value = acc.accountNumber
      document.body.appendChild(t)
      t.select()
      document.execCommand("copy")
      t.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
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
          <button type="button" className={`gift-copy ${copied ? "done" : ""}`} onClick={copy}>
            {copied ? "Đã sao chép ✓" : "Sao chép số TK"}
          </button>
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
