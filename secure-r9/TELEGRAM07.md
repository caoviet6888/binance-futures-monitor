# Telegram riêng cho BOT 07 V4
Worker: viet-robot-bot07-pilot-r11-entry-v4.
Cloudflare Dashboard > Workers & Pages > worker trên > Settings > Variables and Secrets. Thêm dạng Secret:
- BOT07_TELEGRAM_TOKEN: token của bot mới từ @BotFather.
- BOT07_TELEGRAM_CHAT_ID: ID chat đích của bot mới (số có thể âm đối với nhóm).
- BOT07_RELAY_KEY: 64 ký tự hex ngẫu nhiên riêng, không dùng chung key cũ.
Sau khi lưu/deploy Secrets, mở V4, nhập Relay Key riêng, LƯU KEY 07, BẬT TELEGRAM 07, GỬI TIN THỬ 07. Gửi /start cho bot mới trước khi thử.
Token và Chat ID chỉ tồn tại trên Worker; không đưa vào HTML/GitHub/chat. Relay Key được lưu localStorage trên thiết bị nếu bấm lưu. Không fallback sang Telegram tổng. Main07 giữ nguyên relay cũ. Chống trùng server riêng theo key, mã, khung, chiều, Entry; test không gọi Telegram thật. 
