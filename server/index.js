/**
 * Backend thiệp cưới: API lời chúc / xác nhận tham dự + trả về trang thiệp đã build (dist/).
 *
 * Biến môi trường:
 *   PORT              cổng chạy (Render tự đặt)
 *   MONGODB_URI       chuỗi kết nối MongoDB Atlas (không có => bộ nhớ tạm, chỉ để thử)
 *   MONGODB_DB        tên database (mặc định: thiep_cuoi)
 *   ADMIN_USERNAME / ADMIN_PASSWORD / AUTH_SECRET  — xem server/auth.js
 *   CORS_ORIGIN       chỉ cần khi frontend chạy ở tên miền khác (vd: https://thiep.vercel.app), nhiều tên miền cách nhau dấu phẩy
 *
 * API công khai:
 *   GET    /api/health
 *   GET    /api/wishes                      lời chúc đang hiển thị
 *   POST   /api/wishes        {name, message, side}
 *   POST   /api/rsvp          {clientId, name, attend, guests, side, invitee}   (cùng clientId + side + invitee => cập nhật)
 *                              invitee = tên khách trên link thiệp (?khach=...), "" nếu mở link chung
 * API quản trị (Authorization: Bearer <token>):
 *   POST   /api/admin/login   {username, password} → {token, expiresAt}
 *   GET    /api/admin/wishes
 *   PATCH  /api/admin/wishes/:id {hidden}
 *   DELETE /api/admin/wishes/:id
 *   GET    /api/admin/rsvps
 *   DELETE /api/admin/rsvps/:id
 *   GET    /api/admin/guests                 lịch sử link thiệp đã tạo
 *   POST   /api/admin/guests  {guests: [{name, side, note}]}   (trùng tên vẫn lưu)
 *   PATCH  /api/admin/guests/:id {sent?, note?}   đánh dấu đã gửi / sửa ghi chú
 *   DELETE /api/admin/guests/:id
 */
import express from "express"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { checkCredentials, issueToken, requireAdmin } from "./auth.js"
import { renderIndex } from "./preview.js"
import { createStore } from "./store.js"

const __dirname = dirname(fileURLToPath(import.meta.url))
const DIST = join(__dirname, "..", "dist")
const PORT = Number(process.env.PORT) || 4000
const SIDES = ["nha-trai", "nha-gai"]

const store = await createStore()
const app = express()
app.disable("x-powered-by")
app.set("trust proxy", 1) // Render đứng sau proxy => lấy đúng IP khách cho chống spam
// danh sách khách nhập từ Excel (tối đa 2000 khách) cần nhiều chỗ hơn; mọi API khác giữ 20kb để chống gửi rác
app.use("/api/admin/guests", express.json({ limit: "1mb" }))
app.use(express.json({ limit: "20kb" }))

/* ---------- CORS (khi frontend ở tên miền khác) ---------- */
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
app.use("/api", (req, res, next) => {
  const origin = req.headers.origin
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin)
    res.setHeader("Vary", "Origin")
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
  }
  if (req.method === "OPTIONS") return res.sendStatus(204)
  next()
})

/* ---------- Chống gửi dồn dập (theo IP, trong bộ nhớ) ---------- */
const rateLimit = (max, windowMs) => {
  const hits = new Map()
  return (req, res, next) => {
    const now = Date.now()
    const key = req.ip
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs)
    if (list.length >= max) return res.status(429).json({ error: "Bạn gửi hơi nhanh, vui lòng thử lại sau ít phút" })
    list.push(now)
    hits.set(key, list)
    if (hits.size > 5000) hits.clear() // tránh phình bộ nhớ
    next()
  }
}

/* ---------- Kiểm tra dữ liệu ---------- */
const text = (v, max) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "")
const side = (v) => (SIDES.includes(v) ? v : "nha-trai")
const bad = (res, msg) => res.status(400).json({ error: msg })

/* ---------- API công khai ---------- */
app.get("/api/health", (_req, res) => res.json({ ok: true, store: store.kind }))

app.get("/api/wishes", async (_req, res, next) => {
  try {
    res.json(await store.listWishes({ limit: 300 }))
  } catch (e) {
    next(e)
  }
})

// Giới hạn theo IP: nới rộng vì khách có thể dùng chung 1 IP (wifi tiệc cưới, 4G của nhà mạng)
app.post("/api/wishes", rateLimit(20, 60_000), async (req, res, next) => {
  try {
    const name = text(req.body?.name, 60)
    const message = typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 500) : ""
    if (!name) return bad(res, "Vui lòng nhập tên")
    if (!message) return bad(res, "Vui lòng nhập lời chúc")
    res.status(201).json(await store.addWish({ name, message, side: side(req.body?.side) }))
  } catch (e) {
    next(e)
  }
})

app.post("/api/rsvp", rateLimit(30, 60_000), async (req, res, next) => {
  try {
    const clientId = text(req.body?.clientId, 64)
    const name = text(req.body?.name, 60)
    const attend = req.body?.attend === "yes" ? "yes" : req.body?.attend === "no" ? "no" : ""
    const guests = attend === "yes" ? Math.min(10, Math.max(1, Math.round(Number(req.body?.guests) || 1))) : 0
    if (!clientId) return bad(res, "Thiếu mã thiết bị")
    if (!name) return bad(res, "Vui lòng nhập họ và tên")
    if (!attend) return bad(res, "Vui lòng chọn bạn có tham dự hay không")
    const invitee = text(req.body?.invitee, 80)
    res.status(201).json(await store.upsertRsvp({ clientId, name, attend, guests, side: side(req.body?.side), invitee }))
  } catch (e) {
    next(e)
  }
})

