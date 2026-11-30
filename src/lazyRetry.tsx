import { Component, lazy, type ComponentType, type ReactNode } from "react"

/**
 * Nạp trang tải riêng (vd. /admin). Sau mỗi lần deploy, tên file JS đổi (admin-<mã>.js):
 * trình duyệt còn giữ bản cũ sẽ không tìm thấy file => tự tải lại trang 1 lần để lấy bản mới.
 */
const RELOAD_KEY = "chunk-reload-at"

export const lazyRetry = <T extends ComponentType>(load: () => Promise<{ default: T }>) =>
  lazy(async () => {
    try {
      const mod = await load()
      try {
        sessionStorage.removeItem(RELOAD_KEY)
      } catch {
        /* ignore */
      }
      return mod
    } catch (err) {
      let last = 0
      try {
        last = Number(sessionStorage.getItem(RELOAD_KEY)) || 0
      } catch {
        /* ignore */
      }
      // chưa tải lại trong 30 giây qua => tải lại trang (tránh vòng lặp tải lại mãi)
      if (Date.now() - last > 30_000) {
        try {
          sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
        } catch {
          /* ignore */
        }
        window.location.reload()
        return new Promise<never>(() => {}) // chờ trang tải lại
      }
      throw err
    }
  })

/** Lỗi khi hiển thị (kể cả không nạp được trang) => hiện thông báo + nút tải lại, thay vì trang trắng */
export class LoadErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(err: unknown) {
    console.error(err)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div
        role="alert"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#fffaf5",
          color: "#2d2522",
          fontFamily: '"Lora Regular", Georgia, serif',
          textAlign: "center",
        }}
      >
        <div>
          <p style={{ margin: "0 0 6px", fontSize: 18, color: "#430404" }}>Không tải được trang</p>
          <p style={{ margin: "0 0 18px", fontSize: 14, color: "#8a7468" }}>Có thể trang vừa được cập nhật hoặc mạng đang chập chờn.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: "10px 24px",
              border: "none",
              borderRadius: 999,
              background: "#430404",
              color: "#fff9f4",
              font: "inherit",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Tải lại
          </button>
        </div>
      </div>
    )
  }
}
