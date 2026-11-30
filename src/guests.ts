/**
 * Khách mời & link thiệp riêng cho từng khách.
 * Link dạng: <tên miền>/qd-td?khach=Tên (thiệp nhà trai) hoặc /td-qd?khach=Tên (thiệp nhà gái)
 */
import { PATHS, type Side } from "./invitation"

export const GUEST_PARAM = "khach"

/** Chuẩn hoá tên khách: bỏ khoảng trắng thừa, giữ nguyên cách viết hoa/thường khi nhập */
export const formatGuestName = (name: string) => name.trim().replace(/\s+/g, " ")

/** Tên khách trên link thiệp đang mở (?khach=...); "" nếu mở link chung */
export const guestFromLink = () => {
  try {
    const p = new URLSearchParams(window.location.search)
    return formatGuestName(p.get(GUEST_PARAM) || p.get("name") || "")
  } catch {
    return ""
  }
}

export const guestLink = (base: string, side: Side, name: string) =>
  `${base.replace(/\/+$/, "")}${PATHS[side]}?${GUEST_PARAM}=${encodeURIComponent(name.trim())}`
