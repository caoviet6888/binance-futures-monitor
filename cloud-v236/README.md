# VIET ROBOT CLOUD V236 (test)
Runs the unchanged V235 scanner in headless Chromium on a cloud background worker. No PC/iPhone screen or Cloudflare Worker needed for this mode. V235 remains a separate manual UI. No trading orders.
## Render setup
1. https://dashboard.render.com/ → New → Background Worker → connect GitHub repo caoviet6888/binance-futures-monitor, main.
2. Docker runtime. Leave Root Directory blank; Dockerfile Path cloud-v236/Dockerfile; Docker Build Context root (.). Select a paid instance with enough memory for Chromium (2 GB recommended as a starting point; not benchmarked). One instance only; disable auto-deploy if desired.
3. Private environment variables: TELEGRAM_BOT_TOKEN = new BotFather token; TELEGRAM_CHAT_ID = your numeric chat ID. If missing chat ID, deploy in discovery mode (no scanner); send /start to your own bot, read the ID from private service Logs, then set TELEGRAM_CHAT_ID and redeploy.
4. Optional SCAN_GROUPS=large and SCAN_FRAMES=3m,5m,15m,1h,4h,6h,8h,12h,1d. Supported group IDs are in V235; custom list not supported here.
5. Deploy. Watch logs and first successful scan notification. Stop V235 manual auto scanning to avoid duplicate alerts. Persistent state optional: attach disk writable by pwuser, set STATE_DIR to its writable directory; default /tmp persists across browser restarts but not necessarily redeploys.
6. Stop or suspend service in dashboard when not needed. Hosting may cost money; region must permit Binance Futures data and Telegram API. Do not bypass geographic restrictions.
## Scope
Token stays in Node process, not browser or GitHub; browser relay route is intercepted locally, no public endpoint. Single-instance dedupe plus V235 dedupe; not exactly-once on network failure. Browser watchdog, restart and logs included. iPhone V235 UI is not a remote controller or mirror of cloud state; configure via dashboard env. No live deployment or real API/Telegram test yet; needs user account, secrets and runtime verification. GitHub Pages source is V235 path, not immutable; maintain it separately.
