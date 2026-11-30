/**
 * Lưu trữ lời chúc & xác nhận tham dự.
 *  - Có MONGODB_URI  => MongoDB (dùng khi chạy thật)
 *  - Không có        => bộ nhớ tạm (chỉ để chạy thử trên máy; tắt server là mất dữ liệu)
 *
 * Cấu trúc dữ liệu:
 *  wish: { id, name, message, side, hidden, createdAt }
 *  rsvp: { id, clientId, name, attend: "yes"|"no", guests, side, invitee, createdAt, updatedAt }
 *        invitee = tên khách trên link thiệp đã mở (?khach=...), "" nếu mở link chung
 *  guest (lịch sử link thiệp): { id, name, side, note, sent, sentAt, createdAt }  — trùng tên vẫn lưu, phân biệt bằng ghi chú
 */
import { randomUUID } from "node:crypto"
import { MongoClient, ObjectId } from "mongodb"

const toWish = (d) => ({
  id: String(d._id ?? d.id),
  name: d.name,
  message: d.message,
  side: d.side,
  hidden: !!d.hidden,
  createdAt: d.createdAt,
})

const toRsvp = (d) => ({
  id: String(d._id ?? d.id),
  clientId: d.clientId,
  name: d.name,
  attend: d.attend,
  guests: d.guests,
  side: d.side,
  invitee: d.invitee ?? "",
  createdAt: d.createdAt,
  updatedAt: d.updatedAt,
})

const toGuest = (d) => ({
  id: String(d._id ?? d.id),
  name: d.name,
  side: d.side,
  note: d.note ?? "",
  sent: !!d.sent,
  sentAt: d.sentAt ?? null,
  createdAt: d.createdAt,
})

const byNewest = (a, b) => new Date(b.updatedAt ?? b.createdAt) - new Date(a.updatedAt ?? a.createdAt)

/* ---------- MongoDB ---------- */
const createMongoStore = async (uri, dbName) => {
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db(dbName)
  const wishes = db.collection("wishes")
  const rsvps = db.collection("rsvps")
  const guests = db.collection("guests")
  await wishes.createIndex({ createdAt: -1 })
  // mỗi (thiết bị, thiệp, link khách) là 1 hồi âm; bản cũ chưa có invitee => coi như mở link chung
  await rsvps.updateMany({ invitee: { $exists: false } }, { $set: { invitee: "" } })
  await rsvps.dropIndex("clientId_1_side_1").catch(() => {})
  await rsvps.createIndex({ clientId: 1, side: 1, invitee: 1 }, { unique: true })
  await guests.createIndex({ createdAt: -1 })
  // phiên bản cũ có chỉ mục "không trùng tên" => bỏ đi (giờ trùng tên vẫn lưu, phân biệt bằng ghi chú)
  await guests.dropIndex("side_1_key_1").catch(() => {})

  const oid = (id) => {
    try {
      return new ObjectId(id)
    } catch {
      return null
    }
  }

  return {
    kind: "mongodb",
    async listWishes({ includeHidden = false, limit = 500 } = {}) {
      const q = includeHidden ? {} : { hidden: { $ne: true } }
      return (await wishes.find(q).sort({ createdAt: -1 }).limit(limit).toArray()).map(toWish)
    },
    async addWish(w) {
      const doc = { ...w, hidden: false, createdAt: new Date() }
      const r = await wishes.insertOne(doc)
      return toWish({ ...doc, _id: r.insertedId })
    },
    async updateWish(id, patch) {
      const _id = oid(id)
      if (!_id) return null
      const r = await wishes.findOneAndUpdate({ _id }, { $set: patch }, { returnDocument: "after" })
      return r ? toWish(r) : null
    },
    async deleteWish(id) {
      const _id = oid(id)
      return _id ? (await wishes.deleteOne({ _id })).deletedCount > 0 : false
    },
    async upsertRsvp(r) {
      const now = new Date()
      const doc = await rsvps.findOneAndUpdate(
        { clientId: r.clientId, side: r.side, invitee: r.invitee },
        { $set: { name: r.name, attend: r.attend, guests: r.guests, updatedAt: now }, $setOnInsert: { createdAt: now } },
        { upsert: true, returnDocument: "after" },
      )
      return toRsvp(doc)
    },
    async listRsvps() {
      return (await rsvps.find({}).sort({ updatedAt: -1 }).toArray()).map(toRsvp)
    },
    async deleteRsvp(id) {
      const _id = oid(id)
      return _id ? (await rsvps.deleteOne({ _id })).deletedCount > 0 : false
    },
    async listGuests() {
      return (await guests.find({}).sort({ createdAt: -1 }).toArray()).map(toGuest)
    },
    /** Thêm nhiều khách (trùng tên vẫn lưu). Trả về số khách đã thêm */
    async addGuests(list) {
      if (!list.length) return 0
      const now = new Date()
      const r = await guests.insertMany(list.map((g) => ({ name: g.name, side: g.side, note: g.note ?? "", sent: false, sentAt: null, createdAt: now })))
      return r.insertedCount
    },
    /** patch: { sent?, note? } */
    async updateGuest(id, patch) {
      const _id = oid(id)
      if (!_id) return null
      const set = {}
      if (typeof patch.sent === "boolean") Object.assign(set, { sent: patch.sent, sentAt: patch.sent ? new Date() : null })
      if (typeof patch.note === "string") set.note = patch.note
      const r = await guests.findOneAndUpdate({ _id }, { $set: set }, { returnDocument: "after" })
      return r ? toGuest(r) : null
    },
    async deleteGuest(id) {
      const _id = oid(id)
      return _id ? (await guests.deleteOne({ _id })).deletedCount > 0 : false
    },
  }
}

