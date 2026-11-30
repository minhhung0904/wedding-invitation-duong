import { useCallback, useEffect, useMemo, useState } from "react"
import type { Side } from "../../invitation"
import { adminFetch } from "../auth"
import { askConfirm } from "../dialog"
import { Pager, usePaged } from "../Pager"
import { exportExcel, fmtDate, normalize, SIDE_LABEL, type AdminWish } from "../shared"

/** /admin/loi-chuc — xem, ẩn/hiện, xoá lời chúc của khách */
export const Wishes = ({ notify }: { notify: (m: string) => void }) => {
  const [list, setList] = useState<AdminWish[] | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [side, setSide] = useState<"all" | Side>("all")
  const [status, setStatus] = useState<"all" | "shown" | "hidden">("all")
  const [query, setQuery] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setList(await adminFetch<AdminWish[]>("/wishes"))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải được dữ liệu")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const all = list ?? []
  const shown = useMemo(() => {
    const q = normalize(query.trim())
    return all.filter(
      (w) =>
        (side === "all" || w.side === side) &&
        (status === "all" || (status === "hidden" ? w.hidden : !w.hidden)) &&
        (!q || normalize(`${w.name} ${w.message}`).includes(q)),
    )
  }, [all, side, status, query])
  const paged = usePaged(shown, `${side}|${status}|${query}`)

  const stats = {
    total: all.length,
    visible: all.filter((w) => !w.hidden).length,
    hidden: all.filter((w) => w.hidden).length,
  }

  const toggleHidden = async (w: AdminWish) => {
    try {
      const updated = await adminFetch<AdminWish>(`/wishes/${w.id}`, { method: "PATCH", body: JSON.stringify({ hidden: !w.hidden }) })
      setList((l) => l?.map((x) => (x.id === w.id ? updated : x)) ?? null)
      notify(updated.hidden ? "Đã ẩn lời chúc khỏi thiệp" : "Lời chúc đã hiện lại trên thiệp")
    } catch (e) {
      notify(e instanceof Error ? e.message : "Không cập nhật được")
    }
  }

  const remove = async (w: AdminWish) => {
    const ok = await askConfirm({
      title: "Xoá vĩnh viễn lời chúc?",
      message: (
        <>
          Lời chúc của <b>{w.name}</b>:
          <q className="qt-dialog-quote">{w.message.length > 160 ? `${w.message.slice(0, 160)}…` : w.message}</q>
          Muốn chỉ ẩn khỏi thiệp (vẫn giữ lại) thì dùng nút “Ẩn khỏi thiệp”.
        </>
      ),
      confirmText: "Xoá vĩnh viễn",
      danger: true,
    })
    if (!ok) return
    try {
      await adminFetch(`/wishes/${w.id}`, { method: "DELETE" })
      setList((l) => l?.filter((x) => x.id !== w.id) ?? null)
      notify("Đã xoá lời chúc")
    } catch (e) {
      notify(e instanceof Error ? e.message : "Không xoá được")
    }
  }

  const download = () =>
    exportExcel(
      "loi-chuc.xlsx",
      ["STT", "Tên", "Lời chúc", "Thiệp", "Trạng thái", "Thời gian"],
      shown.map((w, i) => [i + 1, w.name, w.message, SIDE_LABEL[w.side], w.hidden ? "Đã ẩn" : "Đang hiện", fmtDate(w.createdAt)]),
      [6, 24, 70, 12, 12, 18],
    )

  return (
    <>
      <div className="qt-stats">
        <div className="qt-stat">
          <b>{stats.total}</b>
          <span>Tổng lời chúc</span>
        </div>
        <div className="qt-stat">
          <b>{stats.visible}</b>
          <span>Đang hiện trên thiệp</span>
        </div>
        <div className="qt-stat">
          <b>{stats.hidden}</b>
          <span>Đã ẩn</span>
        </div>
      </div>

      <section className="qt-card">
        <div className="qt-filters">
          <div className="qt-tabs">
            {(["all", "nha-trai", "nha-gai"] as const).map((s) => (
              <button key={s} className={side === s ? "active" : ""} onClick={() => setSide(s)}>
                {s === "all" ? "Tất cả" : SIDE_LABEL[s]}
              </button>
            ))}
          </div>
          <div className="qt-tabs">
            {(
              [
                ["all", "Mọi trạng thái"],
                ["shown", "Đang hiện"],
                ["hidden", "Đã ẩn"],
              ] as const
            ).map(([v, label]) => (
              <button key={v} className={status === v ? "active" : ""} onClick={() => setStatus(v)}>
                {label}
              </button>
            ))}
          </div>
          <input className="qt-input qt-search" placeholder="Tìm theo tên hoặc nội dung…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="qt-row-actions qt-filters-actions">
            <button className="qt-btn small" onClick={load} disabled={loading}>
              {loading ? "Đang tải…" : "Tải lại"}
            </button>
            <button className="qt-btn small" onClick={download} disabled={!shown.length}>
              Tải Excel
            </button>
          </div>
        </div>

        {error ? (
          <p className="qt-error">{error}</p>
        ) : list === null ? (
          <p className="qt-empty">Đang tải…</p>
        ) : shown.length === 0 ? (
          <p className="qt-empty">{all.length ? "Không có lời chúc phù hợp." : "Chưa có lời chúc nào."}</p>
        ) : (
          <ul className="qt-wishes">
            {paged.items.map((w) => (
              <li key={w.id} className={w.hidden ? "is-hidden" : ""}>
                <div className="qt-wish-head">
                  <b>{w.name}</b>
                  <span className={`qt-badge ${w.side}`}>{SIDE_LABEL[w.side]}</span>
                  {w.hidden && <span className="qt-badge muted">Đã ẩn</span>}
                  <time>{fmtDate(w.createdAt)}</time>
                </div>
                <p className="qt-wish-msg">{w.message}</p>
                <div className="qt-row-actions">
                  <button className="qt-btn small" onClick={() => toggleHidden(w)}>
                    {w.hidden ? "Hiện lại" : "Ẩn khỏi thiệp"}
                  </button>
                  <button className="qt-btn small danger" onClick={() => remove(w)}>
                    Xoá
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {!error && <Pager paged={paged} />}
      </section>
    </>
  )
}
