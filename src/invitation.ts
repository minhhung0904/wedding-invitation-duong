/**
 * Hai phiên bản thiệp theo đường dẫn:
 *   /qd-td (và /)  → thiệp nhà trai: giữ nguyên thiệp gốc
 *   /td-qd         → thiệp nhà gái: cô dâu & nhà gái đứng trước, tiệc chung vui tại tư gia nhà gái
 */
import {
  BRIDE_FAMILY,
  BRIDE_HOME_ADDRESS,
  BRIDE_HOME_MAP_URL,
  BRIDE_NAME,
  BRIDE_PARTY_TIME,
  EVENTS,
  GROOM_FAMILY,
  GROOM_NAME,
} from "./const"

export type Side = "nha-trai" | "nha-gai"

/** Đường dẫn của từng thiệp */
export const PATHS: Record<Side, string> = { "nha-trai": "/qd-td", "nha-gai": "/td-qd" }

const detectSide = (): Side => (/^\/td-qd\/?$/i.test(window.location.pathname) ? "nha-gai" : "nha-trai")

export const SIDE: Side = detectSide()
const isBrideSide = SIDE === "nha-gai"

const groomFamily = { label: "nhà trai", parents: GROOM_FAMILY }
const brideFamily = { label: "nhà gái", parents: BRIDE_FAMILY }
const groom = { title: "Chú rể", name: GROOM_NAME }
const bride = { title: "Cô dâu", name: BRIDE_NAME }

export const INV = {
  side: SIDE,
  /** Tên đứng trước / đứng sau */
  firstName: isBrideSide ? BRIDE_NAME : GROOM_NAME,
  secondName: isBrideSide ? GROOM_NAME : BRIDE_NAME,
  /** Cột trái / cột phải của phần gia đình */
  families: isBrideSide ? [brideFamily, groomFamily] : [groomFamily, brideFamily],
  /** Nhãn trên 2 ảnh ở phần Love Story (ảnh trên / ảnh dưới) */
  people: isBrideSide ? [bride, groom] : [groom, bride],
  /** Sự kiện: thiệp nhà gái đổi giờ và nơi tổ chức "Bữa tiệc chung vui" */
  events: isBrideSide
    ? EVENTS.map((ev, i) =>
        i === 0 ? { ...ev, ...BRIDE_PARTY_TIME, place: "tại tư gia nhà gái", address: BRIDE_HOME_ADDRESS, mapUrl: BRIDE_HOME_MAP_URL } : ev,
      )
    : EVENTS,
  /** Tên trên tab trình duyệt */
  title: isBrideSide ? "TD ❤ QD" : "QD ❤ TD",
}
