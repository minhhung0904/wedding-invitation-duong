import { useEffect, useMemo, useState } from "react"
import { DEFAULT_GUEST, INVITE_LINES } from "../../const"
import { guestFromLink } from "../../guests"
import { INV } from "../../invitation"
import { Box, FONT, Text } from "../canvas"

const guestFromUrl = () => guestFromLink() || DEFAULT_GUEST

// Tên khách nằm giữa dòng trống của lời mời (tâm dòng ở y ≈ 1523)
const GUEST_LINE_CENTER = 1523
const GUEST_LH = 1.25

// Font tên khách: chữ ký bút lông hiện đại. Đổi font chỉ cần sửa 2 dòng này (cùng một font).
const GUEST_FONT = FONT.alexandria
const GUEST_FONT_FAMILY = '"Alexandria Signature 400"' // tên font để đo độ rộng chữ

// cỡ tối đa để cả nét bay trên/dưới của chữ vẫn nằm gọn giữa 2 dòng lời mời
const GUEST_MAX_SIZE = 30
const GUEST_MIN_SIZE = 18
const GUEST_MAX_WIDTH = 420 // chừa lề cho nét bay của chữ viết tay
const GUEST_THIN = 0.01 // độ "ăn mép" làm mảnh nét chữ = 1% cỡ chữ (0.3px ở cỡ 30px); 0 = nét gốc, lớn hơn ~0.03 nét mảnh sẽ bị đứt

/**
 * Cỡ chữ tên khách: đo độ rộng thật của tên bằng chính font viết tay (sau khi font tải xong),
 * tên dài thì thu nhỏ vừa đủ để luôn nằm gọn trên 1 dòng.
 */
const useGuestFontSize = (name: string) => {
  const [size, setSize] = useState(GUEST_MAX_SIZE)
  useEffect(() => {
    let alive = true
    const family = GUEST_FONT_FAMILY
    const measure = () => {
      const ctx = document.createElement("canvas").getContext("2d")
      if (!ctx || !alive) return
      ctx.font = `${GUEST_MAX_SIZE}px ${family}`
      const w = ctx.measureText(name).width
      setSize(Math.max(GUEST_MIN_SIZE, Math.min(GUEST_MAX_SIZE, Math.floor((GUEST_MAX_SIZE * GUEST_MAX_WIDTH) / Math.max(w, 1)))))
    }
    document.fonts?.load(`${GUEST_MAX_SIZE}px ${family}`, name).then(measure, measure) ?? measure()
    return () => {
      alive = false
    }
  }, [name])
  return size
}

/** Lời mời · tên khách · nhà trai / nhà gái · tên cô dâu chú rể (y 1456 → 1950) */
export const Family = () => {
  const guest = useMemo(guestFromUrl, [])
  const guestSize = useGuestFontSize(guest)
  return (
    <>
      <Text top={1456.73} left={0} w={500} z={173} anim="slide-up" font={FONT.lora} size={18} weight="bold" lh={2.5} lines={[INVITE_LINES[0], "", INVITE_LINES[1]]} />
      {/* tên khách: chữ ký bút lông hiện đại (Alexandria Signature), tự thu nhỏ khi tên dài */}
      <Text
        top={GUEST_LINE_CENTER - (guestSize * GUEST_LH) / 2}
        left={7}
        w={486}
        z={207}
        anim="fade-in"
        dur={1.6}
        delay={0}
        ease="ease-out"
        className="guest-name"
        font={GUEST_FONT}
        size={guestSize}
        lh={GUEST_LH}
        frame={{
          whiteSpace: "nowrap",
          // làm nét mảnh hơn: viền cùng màu nền thiệp ăn bớt mép mỗi nét (tỉ lệ theo cỡ chữ để nét không bị đứt)
          WebkitTextStroke: `${(guestSize * GUEST_THIN).toFixed(2)}px #fff9f4`,
        }}
        lines={guest}
      />

      {/* cột trái / phải: thiệp nhà trai = nhà trai | nhà gái; thiệp nhà gái = nhà gái | nhà trai */}
      <Text top={1631.3} w={250} z={199} anim="slide-right" font={FONT.lora} size={16} weight="bold" lh={1.5} upper lines={INV.families[0].label} />
      <Text top={1631.3} left={250} w={250} z={1} anim="slide-left" font={FONT.lora} size={16} weight="bold" lh={1.5} upper lines={INV.families[1].label} />
      <Box top={1659.21} left={200.58} w={99} h={2} z={158} rotate={-90} dur={1}>
        <div style={{ width: "100%", height: "100%", background: "#111827" }} />
      </Box>
      <Text top={1660.37} w={250} z={204} anim="slide-right" font={FONT.lora} size={16} lh={1.5} lines={INV.families[0].parents} />
      {/* cột phải đặt đối xứng với cột trái qua đường kẻ giữa (x = 250) */}
      <Text top={1660.37} left={250} w={250} z={176} anim="slide-left" font={FONT.lora} size={16} lh={1.5} lines={INV.families[1].parents} />

      <Text top={1743.09} left={-0.8} w={500} z={171} anim="zoom-in" font={FONT.alisheia} size={56} upper lh={1} lines={[INV.firstName, "&", INV.secondName]} />
    </>
  )
}
