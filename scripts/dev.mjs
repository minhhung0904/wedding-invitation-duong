/**
 * `npm run dev` — chạy cùng lúc:
 *   - backend  (server/, cổng 4000, tự khởi động lại khi sửa code)
 *   - frontend (Vite, cổng 3000; các lệnh gọi /api tự chuyển sang backend)
 * Bấm Ctrl+C để tắt cả hai.
 */
import { spawn } from "node:child_process"

const run = (name, color, cmd, args) => {
  const child = spawn(cmd, args, { stdio: ["inherit", "pipe", "pipe"], shell: process.platform === "win32" })
  const tag = `\x1b[${color}m[${name}]\x1b[0m `
  const pipe = (stream, out) =>
    stream.on("data", (buf) =>
      buf
        .toString()
        .split(/\r?\n/)
        .filter(Boolean)
        .forEach((line) => out.write(tag + line + "\n")),
    )
  pipe(child.stdout, process.stdout)
  pipe(child.stderr, process.stderr)
  return child
}

const children = [
  run("backend ", 35, "node", ["--watch", "--env-file-if-exists=.env", "server/index.js"]),
  run("frontend", 36, "npx", ["vite"]),
]

const stop = () => {
  children.forEach((c) => c.kill())
  process.exit(0)
}
process.on("SIGINT", stop)
process.on("SIGTERM", stop)
children.forEach((c) => c.on("exit", (code) => code && console.error(`Một tiến trình đã dừng (mã ${code})`)))
