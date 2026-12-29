/**
 * 派发名单数据：取自《MSC所有区域联系人汇总》（由 Excel 清洗生成 contacts.json，勿手改）。
 * 清洗规则：「Global / Ops Team」（总部团队、总部运营 Agency）不是区域收件人，不进派发名单；
 * 站点 / 语言为「/」按没有处理；联系人为空的站点行并入同一国家；国家没有联系人时仍列出但不可勾选。
 */
import raw from './contacts.json';
import type { Country } from './mock';

export interface ContactSite {
  u: string;
  l: string;
}
export interface Contact {
  /** 联系人唯一键：姓名|邮箱（同一个人出现在多个国家时共用，勾选联动） */
  key: string;
  /** 姓名 / 邮箱：一个单元格里写了多个人时按换行拆成多行 */
  names: string[];
  emails: string[];
  role: string;
}
export interface ContactCountry {
  name: string;
  code: string;
  sites: ContactSite[];
  contacts: Contact[];
  /** Excel 里联系人写「—」：与上一行是同一个人，contacts 已补成上一位联系人，表格里与上一行合并单元格 */
  inherited?: boolean;
}
export interface ContactRegion {
  region: string;
  code: string;
  countries: ContactCountry[];
}

export const CONTACT_REGIONS = raw as ContactRegion[];
/** 国家没有联系人 = 与上一行同一个人：补上上一位联系人（该国家同样计入其子单） */
CONTACT_REGIONS.forEach((rg) => {
  let last: Contact | null = null;
  rg.countries.forEach((c) => {
    if (c.contacts.length) last = c.contacts[c.contacts.length - 1];
    else if (last) {
      c.contacts = [last];
      c.inherited = true;
    }
  });
});

/** 一位联系人 = 一个子单，覆盖其对接的全部国家 */
export interface SenderGroup {
  key: string;
  names: string[];
  emails: string[];
  countries: { region: string; country: ContactCountry }[];
}
export const SENDER_GROUPS: SenderGroup[] = (() => {
  const map = new Map<string, SenderGroup>();
  CONTACT_REGIONS.forEach((rg) =>
    rg.countries.forEach((c) =>
      c.contacts.forEach((ct) => {
        if (!map.has(ct.key)) map.set(ct.key, { key: ct.key, names: ct.names, emails: ct.emails, countries: [] });
        map.get(ct.key)!.countries.push({ region: rg.region, country: c });
      }),
    ),
  );
  return Array.from(map.values());
})();

export const ALL_SENDER_KEYS: string[] = SENDER_GROUPS.map((g) => g.key);
/** 名单里的国家总数（含暂无联系人的国家） */
export const SENDER_COUNTRY_TOTAL = CONTACT_REGIONS.reduce((n, rg) => n + rg.countries.length, 0);

const isHttp = (u: string) => /^https?:\/\//.test(u);

/** 把「一位联系人 + 其对接的国家」转成需求单里用的收件人快照（需求详情 / 列表据此显示国家、负责人、站点） */
export function toRecipient(g: SenderGroup): { m: string; e: string; countries: Country[] } {
  const m = g.names.join('、');
  const e = g.emails.join(' / ');
  return {
    m,
    e,
    countries: g.countries.map(({ region, country }) => ({
      c: country.code,
      n: country.name,
      r: region,
      m,
      e,
      s: country.sites.filter((s) => isHttp(s.u)).map((s) => ({ u: s.u, l: s.l })),
    })),
  };
}
