/**
 * Thẻ xem trước khi gửi link qua Zalo / Messenger / Facebook (og:title, og:description, og:image…).
 * Các ứng dụng này KHÔNG chạy JavaScript của trang, chỉ đọc HTML server trả về
 * => server điền thẻ riêng cho từng đường dẫn và tên khách trên link (?khach=...).
 *
 *   /qd-td (và /)        Quang Dương ❤ Thuỳ Dương
 *   /td-qd               Thuỳ Dương ❤ Quang Dương
 *   ...?khach=Anh Nam    "Trân trọng kính mời Anh Nam đến dự lễ thành hôn ..."
 *
 * Tên & ngày cưới: giữ khớp với src/const.ts.
 */
const GROOM = "Quang Dương"
const BRIDE = "Thuỳ Dương"
const DATE = "20.12.2026"
const WEEKDAY = "Chủ Nhật"
const IMAGE = "/preview_image.jpg"

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])

/** Tên khách trên link: bỏ khoảng trắng thừa, giới hạn độ dài */
const guestName = (q) => (typeof q === "string" ? q.trim().replace(/\s+/g, " ").slice(0, 80) : "")

/** Tên miền gốc cho link tuyệt đối (Facebook cần og:image / og:url đầy đủ) */
const origin = (req) => (process.env.VITE_SITE_URL || "").trim().replace(/\/+$/, "") || `${req.protocol}://${req.get("host")}`

export const previewFor = (req) => {
  const path = req.path.replace(/\/+$/, "") || "/"
  const isBride = /^\/td-qd$/i.test(path)
  const isAdmin = /^\/admin(\/|$)/i.test(path)
  const [first, second] = isBride ? [BRIDE, GROOM] : [GROOM, BRIDE]
  const guest = guestName(req.query.khach ?? req.query.name)
  const base = origin(req)

  const title = isAdmin ? "Quản trị thiệp cưới" : `${first} ❤ ${second} · ${DATE}`
  const invite = `Trân trọng kính mời ${guest || "bạn"} đến dự lễ thành hôn của ${first} & ${second} - ${WEEKDAY}, ${DATE}`
  const ogDesc = guest ? invite : "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi."
  const url = `${base}${req.originalUrl.split("#")[0]}`

  return { title, description: invite, ogTitle: title, ogDesc, image: `${base}${IMAGE}`, url, isAdmin }
}

/** Thay các thẻ trong index.html bằng nội dung của đường dẫn đang mở */
export const renderIndex = (html, req) => {
  const p = previewFor(req)
  const tags = [
    `<meta name="description" content="${esc(p.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(`${GROOM} ❤ ${BRIDE}`)}" />`,
    `<meta property="og:title" content="${esc(p.ogTitle)}" />`,
    `<meta property="og:description" content="${esc(p.ogDesc)}" />`,
    `<meta property="og:url" content="${esc(p.url)}" />`,
    `<meta property="og:image" content="${esc(p.image)}" />`,
    `<meta property="og:image:width" content="911" />`,
    `<meta property="og:image:height" content="1408" />`,
    `<meta property="og:locale" content="vi_VN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(p.ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(p.ogDesc)}" />`,
    `<meta name="twitter:image" content="${esc(p.image)}" />`,
  ]
  return html
    .replace(/[ \t]*<meta\s+(?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\s*\n?/g, "")
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(p.isAdmin ? p.title : p.ogTitle)}</title>\n    ${tags.join("\n    ")}`)
}
