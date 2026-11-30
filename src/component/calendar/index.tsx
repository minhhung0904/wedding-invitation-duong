import { CALENDAR } from "../../const"
import { DECOR } from "../../images"
import { Box, FONT, Photo, Text } from "../canvas"
import "./index.scss"

/** Lịch tháng (y 3715 → 4035) — tuần bắt đầu từ Thứ Hai, không có hàng tiêu đề như thiệp gốc */
export const Calendar = () => {
  const { year, month, highlight, title } = CALENDAR
  const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7
  const days = new Date(year, month, 0).getDate()
  const cells = [...Array<number | null>(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]

  return (
    <>
      <Photo top={3715.12} w={169} h={319} z={20} src={DECOR.tulipSingle} />
      <Text top={3715.15} left={194.73} w={233} z={185} anim="slide-up" font={FONT.alexandria} size={21} lh={1.8} lines={title} />
      <Box top={3767.13} left={108.51} w={377.26} h={267} z={68} dur={1.6} delay={0} ease="ease-out">
        <div style={{ width: "100%", height: "100%", background: "#430404", borderRadius: 34.88 }} />
      </Box>
      <Box top={3775.51} left={125} w={340.6} h={251.08} z={69} delay={0}>
        <div className="cal-grid">
          {cells.map((d, i) => (
            <div key={i}>
              {d === highlight && <img className="cal-heart" src={DECOR.calendarHeart} alt="Ngày cưới" />}
              {d && <div className="cal-day">{d}</div>}
            </div>
          ))}
        </div>
      </Box>
    </>
  )
}
