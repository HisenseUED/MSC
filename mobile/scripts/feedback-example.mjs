// 截取轻提示 / 对话框 / 按钮的实际渲染，对照信天翁规范
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const BASE = process.env.BASE ?? "http://localhost:5173";
const OUT = (process.env.OUT ?? "./docs/figma-fidelity") + "/";
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
rmSync(OUT + 'prof', { recursive: true, force: true });
const proc = spawn(CH, ['--headless=new', '--disable-gpu', '--remote-debugging-port=9334', `--user-data-dir=${OUT}prof`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(1500);
const t = await (await fetch('http://127.0.0.1:9334/json')).json();
const ws = new WebSocket(t.find((x) => x.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result ?? m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.value;
const shot = async (n) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${OUT}${n}.png`, Buffer.from(r.data, 'base64')); };
const click = (sel, text) => ev(`(()=>{const el=[...document.querySelectorAll('${sel}')].find(e=>e.textContent.trim().includes('${text}'));if(!el)return 'NOTFOUND';el.click();return 'ok'})()`);
const go = async (h) => { await send('Page.navigate', { url: `${BASE}/#${h}` }); await sleep(1300); };
const box = (sel) => ev(`(()=>{const e=document.querySelector('${sel}');if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {w:Math.round(r.width),h:Math.round(r.height),radius:s.borderRadius,bg:s.backgroundColor,pad:s.padding,font:s.fontSize+'/'+s.lineHeight,color:s.color,border:s.border}})()`);

await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
const r = {};

await go('/'); await click('.van-cell', '账务归属转移'); await sleep(300); r.textToast = await box('.van-toast'); await shot('fb-1-text-toast'); await sleep(2200);
// 1b
await go('/repay/acc-b1');
await ev(`(()=>{document.querySelectorAll('.van-checkbox').forEach(c=>c.click())})()`); await sleep(300);
await ev(`(()=>{const b=[...document.querySelectorAll('.van-button')].find(e=>e.innerText.includes('下一步'));b.disabled=false;b.click()})()`); await sleep(400);

// 底部按钮
await ev(`(()=>{document.querySelectorAll('.van-checkbox').forEach(c=>c.click())})()`); await sleep(2200);
r.footerBtn = await box('.m-footer .van-button');

// 2 图标轻提示 + 3 确认对话框
await go('/merchant');
await click('.m-link', '设为收款账号'); await sleep(600);
r.dialog = await box('.van-dialog'); r.dialogTitle = await box('.van-dialog__header'); r.dialogMsg = await box('.van-dialog__message');
r.cancelBtn = await box('.van-dialog__cancel'); r.confirmBtn = await box('.van-dialog__confirm'); r.overlay = await box('.van-overlay');
await shot('fb-3-confirm');
await click('.van-dialog__confirm', '确认'); await sleep(500);
r.iconToast = await box('.van-toast'); await shot('fb-2-icon-toast');
await sleep(2200);
// 4 富内容对话框 T+0
await click('.van-button', 'T+0'); await sleep(600);
await shot('fb-4-rich-dialog');
r.richDialog = await box('.m-dialog__inner');
await click('.van-dialog__cancel', '取消'); await sleep(400);
r.signBtns = await box('.mc-sign .van-button');
await shot('fb-5-buttons');
// 5 加载提示
await go('/repay/acc-b2'); await click('.van-button', '下一步'); await sleep(800); await click('.van-button', '去支付'); await sleep(1000);
await click('.van-button', '立即支付'); await sleep(200);
r.loadingToast = await box('.van-toast'); await shot('fb-6-loading');
await sleep(1500);
// 6 表单校验错误：示例页（签约表单）已从 demo 移除，按需改成你项目里的表单页：
//   await go('/your/form'); await click('.van-button', '提交'); r.formError = await ev(`[...document.querySelectorAll('.van-field__error-message')].map(e=>e.innerText).join('|')`); await shot('fb-7-form-error');
console.log(JSON.stringify(r, null, 1));
console.log('errors:', errs.length ? errs : 'none');
ws.close(); proc.kill();
