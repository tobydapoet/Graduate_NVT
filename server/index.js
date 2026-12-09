import express from "express";
import { createServer as createViteServer } from "vite";
import { existsSync } from "node:fs";
import { createRsvpStore } from "./storage.js";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { validateRsvp } from "./validation.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (existsSync(path.join(root, ".env")))
  process.loadEnvFile(path.join(root, ".env"));
const saveRsvp = createRsvpStore({ root });
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "8kb" }));
const attempts = new Map();
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, value] of attempts)
    if (now > value.until) attempts.delete(key);
}, 60000);
cleanup.unref();
app.post("/api/rsvp", async (req, res, next) => {
  const key = req.ip;
  const now = Date.now();
  let rate = attempts.get(key);
  if (!rate || now > rate.until) {
    rate = { count: 0, until: now + 60000 };
    attempts.set(key, rate);
  }
  if (++rate.count > 10)
    return res
      .status(429)
      .json({ error: "Bạn đã gửi nhiều lần. Vui lòng thử lại sau một phút." });
  const result = validateRsvp(req.body);
  if (result.error) return res.status(400).json({ error: result.error });
  try {
    await saveRsvp({
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      ...result.value,
    });
    res
      .status(201)
      .json({
        message:
          result.value.attendance === "yes"
            ? "Mình đã ghi nhận lời hẹn. Hẹn gặp bạn trong ngày đặc biệt nhé!"
            : "Mình đã nhận được lời nhắn. Cảm ơn bạn đã dành tình cảm cho mình!",
      });
  } catch (err) {
    next(err);
  }
});
app.use("/api", (_req, res) =>
  res.status(404).json({ error: "Không tìm thấy API." }),
);
if (process.argv.includes("--production")) {
  app.use(express.static(path.join(root, "dist")));
  app.get("*", (_req, res) => res.sendFile(path.join(root, "dist/index.html")));
} else {
  const vite = await createViteServer({
    root,
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
app.use((err, _req, res, _next) => {
  const bad = err.type === "entity.too.large" || err instanceof SyntaxError;
  res
    .status(bad ? 400 : 500)
    .json({
      error: bad
        ? "Dữ liệu gửi lên không hợp lệ."
        : "Chưa thể lưu xác nhận. Vui lòng thử lại sau.",
    });
});
const port = Number(process.env.PORT || 3000);
app.listen(port, "127.0.0.1", () =>
  console.log(`Website: http://localhost:${port}`),
);
