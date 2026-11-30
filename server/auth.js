/**
 * Đăng nhập quản trị: so tài khoản với biến môi trường, cấp token ký HMAC-SHA256 (giống JWT, không cần thư viện).
 *   ADMIN_USERNAME  (mặc định: admin)
 *   ADMIN_PASSWORD  (mặc định: Abc@1234 — NÊN đổi khi chạy thật)
 *   AUTH_SECRET     chuỗi bí mật để ký token (bắt buộc đặt khi chạy thật)
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000 // token dùng được 12 giờ

const USERNAME = process.env.ADMIN_USERNAME || "admin"
const PASSWORD = process.env.ADMIN_PASSWORD || "Abc@1234"
const SECRET = process.env.AUTH_SECRET || randomBytes(32).toString("hex") // không đặt => mỗi lần khởi động là secret mới

if (!process.env.AUTH_SECRET) console.warn("[auth] Chưa đặt AUTH_SECRET => token sẽ mất hiệu lực mỗi khi server khởi động lại")
if (!process.env.ADMIN_PASSWORD) console.warn("[auth] Đang dùng mật khẩu admin mặc định. Hãy đặt ADMIN_PASSWORD khi chạy thật!")

const b64url = (buf) => Buffer.from(buf).toString("base64url")
const sign = (payload) => createHmac("sha256", SECRET).update(payload).digest("base64url")

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a))
  const y = Buffer.from(String(b))
  return x.length === y.length && timingSafeEqual(x, y)
}

export const checkCredentials = (username, password) => safeEqual(username ?? "", USERNAME) && safeEqual(password ?? "", PASSWORD)

export const issueToken = () => {
  const payload = b64url(JSON.stringify({ sub: USERNAME, exp: Date.now() + TOKEN_TTL_MS }))
  return { token: `${payload}.${sign(payload)}`, expiresAt: Date.now() + TOKEN_TTL_MS }
}

export const verifyToken = (token) => {
  if (!token || typeof token !== "string") return false
  const [payload, sig] = token.split(".")
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString())
    return typeof exp === "number" && exp > Date.now()
  } catch {
    return false
  }
}

/** Middleware Express: yêu cầu header "Authorization: Bearer <token>" hợp lệ */
export const requireAdmin = (req, res, next) => {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "")
  if (!verifyToken(token)) return res.status(401).json({ error: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại" })
  next()
}
