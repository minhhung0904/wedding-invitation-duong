/** Kiểu dữ liệu & hàm dùng chung cho các trang quản trị */
import { BRIDE_NAME, GROOM_NAME, WEDDING_DATE_TEXT } from "../const"
import type { Side } from "../invitation"
import { adminFetch } from "./auth"

export type AdminWish = { id: string; name: string; message: string; side: Side; hidden: boolean; createdAt: string }
export type AdminRsvp = {
  id: string
  name: string
  attend: "yes" | "no"
  guests: number
  side: Side
  /** tên khách trên link thiệp đã mở để hồi âm; "" = link chung (không có tên) */
  invitee: string
  createdAt: string
  updatedAt: string
}
/** Một dòng trong lịch sử link thiệp */
export type AdminGuest = { id: string; name: string; side: Side; note: string; sent: boolean; sentAt: string | null; createdAt: string }

/** Sự kiện báo lịch sử link thiệp vừa thay đổi => khối "Lịch sử link thiệp" tải lại */
export const GUESTS_CHANGED = "admin-guests-changed"

/** Lưu khách vào lịch sử link thiệp (trùng tên vẫn lưu — phân biệt bằng ghi chú). Trả về số khách đã lưu */
export const saveGuests = async (list: { name: string; side: Side; note?: string }[]) => {
  const r = await adminFetch<{ added: number }>("/guests", { method: "POST", body: JSON.stringify({ guests: list }) })
  window.dispatchEvent(new Event(GUESTS_CHANGED))
  return r
}

const COUPLE: Record<Side, string> = {
  "nha-trai": `${GROOM_NAME} & ${BRIDE_NAME}`,
  "nha-gai": `${BRIDE_NAME} & ${GROOM_NAME}`,
}

/** Câu mời gửi kèm link thiệp */
export const inviteMessage = (name: string, side: Side, link: string) =>
  `Trân trọng kính mời ${name} đến chung vui cùng gia đình chúng tôi trong ngày cưới của ${COUPLE[side]} (${WEDDING_DATE_TEXT}).\nThiệp mời: ${link}`

export const SIDE_LABEL: Record<Side, string> = { "nha-trai": "Nhà trai", "nha-gai": "Nhà gái" }

/** 28/11/2026 10:35 */
export const fmtDate = (iso: string) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const p = (n: number) => String(n).padStart(2, "0")
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`
}

/** Tìm kiếm không phân biệt hoa/thường & dấu tiếng Việt */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")

/** Xuất bảng ra file Excel (.xlsx) — thư viện chỉ tải khi bấm nút */
export const exportExcel = async (fileName: string, header: string[], rows: (string | number)[][], widths: number[]) => {
  const { default: writeXlsxFile } = await import("write-excel-file/browser")
  await writeXlsxFile([header.map((h) => ({ value: h, fontWeight: "bold" as const })), ...rows], {
    columns: widths.map((width) => ({ width })),
  }).toFile(fileName)
}
