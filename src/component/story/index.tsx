import { LOVE_STORY } from "../../const"
import { IMG } from "../../images"
import { INV } from "../../invitation"

const [P1, P2] = INV.people // thiệp nhà trai: Chú rể rồi Cô dâu; thiệp nhà gái: Cô dâu rồi Chú rể
import { FONT, Photo, Text } from "../canvas"

/** Love Story trên nền đỏ (y 2892 → 3642) */
export const Story = () => (
  <>
    <Photo top={2892.1} left={11.71} w={500} h={750} z={2} anim="fade-in" dur={1} src={IMG.bgRed} />
    <Text top={2916.28} w={500} z={163} anim="zoom-in" font={FONT.arcittya} size={60} color="#ffffff" lh={1.5} shadow lines="Love Story" />

    <Photo top={3019} left={11.83} w={233} h={343} z={6} anim="slide-right" src={IMG.photo2} border={9.3} shadow />
    <Text top={3043.02} left={261.63} w={215} z={170} anim="slide-up" font={FONT.lora} size={15} color="#ffffff" align="justify" lh={1.5} shadow lines={LOVE_STORY[0]} />
    <Text top={3290.7} left={11.63} w={233} z={179} anim="slide-up" font={FONT.alexandria} size={16} color="#f9f9f9" lh={1.8} lines={P1.title} />
    <Text top={3322.09} left={11.63} w={233} z={159} anim="slide-up" font={FONT.alisheia} size={33} color="#f9f9f9" upper lh={1} lines={P1.name} />

    <Photo top={3290.74} left={267.5} w={232.9} h={342.85} z={7} anim="slide-right" src={IMG.photo6} border={9.3} shadow />
    <Text top={3375} left={23.26} w={215} z={190} anim="slide-left" font={FONT.lora} size={15} color="#ffffff" align="justify" lh={1.5} shadow lines={LOVE_STORY[1]} />
    <Text top={3559.34} left={261.71} w={233} z={201} anim="slide-up" font={FONT.alexandria} size={16} color="#f9f9f9" lh={1.8} lines={P2.title} />
    <Text top={3594.51} left={267.63} w={233} z={160} anim="slide-up" font={FONT.alisheia} size={33} color="#f9f9f9" upper lh={1} lines={P2.name} />
  </>
)
