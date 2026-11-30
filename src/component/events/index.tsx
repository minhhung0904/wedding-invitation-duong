import { DECOR } from "../../images"
import { INV } from "../../invitation"
import { FONT, Photo, Text } from "../canvas"

/** Vị trí từng dòng của 2 thẻ sự kiện, đúng toạ độ thiệp gốc. */
const LAYOUT = [
  { name: 1965.4, nameLeft: -12.18, time: 1999.3, day: 2040, my: 2066.74, lunar: 2138.84, place: 2183.02, addr: 2226.05, btn: 2287.26, btnLeft: 136.13, dayColor: "#430404", rule: "#552200" },
  { name: 2470.93, nameLeft: 0, time: 2511.63, day: 2552.33, my: 2579.07, lunar: 2651.16, place: 2695.35, addr: 2738.37, btn: 2806.67, btnLeft: 136.63, dayColor: "#552200", rule: "#430404" },
]

/** Bữa tiệc chung vui + Lễ thành hôn (y 1965 → 2860) */
export const Events = () => (
  <>
    {INV.events.map((ev, i) => {
      const L = LAYOUT[i]
      const rule = { borderTop: `1.16px solid ${L.rule}`, borderBottom: `1.16px solid ${L.rule}` }
      return (
        <div key={ev.name}>
          <Text top={L.name} left={L.nameLeft} w={500} z={193} anim="slide-up" font={FONT.lora} size={23} weight="bold" lh={1.5} upper lines={ev.name} />
          <Text top={L.time} w={500} z={192} anim="slide-up" font={FONT.lora} size={21} lh={1.5} upper lines={ev.time} />
          <Text top={L.day} left={194.77} w={110} z={160} anim="zoom-in" font={FONT.alisheia} size={93} color={L.dayColor} lh={1} lines={ev.day} />
          <Text top={L.my} left={34.88} w={140} z={191} anim="slide-right" font={FONT.lora} size={23} lh={1.5} upper frame={rule} lines={ev.month} />
          <Text top={L.my} left={325.58} w={140} z={200} anim="slide-left" font={FONT.lora} size={23} lh={1.5} upper frame={rule} lines={ev.year} />
          <Text top={L.lunar} w={500} z={169} anim="slide-up" font={FONT.lora} size={19} lh={1.5} italic lines={ev.lunar} />
          <Text top={L.place} w={500} z={203} anim="slide-up" font={FONT.lora} size={21} weight="bold" lh={1.5} upper lines={ev.place} />
          <Text top={L.addr} w={500} z={166} anim="slide-up" font={FONT.lora} size={19} lh={1.5} lines={ev.address} />
          <Text
            top={L.btn}
            left={L.btnLeft}
            w={227}
            z={196}
            anim="fade-in"
            dur={1}
            href={ev.mapUrl}
            font={FONT.lora}
            size={19}
            color="#ffffff"
            lh={1.8}
            upper
            frame={{ background: "#430404", borderRadius: 116.28 }}
            frameClass="pulse"
            lines="xem chỉ đường"
          />
        </div>
      )
    })}
    <Photo top={2286.8} left={-55.08} w={174} h={198} z={19} rotate={41} src={DECOR.tulipBouquet} />
  </>
)
