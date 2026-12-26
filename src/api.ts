// ทุกฟังก์ชันที่คุยกับ API อยู่ไฟล์นี้ที่เดียว component ไม่เรียก fetch เอง
// อย่าลืม export หน้าฟังก์ชัน
//
// CP1
//   - getItems(): Promise<Equipment[]>   GET /api/items
//     ตรวจ res.ok ถ้าไม่ใช่ให้ throw new Error(`โหลดไม่สำเร็จ (${res.status})`)
//
// CP3 (ถ้า res.ok เป็น false ให้ throw ข้อความจาก server คือ body.message)
//   - addRequest(name)              POST   /api/items             ส่ง { name }
//   - borrowRequest(id, userId)     POST   /api/items/:id/borrow  ส่ง { userId }
//   - returnRequest(id)             POST   /api/items/:id/return
//   - removeRequest(id)             DELETE /api/items/:id
//   ทำสำเร็จแล้ว server ตอบ 204 ไม่มีเนื้อหา (ยกเว้นเพิ่ม) จึงไม่ต้อง res.json()

import type { Equipment } from "./types";

export async function getItems(): Promise<Equipment[]> {
  console.log("[API] GET /api/items");
  const res = await fetch("/api/items");
  console.log(`[API] GET /api/items -> ${res.status}`);
  if (!res.ok) throw new Error(`โหลดไม่สำเร็จ (${res.status})`);
  const items: Equipment[] = await res.json();
  console.log("[API] รายการอุปกรณ์:", items);
  return items;
}

async function sendRequest(path: string, method: "POST" | "DELETE", body?: object): Promise<void> {
  console.log(`[API] ${method} ${path}`);
  const res = await fetch(path, {
    method,
    ...(body === undefined
      ? {}
      : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
  });
  console.log(`[API] ${method} ${path} -> ${res.status}`);

  if (!res.ok) {
    const responseBody: unknown = await res.json();
    if (
      typeof responseBody === "object" &&
      responseBody !== null &&
      "message" in responseBody &&
      typeof responseBody.message === "string"
    ) {
      throw new Error(responseBody.message);
    }
    throw new Error(`คำขอไม่สำเร็จ (${res.status})`);
  }
}

export function addRequest(name: string): Promise<void> {
  return sendRequest("/api/items", "POST", { name });
}

export function borrowRequest(id: number, userId: string): Promise<void> {
  return sendRequest(`/api/items/${id}/borrow`, "POST", { userId });
}

export function returnRequest(id: number): Promise<void> {
  return sendRequest(`/api/items/${id}/return`, "POST");
}

export function removeRequest(id: number): Promise<void> {
  return sendRequest(`/api/items/${id}`, "DELETE");
}
