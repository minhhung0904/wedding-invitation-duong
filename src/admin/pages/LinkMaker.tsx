import { useRef, useState } from "react"
import { formatGuestName, guestLink } from "../../guests"
import { PATHS, type Side } from "../../invitation"
import { SITE_URL } from "../../env"
import { inviteMessage, saveGuests, SIDE_LABEL } from "../shared"
import { copyText } from "../utils"
import { GuestHistory } from "./GuestHistory"

/**
 * /admin/link-thiep
 *  - Nhập 1 tên khách → lấy link thiệp (sao chép là tự lưu vào lịch sử)
 *  - Nhập hàng loạt từ file Excel (.xlsx) / CSV → lấy link cho cả danh sách, lưu vào lịch sử, tải lại file Excel có link
 *  - Lịch sử link thiệp: đánh dấu đã gửi / chưa gửi
 */

type Guest = { name: string; side: Side; note: string }
type Row = Guest & { link: string }

/* ---------- Đọc file Excel / CSV ---------- */

const cellText = (v: unknown) => (v == null ? "" : String(v instanceof Date ? v.toLocaleDateString("vi-VN") : v).trim())

/** Nhận diện "Nhà trai / Nhà gái" trong một ô; không nhận ra => null */
const parseSide = (v: string): Side | null => {
  const s = v.toLowerCase()
  if (/gái|gai|td-qd|cô dâu|co dau/.test(s)) return "nha-gai"
  if (/trai|qd-td|chú rể|chu re/.test(s)) return "nha-trai"
  return null
}

