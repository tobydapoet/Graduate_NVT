export function validateRsvp(body) {
  if (!body || typeof body !== "object")
    return { error: "Dữ liệu không hợp lệ." };
  const { name, attendance, guests, message = "" } = body;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100)
    return { error: "Vui lòng nhập tên từ 1 đến 100 ký tự." };
  if (!["yes", "no"].includes(attendance))
    return { error: "Vui lòng chọn trạng thái tham dự." };
  if (!Number.isInteger(guests) || guests < 1 || guests > 5)
    return { error: "Số người tham dự phải từ 1 đến 5." };
  if (typeof message !== "string" || message.length > 1000)
    return { error: "Lời nhắn tối đa 1.000 ký tự." };
  return {
    value: {
      name: name.trim(),
      attendance,
      guests: attendance === "yes" ? guests : 0,
      message: message.trim(),
    },
  };
}
