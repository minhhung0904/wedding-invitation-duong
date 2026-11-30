import { useState, type FormEvent } from "react"
import { login } from "./auth"

/** Form đăng nhập — hiện ở mọi đường dẫn /admin/... khi chưa đăng nhập */
export const Login = ({ onSuccess }: { onSuccess: () => void }) => {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    const err = await login(username, password)
    setBusy(false)
    if (err) {
      setError(err)
      setPassword("")
    } else onSuccess()
  }

  return (
    <form className="qt-card qt-login" onSubmit={submit}>
      <h2>Đăng nhập</h2>
      <label className="qt-label" htmlFor="qt-user">
        Tên đăng nhập
      </label>
      <input id="qt-user" className="qt-input" autoComplete="username" autoFocus value={username} onChange={(e) => setUsername(e.target.value)} />
      <label className="qt-label" htmlFor="qt-pass">
        Mật khẩu
      </label>
      <div className="qt-pw">
        <input
          id="qt-pass"
          className="qt-input"
          type={showPw ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="button" className="qt-link" onClick={() => setShowPw((v) => !v)}>
          {showPw ? "Ẩn" : "Hiện"}
        </button>
      </div>
      <p className="qt-error" role="alert">
        {error}
      </p>
      <button className="qt-btn primary" type="submit" disabled={busy || !username || !password}>
        {busy ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
    </form>
  )
}
