import { useState } from "react"
import { IMG } from "../../images"
import { FONT, Photo, Text } from "../canvas"
import { Lightbox } from "../lightbox"

// Các trang của cuốn album khi mở ra: 7 ảnh theo thứ tự xuất hiện trên thiệp,
// rồi các ảnh CHỈ có trong album (không hiện trên thiệp): photo2, photo8, photo9
const ALBUM_PAGES = [IMG.photo1, IMG.photo7, IMG.photo5, IMG.photo3, IMG.cover, IMG.photo6, IMG.photo4, IMG.photo2, IMG.photo8, IMG.photo9]

/** Album (y 4064 → 5776) — bấm vào ảnh để mở cuốn album tại trang của ảnh đó */
export const Album = () => {
  const [open, setOpen] = useState<number | null>(null)
  const show = (src: string) => () => setOpen(ALBUM_PAGES.indexOf(src))

  return (
    <>
      <Photo top={4063.8} left={21.5} w={464.19} h={348.14} z={12} anim="slide-up" src={IMG.photo1} crop={{ x: 76, y: 180, w: 972, h: 729, W: 1216, H: 1824 }} onClick={show(IMG.photo1)} />
      <Text top={4320.93} left={226.74} w={233} z={181} anim="slide-left" font={FONT.alisheia} size={74} color="#ffffff" align="right" upper shadow lines="album" />

      <Photo top={4418.6} left={17.44} w={140} h={174} z={16} anim="slide-right" src={IMG.photo7} onClick={show(IMG.photo7)} />
      <Text top={4441.86} left={156.98} w={163} z={186} anim="fade-in" font={FONT.hoatay} size={70} lh={1.5} lines="of love" />
      <Photo top={4430.1} left={322.8} w={163} h={407} z={3} anim="slide-left" src={IMG.photo1} onClick={show(IMG.photo1)} />
      <Photo top={4604.65} left={17.44} w={291} h={453} z={10} anim="slide-right" src={IMG.photo5} onClick={show(IMG.photo5)} />
      <Photo top={4837.21} left={319.77} w={163} h={221} z={7} anim="slide-left" src={IMG.photo3} onClick={show(IMG.photo3)} />
      <Photo top={5069.87} left={8.74} w={227} h={331} z={17} anim="slide-up" src={IMG.cover} onClick={show(IMG.cover)} />
      <Photo top={5069.96} left={259.6} w={227} h={331} z={13} anim="slide-down" src={IMG.photo6} onClick={show(IMG.photo6)} />
      <Photo top={5419.54} left={12.33} w={474.1} h={355.69} z={208} anim="slide-up" src={IMG.photo4} crop={{ x: 111, y: 278, w: 997, h: 748, W: 1216, H: 1824 }} onClick={show(IMG.photo4)} />

      {open !== null && <Lightbox images={ALBUM_PAGES} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  )
}
