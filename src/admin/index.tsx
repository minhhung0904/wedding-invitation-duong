import { useEffect, useRef, useState } from "react"
import { BRIDE_NAME, GROOM_NAME, WEDDING_DATE_TEXT } from "../const"
import { isLoggedIn, logout as clearSession, UNAUTHORIZED_EVENT } from "./auth"
import { DialogHost } from "./dialog"
import { Login } from "./Login"
import { ADMIN_BASE, navigate, useAdminPath } from "./router"
import { ADMIN_ROUTES } from "./routes"
import "./index.scss"

/**
 * Khu quản trị /admin
 *   /admin             → đăng nhập, xong chuyển tới trang con đầu tiên
 *   /admin/link-thiep  → lấy link thiệp cho khách
 *   (thêm trang con trong ./routes.tsx)
 * Mọi đường dẫn /admin/... đều yêu cầu đăng nhập.
 */
export default function Admin() {
  const [authed, setAuthed] = useState(isLoggedIn)
  const [toast, setToast] = useState("")
  const path = useAdminPath()
  const route = ADMIN_ROUTES.find((r) => r.path === path)

  // /admin (sau khi đăng nhập) => chuyển tới trang con đầu tiên
  useEffect(() => {
    if (authed && (path === ADMIN_BASE || path === "/")) navigate(ADMIN_ROUTES[0].path, true)
  }, [authed, path])

  useEffect(() => {
    document.title = route ? `${route.label} · Quản trị thiệp` : "Quản trị thiệp cưới"
  }, [route])

  useEffect(() => {
    const meta = document.createElement("meta")
    meta.name = "robots"
    meta.content = "noindex, nofollow"
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  // thông báo mới huỷ hẹn giờ tắt của thông báo trước (tránh thông báo mới bị tắt sớm)
  const toastTimer = useRef(0)
  const notify = (m: string) => {
    setToast(m)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(""), 2200)
  }

  const logout = () => {
    clearSession()
    setAuthed(false)
    navigate(ADMIN_BASE, true)
  }

  // phiên hết hạn khi đang thao tác => quay về màn đăng nhập (giữ nguyên trang đang ở)
  useEffect(() => {
    const onExpired = () => {
      setAuthed(false)
      notify("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại")
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onExpired)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onExpired)
  }, [])

  if (!authed) {
    return (
      <div className="admin admin-guest">
        <header className="ad-head">
          <h1>Quản trị thiệp</h1>
          <p>
            {GROOM_NAME} &amp; {BRIDE_NAME} · {WEDDING_DATE_TEXT}
          </p>
        </header>
        <Login
          onSuccess={() => setAuthed(true)}
        />
        {toast && <div className="ad-toast">{toast}</div>}
      </div>
    )
  }

  return (
    <div className="admin admin-app">
      <aside className="ad-side">
        <div className="ad-brand">
          <b>Quản trị thiệp</b>
          <span>
            {GROOM_NAME} &amp; {BRIDE_NAME}
          </span>
        </div>
        <nav className="ad-nav">
          {ADMIN_ROUTES.map((r) => (
            <a
              key={r.path}
              href={r.path}
              className={r.path === path ? "active" : ""}
              onClick={(e) => {
                e.preventDefault()
                navigate(r.path)
              }}
            >
              {r.icon}
              {r.label}
            </a>
          ))}
        </nav>
        <button className="ad-logout" onClick={logout}>
          Đăng xuất
        </button>
      </aside>

      <main className="ad-main">
        {route ? (
          <>
            <div className="ad-page-head">
              <h2>{route.label}</h2>
              {route.description && <p>{route.description}</p>}
            </div>
            {route.render({ notify })}
          </>
        ) : path === ADMIN_BASE ? null : (
          <div className="ad-card ad-notfound">
            <h2>Không tìm thấy trang</h2>
            <p>
              Đường dẫn <code>{path}</code> không tồn tại.
            </p>
            <button className="ad-btn primary" onClick={() => navigate(ADMIN_ROUTES[0].path)}>
              Về trang {ADMIN_ROUTES[0].label}
            </button>
          </div>
        )}
      </main>

      {toast && <div className="ad-toast">{toast}</div>}
      <DialogHost />
    </div>
  )
}
