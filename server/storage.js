import { mkdir, appendFile } from "node:fs/promises";
import path from "node:path";

export function createRsvpStore({ root, env = process.env, request = fetch }) {
  const url = env.SUPABASE_URL?.trim();
  const key = env.SUPABASE_SECRET_KEY?.trim();
  if (Boolean(url) !== Boolean(key))
    throw new Error("Cần điền cả SUPABASE_URL và SUPABASE_SECRET_KEY.");
  if (url) {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:")
      throw new Error("SUPABASE_URL phải dùng HTTPS.");
    if (!key.startsWith("sb_secret_"))
      throw new Error(
        "SUPABASE_SECRET_KEY phải là secret key sb_secret_ của backend.",
      );
  }
  return async function saveRsvp(record) {
    if (!url) {
      await mkdir(path.join(root, "server/data"), { recursive: true });
      await appendFile(
        path.join(root, "server/data/rsvps.jsonl"),
        JSON.stringify(record) + "\n",
        "utf8",
      );
      return;
    }
    const response = await request(new URL("/rest/v1/rsvps", url), {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: record.id,
        created_at: record.createdAt,
        name: record.name,
        attendance: record.attendance,
        guests: record.guests,
        message: record.message,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok)
      throw new Error(
        `Supabase không lưu được RSVP (HTTP ${response.status}).`,
      );
  };
}
