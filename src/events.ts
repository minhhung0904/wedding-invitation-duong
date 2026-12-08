/** Sự kiện UI đơn giản để các nút ở nhiều nơi mở được cùng một cửa sổ (lời chúc, quà mừng, mã QR). */
export type UiEvent = "open-wish" | "open-gift" | "open-qr"

export const emitUiEvent = (name: UiEvent, detail?: string) => window.dispatchEvent(new CustomEvent(name, { detail }))

export const onUiEvent = (name: UiEvent, handler: (detail?: string) => void) => {
  const listener = (e: Event) => handler((e as CustomEvent<string | undefined>).detail ?? undefined)
  window.addEventListener(name, listener)
  return () => window.removeEventListener(name, listener)
}
