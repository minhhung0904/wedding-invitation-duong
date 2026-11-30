import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// base "/" vì thiệp có nhiều đường dẫn (/qd-td, /td-qd, /admin): mọi file (ảnh, font, nhạc)
// phải nạp theo đường dẫn tuyệt đối từ gốc tên miền.
export default defineConfig({
  plugins: [react()],
  base: "/",
  server: {
    port: 3000,
    host: true,
    // khi chạy `npm run dev`: chuyển các lệnh gọi /api sang backend (`npm run dev:server`, cổng 4000)
    proxy: { "/api": "http://localhost:4000" },
  },
  preview: { proxy: { "/api": "http://localhost:4000" } },
  build: { outDir: "dist" },
})
