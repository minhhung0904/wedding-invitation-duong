import React, { Suspense } from "react"
import ReactDOM from "react-dom/client"
import "./App.scss" // style chung nạp trước để style của component ghi đè được
import App from "./App"
import { INV } from "./invitation"
import { lazyRetry, LoadErrorBoundary } from "./lazyRetry"

// /admin => trang quản trị (đăng nhập → lấy link thiệp cho khách); tải riêng, không làm nặng thiệp
const isAdmin = /^\/admin(\/|$)/i.test(window.location.pathname)
// lazyRetry: sau khi deploy bản mới mà trình duyệt còn giữ bản cũ => tự tải lại trang thay vì trắng trang
const Admin = lazyRetry(() => import("./admin"))

if (!isAdmin) document.title = INV.title // "QD ❤ TD" (nhà trai) / "TD ❤ QD" (nhà gái)

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    {isAdmin ? (
      <LoadErrorBoundary>
        <Suspense fallback={null}>
          <Admin />
        </Suspense>
      </LoadErrorBoundary>
    ) : (
      <App />
    )}
  </React.StrictMode>,
)
