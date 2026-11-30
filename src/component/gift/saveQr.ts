/**
 * "Lưu ảnh QR": vẽ một tấm ảnh gọn gồm mã QR + chủ tài khoản + ngân hàng + số tài khoản rồi lưu về máy.
 *  - Điện thoại: mở bảng chia sẻ của máy => chọn "Lưu hình ảnh" là vào thẳng thư viện ảnh
 *  - Máy tính / không chia sẻ được: tải file .png
 *  - Lỗi (app chặn tải file…): mở ảnh QR ở tab mới để khách nhấn giữ & lưu
 */
import { BRIDE_NAME, GROOM_NAME, WEDDING_DATE_TEXT, type GiftAccount } from "../../const"

const W = 720
const H = 1040
const C = { bg: "#fffaf5", card: "#ffffff", line: "#ecdcd3", accent: "#8c6a5d", wine: "#430404", text: "#2d2522", muted: "#8a7468" }

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Không tải được ảnh QR"))
    img.src = src
  })

/** Ảnh QR dạng blob (VietQR trả về SVG có CORS mở; ảnh tự đặt trong public/ cùng tên miền) */
const fetchQr = async (url: string) => {
  const res = await fetch(url.replace(/\.png(\?|$)/, ".svg$1"))
  if (!res.ok) throw new Error("Không tải được ảnh QR")
  return URL.createObjectURL(await res.blob())
}

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Chữ dài (tên chủ TK) tự thu nhỏ cho vừa khung */
const fitText = (ctx: CanvasRenderingContext2D, text: string, y: number, font: (size: number) => string, size: number, maxW: number) => {
  let s = size
  ctx.font = font(s)
  while (ctx.measureText(text).width > maxW && s > 16) ctx.font = font(--s)
  ctx.fillText(text, W / 2, y)
}

const drawCard = async (acc: GiftAccount, roleLabel: string, qrSrc: string) => {
  await Promise.all(['64px "Luxurious Script"', '28px "Lora Regular"'].map((f) => document.fonts?.load(f).catch(() => null)))
  const qr = await loadImage(qrSrc)

  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  ctx.textAlign = "center"
  ctx.textBaseline = "alphabetic"

  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, W, H)

  // tiêu đề
  ctx.fillStyle = C.accent
  ctx.font = '72px "Luxurious Script", cursive'
  ctx.fillText("Quà mừng cưới", W / 2, 112)
  ctx.fillStyle = C.wine
  ctx.font = '600 30px "Lora Regular", Georgia, serif'
  ctx.fillText(`${roleLabel} ${acc.role === "groom" ? GROOM_NAME : BRIDE_NAME}`, W / 2, 166)

  // khung trắng chứa mã QR
  const qrSize = 470
  const boxX = (W - qrSize - 40) / 2
  ctx.save()
  ctx.shadowColor = "rgba(67, 4, 4, 0.08)"
  ctx.shadowBlur = 24
  ctx.shadowOffsetY = 6
  roundRect(ctx, boxX, 200, qrSize + 40, qrSize + 40, 28)
  ctx.fillStyle = C.card
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = C.line
  ctx.lineWidth = 2
  roundRect(ctx, boxX, 200, qrSize + 40, qrSize + 40, 28)
  ctx.stroke()
  ctx.drawImage(qr, boxX + 20, 220, qrSize, qrSize)

  // thông tin tài khoản
  ctx.fillStyle = C.text
  fitText(ctx, acc.name, 780, (s) => `600 ${s}px "Lora Regular", Georgia, serif`, 34, W - 80)
  ctx.fillStyle = C.muted
  ctx.font = '26px "Lora Regular", Georgia, serif'
  ctx.fillText(acc.bank, W / 2, 826)
  ctx.fillStyle = C.wine
  ctx.font = '600 44px ui-monospace, Consolas, "Courier New", monospace'
  ctx.fillText(acc.accountNumber, W / 2, 890)

  // chân ảnh
  ctx.strokeStyle = C.line
  ctx.beginPath()
  ctx.moveTo(W / 2 - 120, 948)
  ctx.lineTo(W / 2 + 120, 948)
  ctx.stroke()
  ctx.fillStyle = C.muted
  ctx.font = '24px "Lora Regular", Georgia, serif'
  ctx.fillText(`${GROOM_NAME} ♥ ${BRIDE_NAME} · ${WEDDING_DATE_TEXT}`, W / 2, 994)

  return new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Không tạo được ảnh"))), "image/png"))
}

const download = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

/** Trả về "shared" | "downloaded" | "opened" (đã mở ảnh ở tab mới để lưu tay) | "cancelled" */
export const saveQrImage = async (acc: GiftAccount, roleLabel: string, qrUrl: string) => {
  const fileName = `qr-mung-cuoi-${acc.role === "groom" ? "chu-re" : "co-dau"}.png`
  let objectUrl = ""
  try {
    objectUrl = await fetchQr(qrUrl)
    const blob = await drawCard(acc, roleLabel, objectUrl)
    const file = new File([blob], fileName, { type: "image/png" })
    const touch = window.matchMedia?.("(pointer: coarse)").matches
    if (touch && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `Quà mừng cưới · ${roleLabel}` })
        return "shared"
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return "cancelled"
        // chia sẻ lỗi => tải file
      }
    }
    download(blob, fileName)
    return "downloaded"
  } catch {
    window.open(qrUrl, "_blank", "noopener")
    return "opened"
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  }
}