/* ---------- Bộ nhớ tạm ---------- */
const createMemoryStore = () => {
  const wishes = []
  const rsvps = []
  const guests = []
  return {
    kind: "memory",
    async listWishes({ includeHidden = false, limit = 500 } = {}) {
      return wishes
        .filter((w) => includeHidden || !w.hidden)
        .sort(byNewest)
        .slice(0, limit)
        .map(toWish)
    },
    async addWish(w) {
      const doc = { ...w, id: randomUUID(), hidden: false, createdAt: new Date() }
      wishes.push(doc)
      return toWish(doc)
    },
    async updateWish(id, patch) {
      const w = wishes.find((x) => x.id === id)
      if (!w) return null
      Object.assign(w, patch)
      return toWish(w)
    },
    async deleteWish(id) {
      const i = wishes.findIndex((x) => x.id === id)
      if (i < 0) return false
      wishes.splice(i, 1)
      return true
    },
    async upsertRsvp(r) {
      const now = new Date()
      let doc = rsvps.find((x) => x.clientId === r.clientId && x.side === r.side && x.invitee === r.invitee)
      if (doc) Object.assign(doc, { name: r.name, attend: r.attend, guests: r.guests, updatedAt: now })
      else rsvps.push((doc = { ...r, id: randomUUID(), createdAt: now, updatedAt: now }))
      return toRsvp(doc)
    },
    async listRsvps() {
      return [...rsvps].sort(byNewest).map(toRsvp)
    },
    async deleteRsvp(id) {
      const i = rsvps.findIndex((x) => x.id === id)
      if (i < 0) return false
      rsvps.splice(i, 1)
      return true
    },
    async listGuests() {
      return [...guests].sort(byNewest).map(toGuest)
    },
    async addGuests(list) {
      const now = new Date()
      for (const g of list) guests.push({ id: randomUUID(), name: g.name, side: g.side, note: g.note ?? "", sent: false, sentAt: null, createdAt: now })
      return list.length
    },
    async updateGuest(id, patch) {
      const g = guests.find((x) => x.id === id)
      if (!g) return null
      if (typeof patch.sent === "boolean") Object.assign(g, { sent: patch.sent, sentAt: patch.sent ? new Date() : null })
      if (typeof patch.note === "string") g.note = patch.note
      return toGuest(g)
    },
    async deleteGuest(id) {
      const i = guests.findIndex((x) => x.id === id)
      if (i < 0) return false
      guests.splice(i, 1)
      return true
    },
  }
}

export const createStore = async () => {
  const uri = process.env.MONGODB_URI
  if (uri) {
    const store = await createMongoStore(uri, process.env.MONGODB_DB || "thiep_cuoi")
    console.log(`[store] Đã kết nối MongoDB (db: ${process.env.MONGODB_DB || "thiep_cuoi"})`)
    return store
  }
  console.warn("[store] Chưa có MONGODB_URI => dùng bộ nhớ tạm (tắt server là mất dữ liệu). Chỉ dùng để chạy thử!")
  return createMemoryStore()
}
