# BOT 07 — SOS ENTRY

Adds one independent toggle to BOT 07's Telegram controls on the existing
`viet-robot-r157-dev` deployment. It defaults to OFF and saves its own preference.
The existing Telegram Entry/TP/SL and volatility SOS switches retain their settings.

When enabled, the observer reads the current locked, confirmed BOT 07 plans and
the existing live quote. LONG warns on Entry touch or penetration below Entry;
SHORT warns on touch or penetration above Entry. It uses BOT 07's existing
Entry tolerance: `max(Entry * 1e-8, 0.02 * ATR)`. Quotes must be at most 5 seconds old.
It honors AUTO running state, selected frames/directions and the existing SOS
symbol checkboxes. Closing or pausing BOT 07 stops new alerts.

TOUCH and BREAK are distinct events. Repeated oscillation does not create new
alerts for the same scenario. A direct jump through Entry emits BREAK; an unsent
TOUCH is coalesced into BREAK. Replaced/expired plans and stale quotes cannot send
queued alerts. An observed BREAK is retained if the same quote also retires the
same plan at SL. Messages identify BOT 07, symbol, frame, side, Entry, observed
price, TP1, SL and quote time. They do not confirm a filled order.

Uses the existing authenticated `/relay07/status` and `/relay07/alert` route and
server deduplication. No Worker, secret, wrangler setting, trading algorithm,
plan, paper position, or other bot is changed. Local acknowledged IDs persist
across refresh; server deduplication protects retries and simultaneous tabs.
No real Telegram messages are sent by the automated tests.

The browser must remain active and receive live data; iOS background suspension
can pause monitoring. This is not a new server-side price monitor.

Validation: `node secure-r9/test-bot07-entry-sos.mjs`, the browser suite in
`.github/test-bot07-entry-sos-browser.mjs`, and the existing deployment regression
suite. Deployment runs all checks before publishing to the existing URL.
