/**
 * 轻量中英文切换（不引入第三方库）
 * - 以「中文原文」作为 key：t('工作台') → 中文模式原样返回，英文模式查词典；查不到则回退中文原文。
 * - 词典分两份：en-ui.ts（界面文案，手写，以《Global Website Operations Prototype (EN).html》的字段翻译为准）、
 *   en-data.ts（演示数据：国家 / 负责人 / 需求名称 / 描述 / 日志 / 消息，由中英文原型的同一批数据逐项对齐自动生成）。
 * - key 里可带 {name} 占位符：
 *     · 界面模板：t('共 {n} 条', { n: 7 })
 *     · 数据里已拼好的句子（如流转日志「需求已发送至 迈克尔·布朗 邮箱（美国）」）：按模板正则匹配，捕获到的片段（人名 / 国家）再递归翻译。
 */
import { ref } from 'vue';
import { EN_UI } from './en-ui';
import { EN_DATA } from './en-data';

export type Locale = 'zh' | 'en';
const STORAGE_KEY = 'material-center-locale';

function initialLocale(): Locale {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
}
export const locale = ref<Locale>(initialLocale());
export const isEn = () => locale.value === 'en';

export function setLocale(l: Locale) {
  locale.value = l;
  try {
    localStorage.setItem(STORAGE_KEY, l);
  } catch {
    /* 隐私模式下忽略 */
  }
  document.documentElement.lang = l === 'en' ? 'en' : 'zh-CN';
}
document.documentElement.lang = locale.value === 'en' ? 'en' : 'zh-CN';

const HAS_CJK = /[\u4e00-\u9fff]/;
const PLACEHOLDER = /\{(\w+)\}/g;

/** 精确词典：界面文案优先于数据文案 */
const EXACT: Record<string, string> = { ...EN_DATA, ...EN_UI };

/** 带占位符的 key → 正则（用于匹配数据里已拼好的句子） */
interface Pattern {
  re: RegExp;
  tpl: string;
}
const escapeRe = (s: string) => s.replace(/[.*+?^$|()[\]\\]/g, '\\$&');
const PATTERNS: Pattern[] = Object.keys(EXACT)
  .filter((k) => /\{\w+\}/.test(k))
  .map((k) => ({
    re: new RegExp(
      '^' +
        k
          .split(/(\{\w+\})/)
          .map((part) => {
            const m = /^\{(\w+)\}$/.exec(part);
            return m ? `(?<${m[1]}>.+?)` : escapeRe(part);
          })
          .join('') +
        '$',
    ),
    tpl: EXACT[k],
  }));

const cache = new Map<string, string>();

function lookupEn(text: string): string {
  const hit = EXACT[text];
  if (hit !== undefined) return hit;
  if (!HAS_CJK.test(text)) return text;
  const cached = cache.get(text);
  if (cached !== undefined) return cached;
  let out = text;
  for (const p of PATTERNS) {
    const m = p.re.exec(text);
    if (m && m.groups) {
      const g = m.groups;
      out = p.tpl.replace(PLACEHOLDER, (_, name: string) => translateValue(g[name] ?? ''));
      break;
    }
  }
  cache.set(text, out);
  return out;
}

/** 捕获到的片段（人名 / 国家 / 列表）翻译：「、」分隔的列表逐项翻译 */
function translateValue(v: string): string {
  if (!HAS_CJK.test(v)) return v;
  if (EXACT[v] !== undefined) return EXACT[v];
  if (v.includes('、')) return v.split('、').map((x) => lookupEn(x)).join(', ');
  return lookupEn(v);
}

/** 翻译 + 占位符替换。params 的值原样代入（调用方自己决定是否已翻译）。 */
export function t(text: string, params?: Record<string, string | number>): string {
  const out = locale.value === 'en' ? lookupEn(text) : text;
  return params ? out.replace(PLACEHOLDER, (_, k: string) => (k in params ? String(params[k]) : `{${k}}`)) : out;
}

/** 取翻译后的模板原文（保留 {name} 占位符），给 Tr 组件拆分用 */
export function tpl(text: string): string {
  return locale.value === 'en' ? lookupEn(text) : text;
}

/** 列表类数据的翻译：数组 → 逗号 / 顿号连接 */
export const tJoin = (arr: string[]): string => arr.map((x) => t(x)).join(locale.value === 'en' ? ', ' : '、');
/** 已用「、」拼好的字符串（如国家 / 负责人列表）逐项翻译 */
export const tList = (s: string): string => (s ? tJoin(s.split('、')) : s);
