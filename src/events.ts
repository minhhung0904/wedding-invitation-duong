/** Sự kiện UI đơn giản để các nút ở nhiều nơi mở được cùng một cửa sổ (lời chúc, quà mừng, mã QR). */
export type UiEvent = "open-wish" | "open-gift" | "open-qr"

export const emitUiEvent = (name: UiEvent) => window.dispatchEvent(new Event(name))

export const onUiEvent = (name: UiEvent, handler: () => void) => {
  window.addEventListener(name, handler)
  return () => window.removeEventListener(name, handler)
}
