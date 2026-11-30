import { useEffect, useRef, useState } from "react"

export const PAGE_SIZE = 50

/**
 * Chia danh sách (đã lọc) thành trang 50 dòng.
 *  - resetKey đổi (bộ lọc / ô tìm kiếm) => quay về trang 1
 *  - danh sách ngắn lại (xoá dòng) => tự lùi về trang cuối còn dữ liệu
 */
export const usePaged = <T,>(items: T[], resetKey: string) => {
  const [page, setPage] = useState(1)
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))

  useEffect(() => setPage(1), [resetKey])
  useEffect(() => {
    if (page > pages) setPage(pages)
  }, [page, pages])

  const current = Math.min(page, pages)
  const offset = (current - 1) * PAGE_SIZE
  return { page: current, pages, setPage, offset, total: items.length, items: items.slice(offset, offset + PAGE_SIZE) }
}

/** Dãy số trang gọn: 1 … 4 5 6 … 20 */
const pageList = (page: number, pages: number): (number | "…")[] => {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages))
  const sorted = [...keep].sort((a, b) => a - b)
  const out: (number | "…")[] = []
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(p - sorted[i - 1] === 2 ? p - 1 : "…")
    out.push(p)
  })
  return out
}

/** Thanh chuyển trang (ẩn khi chỉ có 1 trang). Đổi trang => cuộn lên đầu danh sách */
export const Pager = ({ paged }: { paged: ReturnType<typeof usePaged> }) => {
  const ref = useRef<HTMLDivElement>(null)
  const { page, pages, setPage, offset, total, items } = paged
  if (pages <= 1) return null

  const go = (p: number) => {
    setPage(p)
    // đưa đầu khối danh sách (thẻ chứa thanh này) vào màn hình
    const card = ref.current?.closest(".ad-card")
    // bảng có thanh cuộn riêng (máy tính) => về dòng đầu
    card?.querySelectorAll(".ad-table-wrap").forEach((el) => (el.scrollTop = 0))
    if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="ad-pager" ref={ref}>
      <span className="ad-pager-info">
        {offset + 1}–{offset + items.length} / {total}
      </span>
      <div className="ad-pager-btns">
        <button className="ad-btn small" disabled={page <= 1} onClick={() => go(page - 1)} aria-label="Trang trước">
          ‹
        </button>
        {pageList(page, pages).map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`} className="ad-pager-gap">
              …
            </span>
          ) : (
            <button key={p} className={`ad-btn small ${p === page ? "primary" : ""}`} onClick={() => go(p)} aria-current={p === page ? "page" : undefined}>
              {p}
            </button>
          ),
        )}
        <button className="ad-btn small" disabled={page >= pages} onClick={() => go(page + 1)} aria-label="Trang sau">
          ›
        </button>
      </div>
    </div>
  )
}
