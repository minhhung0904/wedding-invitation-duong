import { INTRO_LINES, WEDDING_DATE_TEXT } from "../../const"
import { DECOR, IMG } from "../../images"
import { INV } from "../../invitation"
import { Box, FONT, Photo, Text } from "../canvas"

/** Phần đầu thiệp: The wedding of · tên · ảnh · ngày · monogram · câu tiếng Anh · ảnh ngang (y 0 → 1465) */
export const Hero = () => (
  <>
    <Text top={23.26} w={500} z={187} anim="fade-in" font={FONT.alisheia} size={23} lh={1.5} italic lines="The wedding of" />
    <Text top={58.14} left={23.26} w={477} z={168} anim="slide-right" delay={0} font={FONT.alisheia} size={56} lh={1.5} align="left" upper lines={INV.firstName} />
    <Text top={115.12} left={-17.44} w={221} z={164} anim="slide-up" delay={0} font={FONT.beyond} size={79} lh={1.5} upper lines="&" />
    <Text top={132.56} left={133.72} w={366} z={197} anim="slide-left" delay={0} font={FONT.alisheia} size={56} lh={1.5} align="left" upper lines={INV.secondName} />

    <Photo top={229.73} left={31.84} w={116} h={209} z={8} rotate={-12} src={DECOR.tulipSingle} />
    <Photo top={279.07} left={93.02} w={314} h={463} z={21} anim="fade-in" src={IMG.photo4} border={6.98} shadow />
    <Photo top={416.86} left={284.88} w={215} h={424} z={18} src={DECOR.tulipVine} />

    <Text top={762.79} w={500} z={183} anim="slide-up" delay={0} font={FONT.lora} size={28} lh={1.5} lines={WEDDING_DATE_TEXT} />
    <Text top={829.4} w={500} z={182} anim="slide-up" font={FONT.hastegi} size={119} lh={1} upper lines="D" />
    {/* Chữ "D" nét bay chạy theo đường cong (SVG textPath) lồng vào chữ D phía trên — giống thiệp gốc */}
    <Box top={900.42} left={7.02} w={500} h={42.18} z={183} anim="slide-up">
      <div className="text-frame">
        <svg width="77.36" height="42.18" viewBox="0 0 76.12 41.5" overflow="visible" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
          <defs>
            <path id="d-curve" d="M 23.46 6.35 A 15.92 15.92 0 0 0 52.66 6.35" fill="none" />
          </defs>
          <text fill="#550303" style={{ fontFamily: FONT.beyond, fontSize: 51.168, fontWeight: "bold", fontStyle: "italic" }}>
            <textPath href="#d-curve" startOffset="50%" textAnchor="middle" dominantBaseline="central">
              D
            </textPath>
          </text>
        </svg>
      </div>
    </Box>
    <Text top={993.94} left={0} w={500} z={195} anim="slide-up" font={FONT.lora} size={19} lh={1.2} lines={INTRO_LINES} />

    <Photo
      top={1082.97}
      left={0}
      w={509.95}
      h={382.2}
      z={2}
      anim="fade-in"
      dur={1}
      src={IMG.photo2}
      crop={{ x: 134, y: 288, w: 974, h: 730, W: 1217, H: 1824 }}
    />
  </>
)