/** CSV đơn giản: hỗ trợ dấu phẩy / chấm phẩy và ô có ngoặc kép */
const parseCsv = (text: string): string[][] => {
  const sep = (text.split(/\r?\n/)[0].match(/;/g)?.length ?? 0) > (text.split(/\r?\n/)[0].match(/,/g)?.length ?? 0) ? ";" : ","
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === sep) {
      row.push(cell)
      cell = ""
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ""
    } else cell += c
  }
  if (cell || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

/**
 * Tìm cột tên, cột thiệp & cột ghi chú:
 *  - Có dòng tiêu đề (ô chứa chữ "tên") => dùng cột đó; cột có tiêu đề chứa "thiệp"/"nhà"/"bên" là cột thiệp,
 *    cột có tiêu đề "ghi chú"/"note" là cột ghi chú.
 *  - Không có tiêu đề => cột 1 là tên, cột 2 là thiệp (nếu nhận ra Nhà trai / Nhà gái).
 */
const extractGuests = (data: unknown[][], fallbackSide: Side) => {
  const rows = data.map((r) => r.map(cellText))
  let start = 0
  let nameCol = 0
  let sideCol = -1
  let noteCol = -1
  const headerIdx = rows.slice(0, 5).findIndex((r) => r.some((c) => /tên|ten khach|họ tên/i.test(c)))
  if (headerIdx >= 0) {
    start = headerIdx + 1
    nameCol = rows[headerIdx].findIndex((c) => /tên|ten khach|họ tên/i.test(c))
    noteCol = rows[headerIdx].findIndex((c, i) => i !== nameCol && /ghi ch|note/i.test(c))
    sideCol = rows[headerIdx].findIndex((c, i) => i !== nameCol && i !== noteCol && /thiệp|thiep|nhà|nha|bên|ben/i.test(c))
  } else if (rows.some((r) => parseSide(r[1] ?? ""))) {
    sideCol = 1
  }
  const out: Guest[] = []
  for (const r of rows.slice(start)) {
    const name = formatGuestName(r[nameCol] ?? "")
    if (!name) continue
    out.push({
      name,
      side: (sideCol >= 0 && parseSide(r[sideCol] ?? "")) || fallbackSide,
      note: noteCol >= 0 ? (r[noteCol] ?? "").replace(/\s+/g, " ").trim() : "",
    })
  }
  return out
}

/* ---------- Trang ---------- */

export const LinkMaker = ({ notify }: { notify: (m: string) => void }) => {
  const [name, setName] = useState("")
  const [side, setSide] = useState<Side>("nha-trai")
  const [note, setNote] = useState("")
  // khách đang nhập đã lưu chưa (sao chép nhiều lần chỉ lưu 1 lần; đổi tên / thiệp / ghi chú => tính là khách mới)
  const [savedKey, setSavedKey] = useState("")
  const base = SITE_URL // tên miền thiệp: biến môi trường VITE_SITE_URL (bỏ trống => tên miền hiện tại)

  const display = formatGuestName(name)
  const link = display ? guestLink(base, side, display) : ""

  const cleanNote = note.trim().replace(/\s+/g, " ")
  const currentKey = `${side}|${display}|${cleanNote}`
  const isSaved = !!display && savedKey === currentKey

  /** Lưu khách đang nhập vào lịch sử (trùng tên với khách khác vẫn lưu); quiet = không báo khi vừa lưu rồi */
  const saveCurrent = async (quiet: boolean) => {
    if (isSaved) return quiet ? "" : "khách này vừa được lưu rồi"
    try {
      await saveGuests([{ name: display, side, note: cleanNote }])
      setSavedKey(currentKey)
      return "đã lưu vào lịch sử"
    } catch (e) {
      return e instanceof Error ? `chưa lưu được lịch sử (${e.message})` : "chưa lưu được lịch sử"
    }
  }

  /** Sao chép (link / lời mời) rồi tự lưu vào lịch sử để không bị sót */
  const copyAndSave = async (text: string, what: string) => {
    const ok = await copyText(text)
    const saved = await saveCurrent(true)
    notify(ok ? `Đã sao chép ${what}${saved ? ` · ${saved}` : ""}` : "Không sao chép được")
  }

  return (
    <>
      <section className="qt-card qt-maker">
        <h3 className="qt-sub">Một khách</h3>
        {/* máy tính: tên khách & chọn thiệp nằm cùng hàng; điện thoại: xếp dọc */}
        <div className="qt-maker-row">
          <div className="qt-field">
            <label className="qt-label" htmlFor="qt-name">
              Tên khách
            </label>
            <input
              id="qt-name"
              className="qt-input qt-big"
              placeholder="Vd: Anh Nam, Chị Lan và gia đình…"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="qt-field">
            <span className="qt-label">Thiệp của</span>
            <SidePicker side={side} onChange={setSide} />
          </div>
        </div>
        <div className="qt-field qt-note-field">
          <label className="qt-label" htmlFor="qt-note">
            Ghi chú <small>(không bắt buộc — để phân biệt khách trùng tên)</small>
          </label>
          <input
            id="qt-note"
            className="qt-input"
            placeholder="Vd: bạn đại học, đồng nghiệp, hàng xóm…"
            maxLength={120}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div className={`qt-result ${link ? "" : "empty"}`}>
          {link ? (
            <>
              <p className="qt-result-name">
                Trên thiệp hiển thị: <b>{display}</b>
              </p>
              <a className="qt-url" href={link} target="_blank" rel="noreferrer">
                {link}
              </a>
              <div className="qt-row-actions">
                <button className="qt-btn primary" onClick={() => copyAndSave(link, "link")}>
                  Sao chép link
                </button>
                <button className="qt-btn" onClick={() => copyAndSave(inviteMessage(display, side, link), "lời mời")}>
                  Sao chép lời mời
                </button>
                <a className="qt-btn" href={link} target="_blank" rel="noreferrer">
                  Xem thiệp
                </a>
                <button
                  className="qt-btn"
                  disabled={isSaved}
                  onClick={async () => {
                    const r = await saveCurrent(false)
                    notify(r.charAt(0).toUpperCase() + r.slice(1))
                  }}
                >
                  {isSaved ? "Đã lưu" : "Lưu vào danh sách"}
                </button>
              </div>
              <p className="qt-hint">
                Sao chép link / lời mời sẽ tự lưu khách vào “Lịch sử link thiệp” bên dưới. Trùng tên với khách đã có vẫn lưu bình thường — nên thêm ghi chú để dễ phân biệt.
              </p>
            </>
          ) : (
            <p>Nhập tên khách để tạo link thiệp.</p>
          )}
        </div>

      </section>

      <BulkImport base={base} defaultSide={side} notify={notify} />

      <GuestHistory base={base} notify={notify} />
    </>
  )
}

const SidePicker = ({ side, onChange }: { side: Side; onChange: (s: Side) => void }) => (
  <div className="qt-seg" role="radiogroup">
    {(Object.keys(SIDE_LABEL) as Side[]).map((s) => (
      <button key={s} type="button" role="radio" aria-checked={side === s} className={side === s ? "active" : ""} onClick={() => onChange(s)}>
        {SIDE_LABEL[s]}
        <small>{PATHS[s]}</small>
      </button>
    ))}
  </div>
)

/* ---------- Nhập hàng loạt từ Excel ---------- */

const BulkImport = ({ base, defaultSide, notify }: { base: string; defaultSide: Side; notify: (m: string) => void }) => {
  const [guests, setGuests] = useState<Guest[]>([])
  // mỗi file chỉ lưu 1 lần (tránh bấm 2 lần thành nhân đôi danh sách)
  const [saved, setSaved] = useState(false)
  const [fileName, setFileName] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)

  const rows: Row[] = guests.map((g) => ({ ...g, link: guestLink(base, g.side, g.name) }))

  const importFile = async (file: File) => {
    setBusy(true)
    setError("")
    try {
      let data: unknown[][]
      if (/\.csv$/i.test(file.name)) {
        data = parseCsv((await file.text()).replace(/^﻿/, ""))
      } else if (/\.xlsx$/i.test(file.name)) {
        const { readSheet } = await import("read-excel-file/browser")
        data = (await readSheet(file)) as unknown[][]
      } else {
        throw new Error("Chỉ hỗ trợ file .xlsx hoặc .csv (file .xls cũ: mở bằng Excel rồi lưu lại dạng .xlsx)")
      }
      // giữ nguyên mọi dòng, kể cả tên trùng (phân biệt bằng cột Ghi chú)
      const found = extractGuests(data, defaultSide)
      if (!found.length) throw new Error("Không tìm thấy tên khách nào trong file. Hãy dùng file mẫu để điền đúng định dạng.")
      setGuests(found)
      setSaved(false)
      setFileName(file.name)
      notify(`Đã nhập ${found.length} khách`)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không đọc được file")
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  const downloadTemplate = async () => {
    const { default: writeXlsxFile } = await import("write-excel-file/browser")
    const head = (v: string) => ({ value: v, fontWeight: "bold" as const })
    await writeXlsxFile(
      [
        [head("Tên khách"), head("Thiệp (Nhà trai / Nhà gái)"), head("Ghi chú")],
        ["Anh Nam", "Nhà trai", "Bạn đại học"],
        ["Anh Nam", "Nhà trai", "Đồng nghiệp công ty"],
        ["Chị Lan và gia đình", "Nhà gái", ""],
        ["Cô chú Hùng", "", "Hàng xóm"],
      ],
      { columns: [{ width: 34 }, { width: 28 }, { width: 30 }] },
    ).toFile("mau-danh-sach-khach.xlsx")
  }

  const downloadResult = async () => {
    if (!rows.length) return
    const { default: writeXlsxFile } = await import("write-excel-file/browser")
    const head = (v: string) => ({ value: v, fontWeight: "bold" as const })
    await writeXlsxFile(
      [
        [head("STT"), head("Tên khách"), head("Ghi chú"), head("Thiệp"), head("Link thiệp"), head("Lời mời")],
        ...rows.map((r, i) => [i + 1, r.name, r.note, SIDE_LABEL[r.side], r.link, inviteMessage(r.name, r.side, r.link)]),
      ],
      { columns: [{ width: 6 }, { width: 30 }, { width: 24 }, { width: 12 }, { width: 60 }, { width: 80 }] },
    ).toFile(`link-thiep-${fileName.replace(/\.[^.]+$/, "") || "khach"}.xlsx`)
  }

  const copyAll = async () => {
    const text = rows.map((r) => `${r.name}${r.note ? ` (${r.note})` : ""}: ${r.link}`).join("\n")
    notify((await copyText(text)) ? `Đã sao chép ${rows.length} link` : "Không sao chép được")
  }

  const [saving, setSaving] = useState(false)
  const saveAll = async () => {
    setSaving(true)
    try {
      const { added } = await saveGuests(guests)
      setSaved(true)
      notify(`Đã lưu ${added} khách vào lịch sử`)
    } catch (e) {
      notify(e instanceof Error ? e.message : "Không lưu được")
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="qt-card qt-bulk">
      <h3 className="qt-sub">Nhập hàng loạt từ Excel</h3>
      <p className="qt-hint qt-bulk-hint">
        File cần có cột <b>Tên khách</b>. Có thể thêm cột <b>Thiệp</b> ghi “Nhà trai” hoặc “Nhà gái” (dòng để trống sẽ lấy theo lựa chọn{" "}
        <b>{SIDE_LABEL[defaultSide]}</b> ở trên) và cột <b>Ghi chú</b> để phân biệt khách trùng tên. Tên trùng vẫn được giữ nguyên.
      </p>

      <div className="qt-row-actions">
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) importFile(f)
          }}
        />
        <button className="qt-btn primary" disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? "Đang đọc file…" : "Chọn file Excel"}
        </button>
        <button className="qt-btn" onClick={downloadTemplate}>
          Tải file mẫu
        </button>
      </div>

      {error && (
        <p className="qt-error" role="alert">
          {error}
        </p>
      )}

      {rows.length > 0 && (
        <>
          <div className="qt-bulk-head">
            <span>
              <b>{rows.length}</b> khách từ <i>{fileName}</i>
            </span>
            <div className="qt-row-actions">
              <button className="qt-btn small primary" disabled={saving || saved} onClick={saveAll}>
                {saving ? "Đang lưu…" : saved ? "Đã lưu vào danh sách" : "Lưu tất cả vào danh sách"}
              </button>
              <button className="qt-btn small" onClick={downloadResult}>
                Tải file Excel có link
              </button>
              <button className="qt-btn small" onClick={copyAll}>
                Sao chép tất cả
              </button>
              <button
                className="qt-btn small"
                onClick={() => {
                  setGuests([])
                  setSaved(false)
                  setFileName("")
                }}
              >
                Xoá danh sách
              </button>
            </div>
          </div>

          <div className="qt-table-wrap">
            <table className="qt-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Tên khách</th>
                  <th>Ghi chú</th>
                  <th>Thiệp</th>
                  <th>Link</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="qt-td-no">{i + 1}</td>
                    <td className="qt-td-name">{r.name}</td>
                    <td className="qt-td-note">{r.note || <span className="qt-muted">—</span>}</td>
                    <td>
                      <span className={`qt-badge ${r.side}`}>{SIDE_LABEL[r.side]}</span>
                    </td>
                    <td className="qt-td-link">
                      <a href={r.link} target="_blank" rel="noreferrer">
                        {r.link}
                      </a>
                    </td>
                    <td>
                      <button className="qt-btn small" onClick={async () => notify((await copyText(r.link)) ? `Đã sao chép link của ${r.name}` : "Không sao chép được")}>
                        Sao chép
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
