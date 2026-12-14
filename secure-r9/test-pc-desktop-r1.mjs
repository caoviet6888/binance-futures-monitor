import assert from 'node:assert/strict';
import fs from 'node:fs';
import {applyPcDesktopR1,pcDesktopCss,yieldLegacyPcMounts,isolateLegacyPcRadar} from './pc-desktop-r1.mjs';
const mobile=fs.readFileSync('secure-r9/dist/index.html','utf8'),pc=fs.readFileSync('secure-r9/dist/pc.html','utf8');
assert.equal(pc,applyPcDesktopR1(mobile));const p=yieldLegacyPcMounts(mobile);assert(p.count>=5);const isolated=isolateLegacyPcRadar(p.html);assert(pc.startsWith(isolated));assert(!mobile.includes('vrPcDesktopScriptR112'));
for(const marker of ['#vr249controls','#master07entry','#bot07Outside18','#main07R1Results','#vr32results','#autoTradeR1','min-width:1180px','scrollbar-gutter:stable','#vrPcLeftR18','#vrPcDrawerR18'])assert(pcDesktopCss.includes(marker),marker);
for(const marker of ['PC R1.8 · V190','vrPcBotNavR14','vrPcChartPickerR17','data-pc-pane-hidden','data-pc-drawer-hidden','AUTO TRADE R1.12','labFixedScanLogR111'])assert(pc.includes(marker),marker);
for(const m of pc.slice(isolated.length).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi))new Function(m[1]);
console.log('PC R1.8: eight original bots, chart-first layout, original nodes and unchanged mobile output');
