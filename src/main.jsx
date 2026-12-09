import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { event } from "./event";
import "./style.css";
const date = new Date(event.date);
const dateLabel = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
}).format(date);
const timeLabel = new Intl.DateTimeFormat("vi-VN", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Ho_Chi_Minh",
}).format(date);
function Cap() {
  return (
    <svg viewBox="0 0 240 170" fill="none" aria-hidden="true">
      <path
        d="M20 60 120 15l100 45-100 46L20 60Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M57 78v48c35 27 91 27 126 0V78M220 60v68m-6 0h12l4 20h-20l4-20Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="m75 60 45-20 45 20-45 20-45-20Z"
        fill="currentColor"
        opacity=".15"
      />
    </svg>
  );
}
function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, date - now);
  return (
    <div className="countdown">
      {[
        [86400000, "Ngày"],
        [3600000, "Giờ"],
        [60000, "Phút"],
        [1000, "Giây"],
      ].map(([n, label], i) => (
        <div key={label}>
          <strong>
            {String(
              Math.floor(left / n) % (i === 0 ? 1e6 : i === 1 ? 24 : 60),
            ).padStart(2, "0")}
          </strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
function calendar() {
  const stamp = (s) =>
    new Date(s)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const escape = (s) =>
    s
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Graduation Invitation//VI",
    "BEGIN:VEVENT",
    `UID:graduation-${date.getTime()}@invitation.local`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(event.date)}`,
    `DTEND:${stamp(event.end)}`,
    `SUMMARY:${escape("Lễ tốt nghiệp của " + event.graduate)}`,
    `LOCATION:${escape(event.venue + ", " + event.address)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(
    new Blob([body], { type: "text/calendar;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "le-tot-nghiep.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function App() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [page, setPage] = useState(0);
  const pages = ["Thiệp mời", "Lời nhắn", "Thông tin", "Xác nhận"];
  const pageTurnStyle = (index) => ({
    transform:
      page === index
        ? "rotateY(0deg)"
        : page > index
          ? "rotateY(-180deg)"
          : "rotateY(180deg)",
    zIndex: page === index ? 5 : page > index ? 2 : 4,
  });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, guests: 1 }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Chưa thể gửi xác nhận.");
      setDone(true);
      setStatus(result.message);
    } catch (err) {
      setStatus(err.message || "Không kết nối được máy chủ. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <main className="invitation-book" style={{ "--page": page }}>
        <div className="page-controls" aria-label="Điều hướng thiệp">
          <button
            type="button"
            className="page-arrow"
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={page === 0}
            aria-label="Mặt trước"
          >
            ←
          </button>
          <span>
            {pages[page]} <b>{page + 1}</b> / {pages.length}
          </span>
          <button
            type="button"
            className="page-arrow"
            onClick={() =>
              setPage((current) => Math.min(pages.length - 1, current + 1))
            }
            disabled={page === pages.length - 1}
            aria-label="Mặt sau"
          >
            →
          </button>
        </div>
        <section
          className="hero page-panel page-0"
          id="home"
          style={pageTurnStyle(0)}
        >
          <div className="invitation">
            <div className="card-inner">
              <Cap />
              <p className="card-title">Lễ tốt nghiệp</p>
              <div className="card-rule" />
              <p className="card-name">{event.graduate}</p>
              <p className="card-date">{dateLabel}</p>
              <p className="card-note">Rất vui nếu bạn có mặt.</p>
            </div>
            <span className="spark one">✦</span>
            <span className="spark two">✧</span>
          </div>
        </section>
        <div className="ticker page-ribbon">
          LỄ TỐT NGHIỆP <span>✦</span> 26/12/2026 <span>✦</span> HẸN GẶP BẠN{" "}
          <span>✦</span>
        </div>
        <section
          className="letter section page-panel page-1"
          style={pageTurnStyle(1)}
        >
          <p className="eyebrow">GỬI BẠN</p>
          <h2>
            Mình tổ chức lễ tốt nghiệp,
            <br />
            <em>mời bạn đến nhé.</em>
          </h2>
          <p>{event.message}</p>
          <span className="signature">Thân mến, {event.graduate}</span>
        </section>
        <section
          className="details section page-panel page-2"
          id="details"
          style={pageTurnStyle(2)}
        >
          <div>
            <p className="eyebrow">THÔNG TIN BUỔI LỄ</p>
            <h2>
              Thời gian
              <br />
              <em>và địa điểm.</em>
            </h2>
            <Countdown />
            <button className="text-button" onClick={calendar}>
              ＋ Thêm vào lịch
            </button>
          </div>
          <div className="info">
            <article>
              <span>THỜI GIAN</span>
              <h3>
                {timeLabel} · {dateLabel}
              </h3>
              <p>Vui lòng đến trước 30 phút để cùng chụp ảnh.</p>
            </article>
            <article>
              <span>ĐỊA ĐIỂM</span>
              <h3>{event.venue}</h3>
              <p>{event.address}</p>
              {event.mapQuery && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(event.mapQuery)
                  }
                >
                  Xem bản đồ
                </a>
              )}
            </article>
          </div>
        </section>
        <section
          className="rsvp section page-panel page-3"
          id="rsvp"
          style={pageTurnStyle(3)}
        >
          <div>
            <p className="eyebrow">XÁC NHẬN THAM DỰ</p>
            <h2>
              Bạn có
              <br />
              <em>đến không?</em>
            </h2>
            <p>Vui lòng điền thông tin để mình chuẩn bị.</p>
            <div className="small-flower">✳</div>
          </div>
          <div className="form-card">
            {done ? (
              <div className="success" role="status">
                <span>✓</span>
                <h3>Đã nhận phản hồi!</h3>
                <p>{status}</p>
                <button
                  className="text-button"
                  onClick={() => {
                    setDone(false);
                    setStatus("");
                  }}
                >
                  Gửi lại phản hồi
                </button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h3>Xác nhận tham dự</h3>
                <label>
                  Tên của bạn
                  <input
                    name="name"
                    placeholder="Nhập tên của bạn"
                    required
                    maxLength={100}
                    autoComplete="name"
                  />
                </label>
                <label>
                  Bạn có tham dự không?
                  <select name="attendance">
                    <option value="yes">Có, mình sẽ đến</option>
                    <option value="no">Không thể tham dự</option>
                  </select>
                </label>
                <label>
                  Lời nhắn <span>(không bắt buộc)</span>
                  <textarea
                    name="message"
                    placeholder="Nhập lời nhắn"
                    rows="3"
                    maxLength={1000}
                  />
                </label>
                <button className="button gold" disabled={busy}>
                  {busy ? "Đang gửi…" : "Gửi xác nhận"}
                </button>
                <p role="status" className="error">
                  {status}
                </p>
              </form>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
