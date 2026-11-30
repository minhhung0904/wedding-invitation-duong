/**
 * Đăng nhập khu /admin — kiểm tra trên máy chủ (POST /api/admin/login).
 * Tài khoản đặt bằng biến môi trường ADMIN_USERNAME / ADMIN_PASSWORD của backend (mặc định admin / Abc@1234).
 * Token được lưu trong sessionStorage (đóng trình duyệt là đăng xuất) và gửi kèm mọi API quản trị.
 */
import { API_URL } from "../env"

const SESSION_KEY = "wedding-admin-token"
type Session = { token: string; expiresAt: number }

const readSession = (): Session | null => {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null") as Session | null
    return s && s.expiresAt > Date.now() ? s : null
  } catch {
    return null
  }
}

export const isLoggedIn = () => !!readSession()

export const logout = () => {
  try {
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    /* ignore */
  }
}

/** Đăng nhập; trả về thông báo lỗi (nếu có) */
export const login = async (username: string, password: string): Promise<string | null> => {
  try {
    const res = await fetch(`${API_URL}/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim(), password }),
    })
    const data = await res.json().catch(() => null)
    // không có JSON + lỗi 5xx => thường là backend chưa chạy (proxy của Vite trả lỗi 500/502)
    if (!res.ok && !data?.error && res.status >= 500) return NO_SERVER
    if (!res.ok) return data?.error || "Đăng nhập không thành công"
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data))
    return null
  } catch {
    return NO_SERVER
  }
}

const NO_SERVER = "Không kết nối được máy chủ — backend chưa chạy? (chạy `npm run dev` để bật cả thiệp lẫn backend)"

/** Sự kiện phát ra khi phiên đăng nhập hết hạn => khu admin quay về màn đăng nhập */
export const UNAUTHORIZED_EVENT = "admin-unauthorized"

/** Gọi API quản trị kèm token; lỗi => ném Error với thông báo tiếng Việt */
export const adminFetch = async <T = unknown>(path: string, init: RequestInit = {}): Promise<T> => {
  const s = readSession()
  if (!s) {
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    throw new Error("Phiên đăng nhập đã hết hạn")
  }
  let res: Response
  try {
    res = await fetch(`${API_URL}/admin${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers, Authorization: `Bearer ${s.token}` },
    })
  } catch {
    throw new Error("Không kết nối được máy chủ")
  }
  if (res.status === 401) {
    logout()
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    throw new Error("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại")
  }
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error || "Có lỗi xảy ra")
  return data as T
}
