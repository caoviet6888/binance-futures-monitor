# R147.1 Independent SUPER BRAIN
- BOT07 entry/trendline/TP/SL/M1 and original Telegram unchanged; remove all passive source-bot candle/order-flow hooks. BOT07 passes a deferred primitive copy of the scenario only.
- Dedicated Web Worker fetches own candles, higher timeframe, 5m CVD, depth and aggregate trades; independent market module fetches OI/funding/spot/Bybit/OKX inside the same worker. No fallback to BOT07 data if unavailable. Browser/connection/exchange IP rate limits remain shared.
- Bounded queues and backoff; incomplete order flow/OFI remain unknown; outcome updates use independent candle polling.
- R147 Telegram header retained for existing relay compatibility. No live orders or credential changes.
