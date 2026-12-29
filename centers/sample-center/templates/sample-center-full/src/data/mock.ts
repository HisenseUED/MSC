/**
 * Mock 数据与业务派生逻辑（纯前端内存数据）
 * 交付对接接口时，把 tasks 的读写替换为接口请求即可。
 */
import { reactive } from 'vue';
import { RAW_TASKS, RAW_SS } from './seed';
import type {
  FlowStatus,
  ProductInfo,
  RawSsRow,
  RawTask,
  Task,
  TaskStatus,
  TaskStore,
  TreeNode,
} from './types';

// ====== 日期工具 ======
const pad2 = (n: number) => (n < 10 ? '0' : '') + n;
export function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
export function addDays(date: string, days: number): string {
  const d = new Date(date.replace(/-/g, '/') + ' 00:00:00');
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
const dnum = (v: string) => (v ? new Date(v.replace(/-/g, '/') + ' 00:00:00').getTime() : 0);
export const slash = (v: string) => (v ? v.replace(/-/g, '/') : '—');

// ====== 任务状态 / 进度 ======
export function statusOf(t: { flow: FlowStatus; start: string; end: string }): TaskStatus {
  const today = todayStr();
  if (t.flow === '暂存') return '暂存';
  if (today < t.start) return t.flow;
  if (today > t.end) return '已结束';
  return '已开始';
}
export function progressOf(t: { start: string; end: string }) {
  const s = dnum(t.start);
  const e = dnum(t.end);
  const now = dnum(todayStr());
  if (now < s) return { pct: 0, label: '未开始', ended: false };
  if (now > e) return { pct: 100, label: '已结束', ended: true };
  const total = Math.max(1, (e - s) / 86400000);
  const done = Math.max(0, (now - s) / 86400000);
  const pct = Math.min(100, Math.round((done / total) * 100));
  return { pct, label: pct + '%', ended: false };
}

/** 由原始记录补齐门店明细的派生字段 */
function buildStores(raw: RawTask): TaskStore[] {
  return raw.stores.map((s, i) => ({
    ...s,
    cat: raw.prod.cat ?? '',
    matGrp: raw.prod.matGrp ?? '',
    mtype: raw.prod.mtype ?? '',
    model: raw.prod.model,
    bd: '自有渠道',
    bu: /专卖/.test(s.store) ? '专卖店' : '非专卖店',
    plm: '—',
    subQty: s.subTime ? 1 : 0,
    subStatus: s.subTime ? '已认购' : '未认购',
    plantStatus: s.plantTime ? '已上样' : '未上样',
    deadline: raw.end,
    sn: '10000' + raw.id.slice(-8) + pad2(i + 1),
    cis: s.code,
  }));
}

function buildTask(raw: RawTask): Task {
  return {
    id: raw.id,
    flow: raw.flow,
    status: statusOf(raw),
    start: raw.start,
    end: raw.end,
    prod: raw.prod,
    products: [{ ...raw.prod, start: raw.start, end: raw.end }],
    stores: buildStores(raw),
  };
}

/** 任务列表（响应式，页面直接增删改） */
export const tasks = reactive<Task[]>(RAW_TASKS.map(buildTask));

export function findTask(id: string): Task | undefined {
  return tasks.find((t) => t.id === id);
}
export function removeTask(id: string) {
  const i = tasks.findIndex((t) => t.id === id);
  if (i >= 0) tasks.splice(i, 1);
}
/** 撤回审批 / 撤回认购：任务回到暂存 */
export function revertToDraft(id: string) {
  const t = findTask(id);
  if (!t) return;
  t.flow = '暂存';
  t.status = statusOf(t);
}

// ====== 新建 / 保存任务 ======
let seq = 6;
function nextTaskId(): string {
  const d = todayStr().replace(/-/g, '');
  return `MDN${d}${String(++seq).padStart(3, '0')}`;
}

/** 门店 CIS 编码：基于路径生成稳定的 8 位模拟编码 */
export function cisCode(path: string): string {
  let h = 0;
  for (let i = 0; i < path.length; i++) h = (h * 31 + path.charCodeAt(i)) >>> 0;
  return 'CIS' + String(10000000 + (h % 90000000));
}

/** 由发布范围（树路径）+ 新品信息组生成 / 更新任务 */
export function saveTask(opts: {
  editId?: string;
  flow: FlowStatus;
  range: string[];
  products: ProductInfo[];
}): Task {
  const first = opts.products[0];
  const start = first.start || todayStr();
  const end = first.end || addDays(start, 30);
  const id = opts.editId || nextTaskId();
  const raw: RawTask = {
    id,
    flow: opts.flow,
    start,
    end,
    prod: { ...first, cat: first.cat ?? '', matGrp: first.matGrp ?? '', mtype: first.model },
    stores: opts.range.map((p) => {
      const seg = p.split('/');
      return {
        store: seg[5] ?? '',
        code: cisCode(p),
        mName: '—',
        mkt: seg[0] ?? '',
        branch: seg[1] ?? '',
        ofc: '—',
        level: seg[4] ?? '',
        gm: '—',
        cat: first.cat ?? '',
        matGrp: first.matGrp ?? '',
        mtype: first.model,
        model: first.model,
        subTime: '',
        plantTime: '',
      };
    }),
  };
  const task = buildTask(raw);
  task.products = opts.products.map((p) => ({ ...p }));
  task.range = [...opts.range];
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx >= 0) tasks.splice(idx, 1, task);
  else tasks.unshift(task);
  return task;
}

