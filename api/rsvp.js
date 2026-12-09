import { randomUUID } from "node:crypto";
import { validateRsvp } from "../server/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const result = validateRsvp(req.body);
  if (result.error) return res.status(400).json({ error: result.error });

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) {
    return res.status(500).json({ error: "Chưa cấu hình Supabase trên server." });
  }

  try {
    const response = await fetch(new URL("/rest/v1/rsvps", url), {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: randomUUID(),
        created_at: new Date().toISOString(),
        ...result.value,
      }),
    });

    if (!response.ok) {
      return res.status(502).json({ error: "Supabase không lưu được RSVP." });
    }

    return res.status(201).json({
      message:
        result.value.attendance === "yes"
          ? "Mình đã ghi nhận xác nhận của bạn."
          : "Mình đã nhận được thông báo của bạn.",
    });
  } catch {
    return res.status(502).json({ error: "Không kết nối được với Supabase." });
  }
}
