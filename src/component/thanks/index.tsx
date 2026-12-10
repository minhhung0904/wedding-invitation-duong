import { GIFT_BLOCK_H, THANK_YOU_MESSAGE } from "../../const"
import { FONT, Text } from "../canvas"

/** Thank you · lời cảm ơn (y 6375 → 6577, cộng thêm GIFT_BLOCK_H; hộp quà đã bỏ, QR quà mừng hiện ở khối riêng) */
export const Thanks = () => (
  <>
    <Text top={6375.25 + GIFT_BLOCK_H} left={-8.42} w={500} z={206} anim="slide-up" font={FONT.hoatay} size={47} lh={1.5} lines="Thank you" />
    <Text top={6445.35 + GIFT_BLOCK_H} left={6} w={488} z={207} anim="slide-up" font={FONT.garamond} size={16} weight="bold" lh={1.6} lines={THANK_YOU_MESSAGE} />
  </>
)
