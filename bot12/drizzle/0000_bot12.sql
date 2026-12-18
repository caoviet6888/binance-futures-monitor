CREATE TABLE scans (sym TEXT NOT NULL, slot INTEGER NOT NULL, stamp INTEGER NOT NULL, price REAL NOT NULL, score INTEGER, weight INTEGER NOT NULL, info TEXT NOT NULL, after_price REAL, alert TEXT NOT NULL DEFAULT '', PRIMARY KEY (sym,slot));
--> statement-breakpoint
CREATE TABLE notify (id INTEGER PRIMARY KEY, config TEXT NOT NULL);
