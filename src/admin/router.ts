/** Chuyển trang trong khu /admin mà không tải lại trang (dùng History API). */
import { useEffect, useState } from "react"

export const ADMIN_BASE = "/admin"

const current = () => window.location.pathname.replace(/\/+$/, "") || "/"

export const navigate = (to: string, replace = false) => {
  if (to === current()) return
  window.history[replace ? "replaceState" : "pushState"](null, "", to)
  window.dispatchEvent(new Event("admin-navigate"))
}

/** Đường dẫn hiện tại, tự cập nhật khi chuyển trang / bấm nút Back-Forward */
export const useAdminPath = () => {
  const [path, setPath] = useState(current)
  useEffect(() => {
    const update = () => setPath(current())
    window.addEventListener("popstate", update)
    window.addEventListener("admin-navigate", update)
    return () => {
      window.removeEventListener("popstate", update)
      window.removeEventListener("admin-navigate", update)
    }
  }, [])
  return path
}
