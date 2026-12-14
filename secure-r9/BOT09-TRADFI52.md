# BOT 09 TRADFI 52W — R112 isolated pilot

Base: 19dd0d5526cc91b0bae9202382950dc573470c9f. Existing LAB Worker and PC branch are not modified. CI only; no production deployment.
- TradFi USDT perpetual universe follows exchange contract type. 364 complete UTC daily bars, excluding today, required; missing days never called 52W.
- Try Binance index history if futures history is short; label reference separately and do not Telegram-alert on mixed instrument prices. Independent underlying stock/ETF/metal data feed is not integrated yet.
- 30-second scan, three concurrent requests, history cached, no auto-start, no real or paper orders; stale quotes excluded.
- Telegram uses the existing private token/chat server configuration but a separate authenticated /relay09/alert and guard namespace, opt-in, 24-hour dedupe. Key only in memory.
- UI is a separate collapsible panel; chart overlays and Bot07 MTF integration are not part of this first pilot.
- For deployment create a separately named Worker and configure its own authentication and relay secrets, then run regression/browser tests. Do not deploy the inherited wrangler config to the original Worker from this branch.
