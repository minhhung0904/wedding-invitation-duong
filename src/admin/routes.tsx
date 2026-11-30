import type { ReactNode } from "react"
import { LinkMaker } from "./pages/LinkMaker"
import { Rsvps } from "./pages/Rsvps"
import { Wishes } from "./pages/Wishes"
import { ADMIN_BASE } from "./router"

/**
 * Các trang con của khu quản trị. Thêm chức năng mới = thêm một phần tử vào mảng này
 * (trang đầu tiên là trang mở ra sau khi đăng nhập ở /admin).
 */
export type AdminRoute = {
  path: string
  label: string
  /** Mô tả ngắn hiện dưới tiêu đề trang */
  description?: string
  icon: ReactNode
  render: (ctx: { notify: (m: string) => void }) => ReactNode
}

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
)

export const ADMIN_ROUTES: AdminRoute[] = [
  {
    path: `${ADMIN_BASE}/link-thiep`,
    label: "Lấy link thiệp",
    description: "Nhập tên khách để tạo link thiệp riêng gửi cho khách.",
    icon: icon("M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1-1"),
    render: ({ notify }) => <LinkMaker notify={notify} />,
  },
  {
    path: `${ADMIN_BASE}/xac-nhan`,
    label: "Xác nhận tham dự",
    description: "Ai sẽ đến, đi bao nhiêu người — cập nhật theo khách gửi trên thiệp.",
    icon: icon("M4 12.5l5 5L20 6.5"),
    render: ({ notify }) => <Rsvps notify={notify} />,
  },
  {
    path: `${ADMIN_BASE}/loi-chuc`,
    label: "Lời chúc",
    description: "Lời chúc khách gửi. Lời chúc bị ẩn sẽ không hiện trên thiệp.",
    icon: icon("M4.5 5.5h15A1.5 1.5 0 0 1 21 7v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5v-3.5h-1A1.5 1.5 0 0 1 3 16V7a1.5 1.5 0 0 1 1.5-1.5z"),
    render: ({ notify }) => <Wishes notify={notify} />,
  },
]
