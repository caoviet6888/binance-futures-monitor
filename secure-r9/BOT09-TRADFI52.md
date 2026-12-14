# BOT 09 TRADFI 52W — R112 isolated pilot

Base: 19dd0d5526cc91b0bae9202382950dc573470c9f. Existing LAB Worker and PC branch are not modified. CI only; no production deployment.
- TradFi USDT perpetual universe follows exchange contract type. 364 complete UTC daily bars, excluding today, required; missing days never called 52W.
- Try Binance index history if futures history is short; compare only to the current index quote, label both price sources separately, and do not Telegram-alert on reference-only signals. Independent underlying stock/ETF/metal data feed is not integrated yet.
- 30-second scan, three concurrent requests, history cached, no auto-start, no real or paper orders; stale quotes excluded.
- Telegram uses the existing private token/chat server configuration but a separate authenticated /relay09/alert and guard namespace, opt-in, 24-hour dedupe. Key only in memory.
- UI is a separate collapsible panel; chart overlays and Bot07 MTF integration are not part of this first pilot.
- The branch config names an independent Worker: viet-robot-r112-tradfi52. Before deployment configure its own APP_PASSWORD, APP_SESSION_KEY, BOT07_RELAY_KEY, BOT07_TELEGRAM_TOKEN and BOT07_TELEGRAM_CHAT_ID securely in Cloudflare. No secrets are stored in this repository. CI does not deploy; the new Worker has not been published.
