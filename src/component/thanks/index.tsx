import { GIFT_ACCOUNTS, THANK_YOU_MESSAGE } from "../../const"
import { emitUiEvent } from "../../events"
import { DECOR } from "../../images"
import { Box, FONT, Text } from "../canvas"

/** Hộp quà · Thank you · lời cảm ơn (y 6214 → 6577) */
export const Thanks = () => (
  <>
    <Box
      top={6213.53}
      left={180.54}
      w={138.07}
      h={138.07}
      z={209}
      onClick={GIFT_ACCOUNTS.length ? () => emitUiEvent("open-gift") : undefined}
    >
      <div className="wobble">
        <img className="gift-box-img" src={DECOR.giftBox} alt="Hộp quà mừng cưới" draggable={false} />
      </div>
    </Box>
    <Text top={6375.25} left={-8.42} w={500} z={206} anim="slide-up" font={FONT.hoatay} size={47} lh={1.5} lines="Thank you" />
    <Text top={6445.35} left={6} w={488} z={207} anim="slide-up" font={FONT.garamond} size={16} weight="bold" lh={1.6} lines={THANK_YOU_MESSAGE} />
  </>
)
