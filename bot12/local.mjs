import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_bot12.sql','utf8'))
db.exec(readFileSync('drizzle/0001_briefs.sql','utf8'))
export const DB={prepare(sql){const q=db.prepare(sql);let args=[];return {bind(...a){args=a;return this},first(){return q.get(...args)},all(){return {results:q.all(...args)}},run(){return {meta:q.run(...args)}}}},batch(items){return items.map(x=>x.run())}}
db.exec(readFileSync('drizzle/0002_outlook.sql','utf8'))
db.exec(readFileSync('drizzle/0003_impact.sql','utf8'))
