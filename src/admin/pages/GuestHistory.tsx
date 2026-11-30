import { useCallback, useEffect, useMemo, useState } from "react"
import { guestLink } from "../../guests"
import type { Side } from "../../invitation"
import { adminFetch } from "../auth"
import { askConfirm, askText } from "../dialog"
import { Pager, usePaged } from "../Pager"
import { exportExcel, fmtDate, GUESTS_CHANGED, inviteMessage, normalize, SIDE_LABEL, type AdminGuest } from "../shared"
import { copyText } from "../utils"

/** Lịch sử link thiệp đã tạo — đánh dấu đã gửi / chưa gửi cho từng khách (lưu trên máy chủ) */
export const GuestHistory = ({ base, notify }: { base: string; notify: (m: string) => void }) => {
  const [list, setList] = useState<AdminGuest[] | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [side, setSide] = useState<"all" | Side>("all")
  const [status, setStatus] = useState<"all" | "sent" | "unsent">("all")
  const [query, setQuery] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setList(await adminFetch<AdminGuest[]>("/guests"))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải được lịch sử")
    } finally {
      setLoading(false)
    }
  }, [])

  // tải lần đầu + tải lại mỗi khi có khách mới được lưu (từ ô "Một khách" / "Nhập hàng loạt")
  useEffect(() => {
    load()
    window.addEventListener(GUESTS_CHANGED, load)
    return () => window.removeEventListener(GUESTS_CHANGED, load)
  }, [load])

  const all = list ?? []
  const shown = useMemo(() => {
    const q = normalize(query.trim())
    return all.filter(
      (g) => (side === "all" || g.side === side) && (status === "all" || (status === "sent" ? g.sent : !g.sent)) && (!q || normalize(`${g.name} ${g.note}`).includes(q)),
    )
  }, [all, side, status, query])
  const paged = usePaged(shown, `${side}|${status}|${query}`)

  const scope = side === "all" ? all : all.filter((g) => g.side === side)
  const stats = { total: scope.length, sent: scope.filter((g) => g.sent).length }

  const linkOf = (g: AdminGuest) => guestLink(base, g.side, g.name)

  const setSent = async (g: AdminGuest, sent: boolean) => {
    // cập nhật ngay trên giao diện, lỗi thì trả lại như cũ
    setList((l) => l?.map((x) => (x.id === g.id ? { ...x, sent, sentAt: sent ? new Date().toISOString() : null } : x)) ?? null)
    try {
      const updated = await adminFetch<AdminGuest>(`/guests/${g.id}`, { method: "PATCH", body: JSON.stringify({ sent }) })
      setList((l) => l?.map((x) => (x.id === g.id ? updated : x)) ?? null)
    } catch (e) {
      setList((l) => l?.map((x) => (x.id === g.id ? g : x)) ?? null)
      notify(e instanceof Error ? e.message : "Không cập nhật được")
    }
  }

  const editNote = async (g: AdminGuest) => {
    const v = await askText({
      title: "Ghi chú",
      message: (
        <>
          Ghi chú cho <b>{g.name}</b> ({SIDE_LABEL[g.side]}) — để phân biệt khách trùng tên.
        </>
      ),
      value: g.note,
      placeholder: "Vd: bạn đại học, đồng nghiệp, hàng xóm…",
      maxLength: 120,
      confirmText: "Lưu ghi chú",
    })
    if (v === null) return
    const note = v.trim().replace(/\s+/g, " ").slice(0, 120)
    if (note === g.note) return
    try {
      const updated = await adminFetch<AdminGuest>(`/guests/${g.id}`, { method: "PATCH", body: JSON.stringify({ note }) })
      setList((l) => l?.map((x) => (x.id === g.id ? updated : x)) ?? null)
      notify("Đã lưu ghi chú")
    } catch (e) {
      notify(e instanceof Error ? e.message : "Không lưu được ghi chú")
    }
  }

  // tên xuất hiện nhiều lần (cùng thiệp) => gắn nhãn "trùng tên" để dễ nhận ra
  const dupCount = useMemo(() => {
    const count = new Map<string, number>()
    for (const g of all) {
      const k = `${g.side}|${normalize(g.name)}`
      count.set(k, (count.get(k) ?? 0) + 1)
    }
    return count
  }, [all])
  const isDup = (g: AdminGuest) => (dupCount.get(`${g.side}|${normalize(g.name)}`) ?? 0) > 1

  const remove = async (g: AdminGuest) => {
    const ok = await askConfirm({
      title: "Xoá khách khỏi lịch sử?",
      message: (
        <>
          <b>{g.name}</b>
          {g.note ? ` (${g.note})` : ""} · {SIDE_LABEL[g.side]}
          <br />
          Link thiệp đã gửi cho khách vẫn mở được bình thường, chỉ xoá dòng này khỏi danh sách theo dõi.
        </>
      ),
      confirmText: "Xoá khỏi lịch sử",
      danger: true,
    })
    if (!ok) return
    try {
      await adminFetch(`/guests/${g.id}`, { method: "DELETE" })
      setList((l) => l?.filter((x) => x.id !== g.id) ?? null)
      notify("Đã xoá khỏi lịch sử")
    } catch (e) {
      notify(e instanceof Error ? e.message : "Không xoá được")
    }
  }

  const copy = async (text: string, msg: string) => notify((await copyText(text)) ? msg : "Không sao chép được")

  const download = () =>
    exportExcel(
      "lich-su-link-thiep.xlsx",
      ["STT", "Tên khách", "Ghi chú", "Thiệp", "Trạng thái", "Gửi lúc", "Link thiệp", "Lời mời"],
      shown.map((g, i) => [
        i + 1,
        g.name,
        g.note,
        SIDE_LABEL[g.side],
        g.sent ? "Đã gửi" : "Chưa gửi",
        g.sentAt ? fmtDate(g.sentAt) : "",
        linkOf(g),
        inviteMessage(g.name, g.side, linkOf(g)),
      ]),
      [6, 30, 24, 12, 12, 18, 60, 80],
    )

  return (
    <section className="qt-card qt-history">
      <div className="qt-history-head">
        <h3 className="qt-sub">Lịch sử link thiệp</h3>
        <div className="qt-history-stats">
          <span>
            <b>{stats.total}</b> khách
          </span>
          <span className="sent">
            <b>{stats.sent}</b> đã gửi
          </span>
          <span className="unsent">
            <b>{stats.total - stats.sent}</b> chưa gửi
          </span>
        </div>
      </div>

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
              ["unsent", "Chưa gửi"],
              ["sent", "Đã gửi"],
            ] as const
          ).map(([v, label]) => (
            <button key={v} className={status === v ? "active" : ""} onClick={() => setStatus(v)}>
              {label}
            </button>
          ))}
        </div>
        <input className="qt-input qt-search" placeholder="Tìm theo tên hoặc ghi chú…" value={query} onChange={(e) => setQuery(e.target.value)} />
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
        <p className="qt-empty">{all.length ? "Không có khách phù hợp." : "Chưa có khách nào. Sao chép link ở ô “Một khách” hoặc lưu danh sách từ Excel để bắt đầu."}</p>
      ) : (
        <div className="qt-table-wrap">
          <table className="qt-table qt-history-table">
            <thead>
              <tr>
                <th>Đã gửi</th>
                <th>Tên khách</th>
                <th>Ghi chú</th>
                <th>Thiệp</th>
                <th>Link</th>
                <th>Gửi lúc</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {paged.items.map((g) => {
                const link = linkOf(g)
                return (
                  <tr key={g.id} className={g.sent ? "is-sent" : ""}>
                    <td className="qt-td-check">
                      <label className="qt-check" title={g.sent ? "Bỏ đánh dấu đã gửi" : "Đánh dấu đã gửi"}>
                        <input type="checkbox" checked={g.sent} onChange={(e) => setSent(g, e.target.checked)} />
                        <span aria-hidden="true" />
                        <em>{g.sent ? "Đã gửi" : "Chưa gửi"}</em>
                      </label>
                    </td>
                    <td className="qt-td-name">
                      {g.name}
                      {isDup(g) && (
                        <span className="qt-dup" title="Có khách khác cùng tên — xem ghi chú để phân biệt">
                          trùng tên
                        </span>
                      )}
                    </td>
                    <td className="qt-td-note">
                      <button className={`qt-note-btn${g.note ? "" : " empty"}`} onClick={() => editNote(g)} title="Bấm để sửa ghi chú">
                        {g.note || "+ Ghi chú"}
                      </button>
                    </td>
                    <td>
                      <span className={`qt-badge ${g.side}`}>{SIDE_LABEL[g.side]}</span>
                    </td>
                    <td className="qt-td-link">
                      <a href={link} target="_blank" rel="noreferrer">
                        {link}
                      </a>
                    </td>
                    <td className="qt-td-time">{g.sentAt ? fmtDate(g.sentAt) : "—"}</td>
                    <td>
                      <div className="qt-row-actions qt-history-actions">
                        <button className="qt-btn small" onClick={() => copy(link, `Đã sao chép link của ${g.name}`)}>
                          Sao chép link
                        </button>
                        <button className="qt-btn small" onClick={() => copy(inviteMessage(g.name, g.side, link), `Đã sao chép lời mời cho ${g.name}`)}>
                          Lời mời
                        </button>
                        <button className="qt-btn small ghost" onClick={() => remove(g)} aria-label={`Xoá ${g.name}`}>
                          Xoá
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {!error && <Pager paged={paged} />}
    </section>
  )
}
