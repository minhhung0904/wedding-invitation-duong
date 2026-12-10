/**
 * =========================================================
 *  NỘI DUNG THIỆP — lấy nguyên văn từ thiệp CineLove gốc
 * =========================================================
 */

export const GROOM_NAME = "Quang Dương"
export const BRIDE_NAME = "Thuỳ Dương"

// Nhà trai (bên trái) / Nhà gái (bên phải) — đúng như thiệp gốc
export const GROOM_FAMILY = ["Ông: Nguyễn Văn Thắng", "Bà: Bùi Thị Sửu"]
export const BRIDE_FAMILY = ["Ông: Thái Ngô Hải", "Bà: Nguyễn Thị Hằng Nga"]

export const WEDDING_DATE_TEXT = "20.12.2026"

export const INTRO_LINES = ["WE WALKED THROUGH", "COUNTLESS MOMENTS TOGETHER…", "AND NOW OUR FOREVER BEGINS ON"]

export const INVITE_LINES = ["TRÂN TRỌNG KÍNH MỜI", "ĐẾN CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI"]

// Tên khách mặc định. Link riêng cho từng người: ...?khach=Anh%20Nam
export const DEFAULT_GUEST = "Quý Khách"

export const ADDRESS = "Kho Mười Tấn, Xóm 1 Văn Sơn, Đô Lương, Nghệ An"
// Link nút "Xem chỉ đường" — tư gia nhà trai (cả 2 sự kiện trên thiệp nhà trai, "Lễ thành hôn" trên thiệp nhà gái)
export const MAP_URL = "https://maps.app.goo.gl/6Lyv2izEqJVhsfnYA?g_st=ic"

// Tư gia nhà gái — dùng cho "Bữa tiệc chung vui" trên thiệp nhà gái (/td-qd)
export const BRIDE_HOME_ADDRESS = "Xóm Yên Sơn 2, Đô Lương, Nghệ An"
export const BRIDE_HOME_MAP_URL =
  "https://www.google.com/maps/place/18%C2%B054'40.0%22N+105%C2%B019'38.1%22E/@18.9107521,105.3261353,18.5z/data=!4m4!3m3!8m2!3d18.9111111!4d105.32725?hl=vi&entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D"

// Giờ "Bữa tiệc chung vui" riêng của thiệp nhà gái (EVENTS bên dưới là của nhà trai)
export const BRIDE_PARTY_TIME = {
  time: "được tổ chức vào lúc 17h00, Thứ Bảy",
  day: "19",
  lunar: "(Tức ngày 11 tháng 11 năm Bính Ngọ)", // 19/12/2026 = 11/11 âm lịch
}

export const EVENTS = [
  {
    name: "bữa tiệc chung vui",
    time: "được tổ chức vào lúc 9h00, Chủ Nhật",
    day: "20",
    month: "tháng 12",
    year: "năm 2026",
    lunar: "(Tức ngày 12 tháng 11 năm Bính Ngọ)",
    place: "tại tư gia nhà trai",
    address: ADDRESS,
    mapUrl: MAP_URL,
  },
  {
    name: "LỄ THÀNH HÔN",
    time: "ĐƯỢC TỔ CHỨC VÀO LÚC 11:00, Chủ Nhật",
    day: "20",
    month: "tháng 12",
    year: "năm 2026",
    lunar: "(Tức ngày 12 tháng 11 năm Bính Ngọ)",
    place: "tại tư gia nhà trai",
    address: ADDRESS,
    mapUrl: MAP_URL,
  },
]

export const LOVE_STORY = [
  "Tình yêu của anh và em là một hành trình kỳ diệu, vượt qua bao thử thách để cùng nhau bước đến ngày trọng đại – đám cưới của chúng mình. Đó không chỉ là khoảnh khắc thiêng liêng đánh dấu sự gắn bó trọn đời, mà còn là minh chứng cho tình cảm bền chặt.",
  "Đám cưới này là lời cam kết chân thành, là khởi đầu cho một chương mới – nơi chúng ta cùng vun đắp tổ ấm, cùng sẻ chia những niềm vui, nỗi buồn và luôn bên nhau trong mọi chặng đường. Từ hôm nay, anh và em sẽ cùng nắm tay nhau, viết tiếp câu chuyện tình yêu và đi đến cuối con đường hạnh phúc.",
]

// Lịch: tháng 12/2026, đánh dấu ngày 20
export const CALENDAR = { year: 2026, month: 12, highlight: 20, title: "Tháng 12" }

export const RSVP_NOTE = [
  "Hãy xác nhận sự có mặt của Quý Khách để gia đình",
  "chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất.",
  "Trân trọng!",
]

// Lời cảm ơn cuối thiệp — mỗi phần tử là một dòng (ngắt theo ý cho dễ đọc)
export const THANK_YOU_MESSAGE = [
  "Cảm ơn Quý Khách đã dành tình cảm cho gia đình chúng tôi!",
  "Sự hiện diện của Quý Khách chính là món quà ý nghĩa nhất,",
  "gia đình chúng tôi vô cùng trân quý khi được cùng Quý Khách",
  "chia sẻ niềm hạnh phúc trong ngày trọng đại này.",
]

/**
 * Quà mừng: thông tin chuyển khoản của chú rể & cô dâu (bấm hộp quà / nút "Quà mừng").
 *  role      : "groom" (chú rể) | "bride" (cô dâu) — thiệp nhà trai hiện chú rể trước, thiệp nhà gái hiện cô dâu trước
 *  name      : tên chủ tài khoản đúng như ngân hàng (in hoa, không dấu)
 *  bankBin   : mã BIN ngân hàng để tạo mã VietQR (TPBank = 970423)
 *  qr        : để "" => tự tạo mã VietQR; hoặc đặt ảnh QR vào public/ rồi ghi "/qr-chu-re.png"
 */
export type GiftAccount = {
  role: "groom" | "bride"
  name: string
  bank: string
  bankBin: string
  accountNumber: string
  qr: string
}
export const GIFT_ACCOUNTS: GiftAccount[] = [
  { role: "groom", name: "NGUYEN VAN QUANG DUONG", bank: "TPBank (Tiên Phong)", bankBin: "970423", accountNumber: "0372212003", qr: "" },
  { role: "bride", name: "THAI THUY DUONG", bank: "TPBank (Tiên Phong)", bankBin: "970423", accountNumber: "0365801106", qr: "" },
]

// Khối "Quà mừng" (QR chuyển khoản) hiện thẳng trên thiệp, thay chỗ hộp quà cũ (giữa phần Xác nhận và "Thank you").
// GIFT_SECTION_H: chiều cao khối QR. GIFT_BLOCK_H: số px "Thank you" + lời cảm ơn bị đẩy xuống (và thiệp dài thêm)
// = khối QR + khoảng cách − chỗ hộp quà đã bỏ (~150px). Không có tài khoản thì không có khối QR, kéo "Thank you" lên.
export const GIFT_SECTION_H = 480
export const GIFT_BLOCK_H = GIFT_ACCOUNTS.length ? 340 : -150

// Nhạc nền: "Váy Cưới - Kai Đinh x ERIK" (như thiệp gốc)
export const MUSIC_URL = `${import.meta.env.BASE_URL}music.mp3`

// Tự động cuộn chậm như thiệp gốc — bật/tắt bằng nút góc trên bên trái.
// enabled: tự bật khi mở trang; speed: tốc độ (px mỗi ms). Khách tự cuộn / chạm màn hình thì tạm dừng.
export const AUTO_SCROLL = { enabled: true, speed: 0.06 }
