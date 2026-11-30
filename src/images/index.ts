// Ảnh lấy từ thiệp gốc. Kích thước gốc dùng để tính vùng cắt (crop) giống thiệp gốc.
import cover from "./wedding/cover.jpg" // 911 x 1408
import photo1 from "./wedding/photo-1.jpg" // 1216 x 1824
import photo2 from "./wedding/photo-2.jpg" // 1217 x 1824
import photo3 from "./wedding/photo-3.jpg"
import photo4 from "./wedding/photo-4.jpg" // 1216 x 1824
import photo5 from "./wedding/photo-5.jpg"
import photo6 from "./wedding/photo-6.jpg"
import photo7 from "./wedding/photo-7.jpg"
// 2 ảnh chỉ hiện trong album khi mở ra (lấy từ thư mục ảnh cưới trên Google Drive, 1216 x 1824)
import photo8 from "./wedding/photo-8.jpg" // DAT01117: chú rể tựa đầu cô dâu, váy trắng
import photo9 from "./wedding/photo-9.jpg" // DAT01661: đứng cả người, nền xám, váy trắng
import bgRed from "./wedding/bg-red.jpg"

// Hoa tulip trang trí (ảnh gốc của thiệp)
import tulipSingle from "./decor/tulip-single.png" // 438 x 800
import tulipVine from "./decor/tulip-vine.png" // 412 x 800
import tulipBouquet from "./decor/tulip-bouquet.png" // 710 x 800
import calendarHeart from "./decor/calendar-heart.png" // trái tim đánh dấu ngày cưới trên lịch
import giftBox from "./decor/gift-box.png" // hộp quà (nền trong suốt) phía trên "Thank you"

export const IMG = { cover, photo1, photo2, photo3, photo4, photo5, photo6, photo7, photo8, photo9, bgRed }
import messageHeart from "./decor/message-heart-red.png" // trái tim 3D trên cửa sổ gửi lời chúc (ảnh thiệp gốc, đổi sang đỏ rượu cho hợp màu thiệp; bản hồng gốc: message-heart.png)

export const DECOR = { tulipSingle, tulipVine, tulipBouquet, calendarHeart, giftBox, messageHeart }
