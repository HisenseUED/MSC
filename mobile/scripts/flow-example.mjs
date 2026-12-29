// 用 CDP 驱动真实点击流程：还款 → 支付方式 → 收银台 → 结果；再校验资金页状态恢复
// 示例：PISO 还款流程。复制后按业务改 step；运行：BASE=http://localhost:5173 OUT=docs/figma-fidelity node flow-example.mjs
const BASE = process.env.BASE ?? 'http://localhost:5173';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = process.env.OUT ?? './docs/figma-fidelity'; // 截图输出目录
const proc = spawn(CH, ['--headless=new', '--disable-gpu', '--remote-debugging-port=9333', '--user-data-dir=/tmp/pisoqa/prof', 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(1500);

const targets = await (await fetch('http://127.0.0.1:9333/json')).json();
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const logs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description ?? ''));
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(m.params.type + ' ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;
const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, 'base64')); };
const clickText = (sel, text) => ev(`(()=>{const el=[...document.querySelectorAll('${sel}')].find(e=>e.textContent.trim().includes('${text}'));if(!el)return 'NOTFOUND ${text}';el.click();return 'ok'})()`);

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });

const step = [];
await send('Page.navigate', { url: '' + BASE + '/#/repay/acc-b2' });
await sleep(1500);
step.push(['repay 页总额', await ev(`document.querySelector('.m-summary')?.innerText.replace(/\\n/g,' ')`)]);
// 改成超额，校验报错
await ev(`(()=>{const i=document.querySelector('.credit__input input');i.value='999999';i.dispatchEvent(new Event('input'));})()`);
await sleep(300);
step.push(['超额校验', await ev(`document.querySelector('.van-field__error-message')?.innerText`)]);
await ev(`(()=>{const i=document.querySelector('.credit__input input');i.value='200000';i.dispatchEvent(new Event('input'));})()`);
await sleep(300);
step.push(['下一步', await clickText('.van-button', '下一步')]);
await sleep(800);
await shot('flow-1-paymethod');
// 线下：不传凭证直接提交 → 应拦截
step.push(['选线下', await clickText('.van-cell', '线下支付')]);
await sleep(300);
step.push(['提交(无凭证)', await clickText('.van-button', '提交还款')]);
await sleep(300);
step.push(['toast', await ev(`document.querySelector('.van-toast')?.innerText`)]);
await sleep(2200);
// 改回线上 → 去支付
await clickText('.van-cell', '线上支付');
await sleep(300);
step.push(['去支付', await clickText('.van-button', '去支付')]);
await sleep(1200);
step.push(['收银台路由', await ev('location.hash')]);
await shot('flow-2-cashier');
step.push(['选支付宝', await clickText('.m-pay__item', '支付宝')]);
await sleep(200);
step.push(['立即支付', await clickText('.van-button', '立即支付')]);
await sleep(2200);
step.push(['结果路由', await ev('location.hash')]);
await shot('flow-3-result');
step.push(['结果文案', await ev(`document.querySelector('.result__title')?.innerText`)]);
// 资金页：济南瑞通钱包应恢复
await clickText('.van-button', '查看资金');
await sleep(1200);
step.push(['冻结提示是否消失', await ev(`!document.querySelector('.acc-alert')`)]);
await shot('flow-4-fund-after');

// 授信新建：选冲突品线
await send('Page.navigate', { url: '' + BASE + '/#/credit/edit' });
await sleep(1200);
await clickText('.van-field', '客户');
await sleep(500);
await clickText('.van-picker__confirm', '确认');
await sleep(400);
await clickText('.van-field', '适用品线');
await sleep(500);
await clickText('.sheet .van-cell', '海信冰箱');
await sleep(200);
await clickText('.sheet__btn', '确定');
await sleep(400);
step.push(['品线冲突校验', await ev(`document.querySelector('.van-field__error-message')?.innerText`)]);
await shot('flow-5-credit-conflict');

// 商户号：同步 + 设为收款账号弹窗
await send('Page.navigate', { url: '' + BASE + '/#/merchant' });
await sleep(1200);
await clickText('.m-link', '同步签约状态');
await sleep(1200);
step.push(['同步后审核中数量', await ev(`[...document.querySelectorAll('.m-tag')].filter(t=>t.innerText==='审核中').length`)]);
await clickText('.m-link', '设为收款账号');
await sleep(600);
await shot('flow-6-merchant-dialog');
step.push(['弹窗', await ev(`document.querySelector('.van-dialog__message')?.innerText`)]);

console.log(step.map(([k, v]) => `${k}: ${v}`).join('\n'));
console.log('--- console errors/exceptions ---\n' + (logs.join('\n') || '(none)'));
ws.close();
proc.kill();
