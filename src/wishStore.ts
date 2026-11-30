/**
 * Danh sách lời chúc dùng chung cho: cột lời chúc bên phải (máy tính), ô gửi lời chúc trên
 * điện thoại, số đếm trên nút "Lời chúc" và các lời chúc bay trong thiệp.
 * - Lời chúc của mọi người lấy từ máy chủ (fetchWishes).
 * - Lời chúc khách vừa gửi được thêm vào danh sách trong lúc đang mở trang (không lưu trên trình duyệt).
 */
import { useSyncExternalStore } from "react"
import { fetchWishes, sendWish, type Wish } from "./api"

let wishes: Wish[] = []
let loaded = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

const subscribe = (l: () => void) => {
  listeners.add(l)
  if (!loaded) {
    loaded = true
    fetchWishes().then((list) => {
      wishes = [...wishes, ...list]
      emit()
    })
  }
  return () => {
    listeners.delete(l)
  }
}

export const useWishes = () => useSyncExternalStore(subscribe, () => wishes)

/** Gửi lời chúc lên máy chủ; gửi thành công mới thêm vào danh sách (lỗi => ném lỗi để giao diện báo) */
export const addWish = async (w: { name: string; message: string }) => {
  await sendWish(w)
  const item: Wish = { ...w, time: new Date().toISOString() }
  wishes = [item, ...wishes]
  emit()
}

/** "vừa xong", "5 phút trước", "1 giờ trước", "2 ngày trước" */
export const timeAgo = (time?: string) => {
  if (!time) return ""
  const diff = Date.now() - new Date(time).getTime()
  if (!Number.isFinite(diff)) return ""
  const m = Math.floor(diff / 60000)
  if (m < 1) return "vừa xong"
  if (m < 60) return `${m} phút trước`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} giờ trước`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d} ngày trước`
  return new Date(time).toLocaleDateString("vi-VN")
}