// ====== 上样进度统计 ======
export const ssRows: RawSsRow[] = RAW_SS;
export const MGR_PINYIN: Record<string, string> = {
  张伟: 'luojun zw',
  李娜: 'lina ln',
  王强: 'wangqiang wq',
  刘芳: 'liufang lf',
  陈晨: 'chenchen cc',
  赵磊: 'zhaolei zl',
  孙倩: 'tangyue sq',
  周涛: 'zhoutao zt',
};

// ====== 型号 / 系列 ======
/** 系列 → 型号池 */
export const MODEL_POOL: Record<string, string[]> = {
  '27X7N-PRO': ['27X7N-PRO'],
  'BC-95S/A珍珠白': ['BC-95S/A珍珠白', 'BC-95S/星辰灰'],
  'BCD-470WU': ['BCD-470WU'],
  '75D60S-PRO': ['75D60S-PRO'],
  'BC/BD-318HT': ['BC/BD-318HT'],
};
export const SERIES_LIST = Object.keys(MODEL_POOL);
export const MODEL_LIST = Array.from(new Set(Object.values(MODEL_POOL).flat()));

/** 由产品型号反推产品系列（只读字段自动带出） */
export function seriesForModel(model: string): string {
  const m = (model || '').trim();
  if (!m) return '';
  const hit = SERIES_LIST.find((s) => MODEL_POOL[s].includes(m));
  if (hit) return hit;
  let best = '';
  SERIES_LIST.forEach((s) => {
    if (m.includes(s) && s.length > best.length) best = s;
  });
  if (best) return best;
  return m.replace(/\s+(\d+)\s*(寸|英寸)?\s*$/, '').replace(/\s*["”]\s*$/, '').trim();
}

// ====== 组织树（营销中心 / 办事处 / BD / BU / 门店级别 / 门店）======
export const RF_LEVELS = ['mkt', 'branch', 'bd', 'bu', 'level'] as const;
export type RfKey = (typeof RF_LEVELS)[number];

function buildTree(): TreeNode[] {
  const base: TreeNode[] = [
    {
      name: '青岛营销中心',
      children: [
        {
          name: '青岛办事处',
          children: [
            {
              name: 'BD01',
              children: [
                {
                  name: '显示BU',
                  children: [
                    { name: 'S', children: [{ name: '李沧万达店' }, { name: '香港中路店' }] },
                    { name: 'A1', children: [{ name: '崂山体验店' }] },
                  ],
                },
                { name: '激光BU', children: [{ name: 'S', children: [{ name: '万象城店' }] }] },
              ],
            },
            {
              name: 'BD02',
              children: [
                {
                  name: '显示BU',
                  children: [
                    { name: 'A1', children: [{ name: '台东店' }] },
                    { name: 'A2', children: [{ name: '前湾港店' }] },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: '烟台办事处',
          children: [
            {
              name: 'BD03',
              children: [
                { name: '显示BU', children: [{ name: 'S', children: [{ name: '振华商厦店' }] }] },
              ],
            },
          ],
        },
      ],
    },
    {
      name: '济南营销中心',
      children: [
        {
          name: '济南办事处',
          children: [
            {
              name: 'BD04',
              children: [
                {
                  name: '显示BU',
                  children: [
                    { name: 'S', children: [{ name: '泉城路店' }] },
                    { name: 'A1', children: [{ name: '恒隆广场店' }] },
                  ],
                },
                { name: '激光BU', children: [{ name: 'S', children: [{ name: '泉城广场店' }] }] },
              ],
            },
          ],
        },
        {
          name: '临沂办事处',
          children: [
            {
              name: 'BD05',
              children: [
                { name: '显示BU', children: [{ name: 'A1', children: [{ name: '临沂银座店' }] }] },
              ],
            },
          ],
        },
      ],
    },
    {
      name: '广州营销中心',
      children: [
        {
          name: '广州办事处',
          children: [
            {
              name: 'BD06',
              children: [
                {
                  name: '显示BU',
                  children: [
                    { name: 'S', children: [{ name: '天河城店' }] },
                    { name: 'A1', children: [{ name: '白云万达店' }] },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: '深圳办事处',
          children: [
            {
              name: 'BD07',
              children: [
                { name: '激光BU', children: [{ name: 'S', children: [{ name: '正佳广场店' }] }] },
              ],
            },
          ],
        },
      ],
    },
  ];
  // 其余城市同构补足到 32 个营销中心
  const cities = ['北京', '上海', '深圳', '杭州', '南京', '武汉', '成都', '重庆', '西安', '天津', '苏州', '郑州',
    '长沙', '沈阳', '大连', '宁波', '厦门', '福州', '合肥', '南昌', '昆明', '贵阳', '南宁', '哈尔滨',
    '长春', '石家庄', '太原', '兰州', '乌鲁木齐'];
  const branchPool = ['烟台', '临沂', '淄博', '潍坊', '威海', '日照', '泰安', '济宁',
    '东莞', '佛山', '珠海', '惠州', '中山', '汕头', '湛江', '江门'];
  const bus = ['显示BU', '激光BU', '商用显示BU'];
  const levels = ['S', 'A1', 'A2', 'B1'];
  const areas = ['万达广场店', '万象城店', '中央商务区店', '高新科技城店', '老城旗舰店', '新区体验店', '购物中心店', '步行街店', '奥特莱斯店'];
  const list = base.slice();
  cities.forEach((city, ci) => {
    const branches: TreeNode[] = [];
    for (let f = 0; f < 2; f++) {
      const bname = f === 0 ? city + '办事处' : branchPool[(ci + f - 1) % branchPool.length] + '办事处';
      const bds: TreeNode[] = [];
      for (let b = 0; b < 2; b++) {
        const buCount = 1 + ((ci + b + f) % 2);
        const buList: TreeNode[] = [];
        for (let u = 0; u < buCount; u++) {
          let buName = bus[(ci + b + u) % bus.length];
          if (buList.some((x) => x.name === buName)) buName = bus[(ci + b + u + 1) % bus.length];
          const lvCount = 2 + ((ci + b) % 3);
          const lvs: TreeNode[] = [];
          for (let l = 0; l < lvCount; l++) {
            const stores: TreeNode[] = [];
            for (let s = 0; s < 2; s++) {
              const area = areas[(ci * 2 + f * 3 + b * 2 + u + l + s) % areas.length];
              stores.push({ name: `${city}${area}(${f + 1}-${b + 1}-${l + 1}-${s + 1})` });
            }
            lvs.push({ name: levels[l], children: stores });
          }
          buList.push({ name: buName, children: lvs });
        }
        bds.push({ name: 'BD' + ('0' + (b + 1)).slice(-2), children: buList });
      }
      branches.push({ name: bname, children: bds });
    }
    list.push({ name: city + '营销中心', children: branches });
  });
  return list;
}

export interface Leaf {
  path: string;
  seg: string[];
}
function collectLeaves(nodes: TreeNode[], pre: string[] = [], out: Leaf[] = []): Leaf[] {
  nodes.forEach((n) => {
    const arr = pre.concat([n.name]);
    if (n.children && n.children.length) collectLeaves(n.children, arr, out);
    else out.push({ path: arr.join('/'), seg: arr });
  });
  return out;
}
/** 全部门店叶子（路径 = 营销中心/办事处/BD/BU/门店级别/门店） */
export const allLeaves: Leaf[] = collectLeaves(buildTree());

/** 编辑页默认带入的样例范围（原型：配置 1 + 补充样例） */
export const DEFAULT_RANGE: string[] = [
  '青岛营销中心/青岛办事处/BD01/显示BU/S/李沧万达店',
  '青岛营销中心/青岛办事处/BD01/显示BU/S/香港中路店',
  '青岛营销中心/青岛办事处/BD01/显示BU/A1/崂山体验店',
  '济南营销中心/济南办事处/BD04/显示BU/S/泉城路店',
  '青岛营销中心/青岛办事处/BD01/显示BU/S/台东步行街店',
  '青岛营销中心/青岛办事处/BD01/显示BU/A1/市南万象城店',
  '青岛营销中心/青岛办事处/BD02/显示BU/A1/李村嘉岳店',
  '青岛营销中心/青岛办事处/BD02/激光BU/A2/城阳万象汇店',
  '青岛营销中心/青岛办事处/BD02/显示BU/A2/黄岛金沙滩店',
  '济南营销中心/济南办事处/BD03/显示BU/S/泉城广场店',
  '济南营销中心/济南办事处/BD03/显示BU/A1/历下文昌店',
  '济南营销中心/济南办事处/BD04/激光BU/A2/槐荫和谐店',
  '北京营销中心/北京办事处/BD05/显示BU/S/朝阳大悦城店',
  '北京营销中心/北京办事处/BD05/显示BU/A1/海淀中关村店',
  '北京营销中心/北京办事处/BD06/激光BU/A2/丰台万达店',
  '上海营销中心/上海办事处/BD07/显示BU/S/徐家汇店',
  '上海营销中心/上海办事处/BD07/商用显示BU/A1/浦东世纪汇店',
  '上海营销中心/上海办事处/BD08/显示BU/A2/闵行龙湖店',
  '广州营销中心/广州办事处/BD09/显示BU/S/天河正佳店',
  '广州营销中心/广州办事处/BD10/显示BU/A1/白云凯德店',
];

/** 编辑页默认新品信息（原型：配置 1） */
export function defaultProduct(): ProductInfo {
  return {
    theme: 'U8N Pro 旗舰新品认购',
    series: seriesForModel('27X7N-PRO'),
    model: '27X7N-PRO',
    intro: '75英寸 ULED X 旗舰 · 4K 144Hz',
    retail: 8999,
    price: 6299,
    start: '',
    end: '',
    freq: '登录即显示',
  };
}
export function emptyProduct(): ProductInfo {
  return { theme: '', series: '', model: '', intro: '', retail: 0, price: 0, start: '', end: '', freq: '' };
}
