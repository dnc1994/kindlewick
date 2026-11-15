// Headless playtest helper: node test/shot.mjs <script.js> ; script exports async (page, shot) => {}
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await page.addInitScript(() => { try { localStorage.setItem('kindlewick_help_seen', '1'); } catch (e) { } }); await page.goto('file://' + root + '/dist/index.html');
// Every scripted update also draws a frame, so drawing errors fail the test (a black screen in play was missed without this).
await page.evaluate(() => { const u = update; update = dt => { u(dt); render(.016); }; });
const shot = n => page.screenshot({ path: root + '/test/' + n + '.png' });
const mod = await import(path.resolve(process.argv[2]));
try { await mod.default(page, shot); } catch (e) { console.log('SCRIPT ERROR', e.message); }
console.log(errs.length ? [...new Set(errs)].slice(0, 12).join('\n') : 'no page errors');
await browser.close();
