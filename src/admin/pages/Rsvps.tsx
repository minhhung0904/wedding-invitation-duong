import { useCallback, useEffect, useMemo, useState } from "react"
import { guestLink } from "../../guests"
import type { Side } from "../../invitation"
import { SITE_URL } from "../../env"
import { adminFetch } from "../auth"
import { askConfirm } from "../dialog"
import { Pager, usePaged } from "../Pager"
import { exportExcel, fmtDate, normalize, SIDE_LABEL, type AdminRsvp } from "../shared"

/** /admin/xac-nhan — thống kê & danh sách xác nhận tham dự */
export const Rsvps = ({ notify }: { notify: (m: string) => void }) => {
  const [list, setList] = useState<AdminRsvp[] | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [side, setSide] = useState<"all" | Side>("all")
  const [attend, setAttend] = useState<"all" | "yes" | "no">("all")
  const [query, setQuery] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setList(await adminFetch<AdminRsvp[]>("/rsvps"))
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
    return all.filter((r) => (side === "all" || r.side === side) && (attend === "all" || r.attend === attend) && (!q || normalize(`${r.name} ${r.invitee}`).includes(q)))
  }, [all, side, attend, query])
  const paged = usePaged(shown, `${side}|${attend}|${query}`)

  // thống kê theo bộ lọc nhà trai / nhà gái đang chọn
  const scope = side === "all" ? all : all.filter((r) => r.side === side)
  const yes = scope.filter((r) => r.attend === "yes")
  const stats = {
    total: scope.length,
    yes: yes.length,
    people: yes.reduce((s, r) => s + r.guests, 0),
    no: scope.length - yes.length,
  }

  // link thiệp mà khách đã mở để hồi âm (link chung => không có ?khach=)
  const linkOf = (r: AdminRsvp) => (r.invitee ? guestLink(SITE_URL, r.side, r.invitee) : guestLink(SITE_URL, r.side, "").replace(/\?.*$/, ""))

  const remove = async (r: AdminRsvp) => {
    const ok = await askConfirm({
      title: "Xoá xác nhận tham dự?",
      message: (
        <>
          <b>{r.name}</b> · {r.attend === "yes" ? `Tham dự, ${r.guests} người` : "Không tham dự"} · {SIDE_LABEL[r.side]}
          <br />
          Xoá rồi sẽ không khôi phục được.
        </>
      ),
      confirmText: "Xoá xác nhận",
      danger: true,
    })
    if (!ok) return
    try {
      await adminFetch(`/rsvps/${r.id}`, { method: "DELETE" })
      setList((l) => l?.filter((x) => x.id !== r.id) ?? null)
      notify("Đã xoá xác nhận")
    } catch (e) {
      notify(e instanceof Error ? e.message : "Không xoá được")
    }
  }

  const download = () =>
    exportExcel(
      "xac-nhan-tham-du.xlsx",
      ["STT", "Họ tên", "Hồi âm từ link của", "Thiệp", "Tham dự", "Số người", "Cập nhật lúc", "Link thiệp"],
      shown.map((r, i) => [
        i + 1,
        r.name,
        r.invitee || "Link chung",
        SIDE_LABEL[r.side],
        r.attend === "yes" ? "Có" : "Không",
        r.guests,
        fmtDate(r.updatedAt),
        linkOf(r),
      ]),
      [6, 26, 28, 12, 10, 10, 18, 60],
    )

  return (
    <>
      <div className="ad-stats">
        <div className="ad-stat">
          <b>{stats.total}</b>
          <span>Lượt xác nhận</span>
        </div>
        <div className="ad-stat accent">
          <b>{stats.people}</b>
          <span>Người sẽ tham dự</span>
          <small>từ {stats.yes} xác nhận “Có”</small>
        </div>
        <div className="ad-stat">
          <b>{stats.no}</b>
          <span>Không tham dự</span>
        </div>
      </div>

      <section className="ad-card">
        <div className="ad-filters">
          <div className="ad-tabs">
            {(["all", "nha-trai", "nha-gai"] as const).map((s) => (
              <button key={s} className={side === s ? "active" : ""} onClick={() => setSide(s)}>
                {s === "all" ? "Tất cả" : SIDE_LABEL[s]}
              </button>
            ))}
          </div>
          <div className="ad-tabs">
            {(
              [
                ["all", "Tất cả"],
                ["yes", "Tham dự"],
                ["no", "Không tham dự"],
              ] as const
            ).map(([v, label]) => (
              <button key={v} className={attend === v ? "active" : ""} onClick={() => setAttend(v)}>
                {label}
              </button>
            ))}
          </div>
          <input className="ad-input ad-search" placeholder="Tìm theo tên hoặc tên trên link…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="ad-row-actions ad-filters-actions">
            <button className="ad-btn small" onClick={load} disabled={loading}>
              {loading ? "Đang tải…" : "Tải lại"}
            </button>
            <button className="ad-btn small" onClick={download} disabled={!shown.length}>
              Tải Excel
            </button>
          </div>
        </div>

        {error ? (
          <p className="ad-error">{error}</p>
        ) : list === null ? (
          <p className="ad-empty">Đang tải…</p>
        ) : shown.length === 0 ? (
          <p className="ad-empty">{all.length ? "Không có xác nhận phù hợp." : "Chưa có ai xác nhận tham dự."}</p>
        ) : (
          <div className="ad-table-wrap">
            <table className="ad-table ad-rsvp-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Họ tên</th>
                  <th>Từ link của</th>
                  <th>Thiệp</th>
                  <th>Tham dự</th>
                  <th>Số người</th>
                  <th>Cập nhật lúc</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {paged.items.map((r, i) => (
                  <tr key={r.id}>
                    <td className="ad-td-no">{paged.offset + i + 1}</td>
                    <td className="ad-td-name">{r.name}</td>
                    <td className="ad-td-invitee">
                      {r.invitee ? (
                        <a href={linkOf(r)} target="_blank" rel="noreferrer" title="Mở link thiệp khách đã dùng để hồi âm">
                          {r.invitee}
                        </a>
                      ) : (
                        <span className="ad-muted" title="Khách mở link không có tên">
                          Link chung
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`ad-badge ${r.side}`}>{SIDE_LABEL[r.side]}</span>
                    </td>
                    <td>
                      <span className={`ad-attend ${r.attend}`}>{r.attend === "yes" ? "Có" : "Không"}</span>
                    </td>
                    <td className="ad-td-guests">{r.attend === "yes" ? `${r.guests} người` : "—"}</td>
                    <td className="ad-td-time">{fmtDate(r.updatedAt)}</td>
                    <td>
                      <button className="ad-btn small ghost" onClick={() => remove(r)}>
                        Xoá
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!error && <Pager paged={paged} />}
      </section>
    </>
  )
}
