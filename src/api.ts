/** Gọi backend cho phần công khai của thiệp: lời chúc & xác nhận tham dự */
import { API_URL } from "./env"
import { guestFromLink } from "./guests"
import { SIDE } from "./invitation"

export type Wish = { id?: string; name: string; message: string; time?: string }
export type Rsvp = { name: string; attend: "yes" | "no"; guests: number }

// Tên khách trên link đang mở: gửi kèm hồi âm để biết hồi âm đến từ link của ai
const INVITEE = guestFromLink()
// Lưu riêng xác nhận của từng thiệp + từng link khách để hiện lại khi khách mở lại đúng link đó
const LS_RSVP = `wedding-rsvp-${SIDE}${INVITEE ? `-${INVITEE.toLowerCase()}` : ""}`
// Mã ngẫu nhiên của trình duyệt này: gửi lại xác nhận => backend cập nhật bản cũ, không tạo bản mới
const LS_CLIENT = "wedding-client-id"

const readLocal = <T>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
const writeLocal = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

const clientId = () => {
  let id = readLocal<string>(LS_CLIENT, "")
  if (!id) {
    id = crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
    writeLocal(LS_CLIENT, id)
  }
  return id
}

const post = async (path: string, body: unknown) => {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || "Không gửi được, vui lòng thử lại")
  return res.json()
}

/** Lời chúc của mọi người (đã ẩn những lời chúc bị quản trị viên ẩn) */
export const fetchWishes = async (): Promise<Wish[]> => {
  try {
    const res = await fetch(`${API_URL}/wishes`)
    if (!res.ok) return []
    const data = (await res.json()) as { id: string; name: string; message: string; createdAt: string }[]
    return Array.isArray(data) ? data.map((w) => ({ id: w.id, name: w.name, message: w.message, time: w.createdAt })) : []
  } catch {
    return []
  }
}

export const sendWish = async (wish: { name: string; message: string }) => {
  await post("/wishes", { ...wish, side: SIDE })
}

export const sendRsvp = async (rsvp: Rsvp) => {
  await post("/rsvp", { ...rsvp, clientId: clientId(), side: SIDE, invitee: INVITEE })
  writeLocal(LS_RSVP, rsvp)
}

export const getSavedRsvp = () => readLocal<Rsvp | null>(LS_RSVP, null)
