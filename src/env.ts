/**
 * Biến môi trường của frontend (đặt trong file .env hoặc trên nơi deploy):
 *  VITE_SITE_URL  Tên miền của thiệp, dùng để tạo link gửi khách ở /admin (vd: https://thiep-cuoi.onrender.com).
 *                 Bỏ trống => dùng tên miền đang mở trang.
 *  VITE_API_URL   Địa chỉ backend, chỉ cần khi backend chạy ở tên miền KHÁC thiệp.
 *                 Bỏ trống => gọi /api trên cùng tên miền (khi deploy chung 1 dịch vụ, hoặc khi chạy `npm run dev`).
 */
const trimSlash = (s: string) => s.trim().replace(/\/+$/, "")

export const SITE_URL: string = trimSlash(import.meta.env.VITE_SITE_URL ?? "") || window.location.origin
export const API_URL: string = `${trimSlash(import.meta.env.VITE_API_URL ?? "")}/api`
