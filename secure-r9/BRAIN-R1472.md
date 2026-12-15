# R147.2 · Anti-duplicate + bot audit
- Stable signal identity from source/symbol/timeframe/direction, outcome, and levels; ignores live price, score, producer IDs. Local near-equal tolerance min(0.01% entry, 5% initial stop distance); stable rounded content server guard across tabs.
- In-flight exclusion; one pending revision per lane; known 429 bounded retry; ambiguous delivery remains blocked to avoid duplicates.
- BOT02–06 source handoff only after valid/fresh/active, not past TP1/SL, correct owner, selected side/frame/universe. Original signal calculations unchanged.
- Source counters for BOT01–09 in analysis panel. BOT09 daily session signals remain separate, no invented entry/TP/SL. BOT08 remains paper-only.
- Original Telegram routes/keys and BOT07 trend/M1 logic unchanged. Independent worker continues own data; no actual device/market tests in this commit.