/* ---------- API quản trị ---------- */
app.post("/api/admin/login", rateLimit(10, 5 * 60_000), (req, res) => {
  if (!checkCredentials(req.body?.username, req.body?.password)) return res.status(401).json({ error: "Sai tên đăng nhập hoặc mật khẩu" })
  res.json(issueToken())
})

app.get("/api/admin/wishes", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await store.listWishes({ includeHidden: true, limit: 5000 }))
  } catch (e) {
    next(e)
  }
})

app.patch("/api/admin/wishes/:id", requireAdmin, async (req, res, next) => {
  try {
    const w = await store.updateWish(req.params.id, { hidden: !!req.body?.hidden })
    w ? res.json(w) : res.status(404).json({ error: "Không tìm thấy lời chúc" })
  } catch (e) {
    next(e)
  }
})

app.delete("/api/admin/wishes/:id", requireAdmin, async (req, res, next) => {
  try {
    ;(await store.deleteWish(req.params.id)) ? res.sendStatus(204) : res.status(404).json({ error: "Không tìm thấy lời chúc" })
  } catch (e) {
    next(e)
  }
})

app.get("/api/admin/rsvps", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await store.listRsvps())
  } catch (e) {
    next(e)
  }
})

app.delete("/api/admin/rsvps/:id", requireAdmin, async (req, res, next) => {
  try {
    ;(await store.deleteRsvp(req.params.id)) ? res.sendStatus(204) : res.status(404).json({ error: "Không tìm thấy xác nhận" })
  } catch (e) {
    next(e)
  }
})

/* ---------- Lịch sử link thiệp (khách mời) ---------- */
app.get("/api/admin/guests", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await store.listGuests())
  } catch (e) {
    next(e)
  }
})

// thêm 1 hoặc nhiều khách: { guests: [{ name, side, note }] } — trùng tên vẫn lưu (phân biệt bằng ghi chú)
app.post("/api/admin/guests", requireAdmin, async (req, res, next) => {
  try {
    const input = Array.isArray(req.body?.guests) ? req.body.guests.slice(0, 2000) : []
    const list = input.map((g) => ({ name: text(g?.name, 80), side: side(g?.side), note: text(g?.note, 120) })).filter((g) => g.name)
    if (!list.length) return bad(res, "Chưa có tên khách nào")
    res.status(201).json({ added: await store.addGuests(list) })
  } catch (e) {
    next(e)
  }
})

app.patch("/api/admin/guests/:id", requireAdmin, async (req, res, next) => {
  try {
    const patch = {}
    if (typeof req.body?.sent === "boolean") patch.sent = req.body.sent
    if (typeof req.body?.note === "string") patch.note = text(req.body.note, 120)
    const g = await store.updateGuest(req.params.id, patch)
    g ? res.json(g) : res.status(404).json({ error: "Không tìm thấy khách" })
  } catch (e) {
    next(e)
  }
})

app.delete("/api/admin/guests/:id", requireAdmin, async (req, res, next) => {
  try {
    ;(await store.deleteGuest(req.params.id)) ? res.sendStatus(204) : res.status(404).json({ error: "Không tìm thấy khách" })
  } catch (e) {
    next(e)
  }
})

app.use("/api", (_req, res) => res.status(404).json({ error: "Không có API này" }))

/* ---------- Trang thiệp (dist/) ---------- */
if (existsSync(DIST)) {
  app.use(express.static(DIST, { index: false, maxAge: "7d", setHeaders: (res, p) => p.endsWith(".html") && res.setHeader("Cache-Control", "no-cache") }))
  // file tĩnh không tồn tại (vd. /assets/admin-<mã cũ>.js sau khi deploy bản mới) => 404 thật,
  // KHÔNG trả index.html (trình duyệt nhận HTML thay cho JS => lỗi nạp module => trang trắng)
  app.get(["/assets/*", "/fonts/*", /\.[a-z0-9]{2,5}$/i], (_req, res) => res.status(404).type("text/plain").send("Not found"))
  // mọi đường dẫn khác (/qd-td, /td-qd, /admin/...) => trả về index.html để React xử lý,
  // kèm thẻ xem trước (Zalo / Messenger) riêng cho từng thiệp & tên khách trên link — xem server/preview.js
  const indexHtml = readFileSync(join(DIST, "index.html"), "utf8")
  app.get("*", (req, res) => res.set("Cache-Control", "no-cache").type("html").send(renderIndex(indexHtml, req)))
} else {
  console.warn("[server] Chưa có thư mục dist/ — hãy chạy `npm run build` (khi dev thì dùng `npm run dev`)")
}

/* ---------- Lỗi ---------- */
app.use((err, _req, res, _next) => {
  // dữ liệu gửi lên quá lớn / sai định dạng JSON => báo rõ thay vì lỗi 500
  if (err?.type === "entity.too.large") return res.status(413).json({ error: "Dữ liệu gửi lên quá lớn" })
  if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Dữ liệu gửi lên không hợp lệ" })
  console.error(err)
  res.status(500).json({ error: "Có lỗi xảy ra, vui lòng thử lại" })
})

app.listen(PORT, () => console.log(`[server] Đang chạy tại http://localhost:${PORT}`))
