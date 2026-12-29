<script setup lang="ts">
/**
 * 派发名单（全球派发表单）：数据取自《MSC所有区域联系人汇总》
 * 外层是 Arco 表格的展开行形式：一行一个大区（汇总），点行首展开图标查看该大区下的联系人明细；
 * 明细表列顺序不变：勾选 → 区域负责人（= Excel 的「联系人」）→ 邮箱 → 国家 → 官网站点 → 语言。
 * 勾选以联系人为单位（同一个人出现在多个国家时联动）；同一国家有多位联系人时，国家 / 站点 / 语言合并单元格。
 * 国家暂无联系人时仍列出，但不可勾选。
 */
import { computed, ref } from 'vue';
import { IconDown, IconRight } from '@arco-design/web-vue/es/icon';
import { isEn, t } from '@/i18n';
import Tr from '@/i18n/Tr.vue';
import { ALL_SENDER_KEYS, CONTACT_REGIONS, SENDER_COUNTRY_TOTAL, type ContactCountry, type ContactSite } from '@/data/contacts';

const selected = defineModel<string[]>('selected', { required: true });

interface DetailRow {
  key: string;
  /** 联系人键；国家暂无联系人时为 null（不可勾选） */
  pk: string | null;
  names: string[];
  emails: string[];
  /** 大区总负责人（Excel 中标绿）：底色区别于其他人 */
  lead: boolean;
  country: string;
  sites: ContactSite[];
  /** 该国家的第一行：国家 / 站点 / 语言合并单元格的起点 */
  first: boolean;
  span: number;
  /** 与上一行同一个人：联系人三列并入上方单元格，不再单独显示 */
  cont: boolean;
  /** 联系人三列（勾选 / 姓名 / 邮箱）的合并行数，含后面承接的国家 */
  cspan: number;
  /** 国家的唯一键，用于统计「已选国家」 */
  ck: string;
}
interface RegionInfo {
  region: string;
  code: string;
  countries: ContactCountry[];
  personKeys: string[];
  siteCount: number;
  langs: string[];
  rows: DetailRow[];
}

const isHttp = (u: string) => /^https?:\/\//.test(u);

const regions: RegionInfo[] = CONTACT_REGIONS.map((rg) => {
  const rows: DetailRow[] = [];
  rg.countries.forEach((c) => {
    const ck = `${rg.region}|${c.name}`;
    const list = c.contacts.length ? c.contacts : [null];
    list.forEach((ct, i) => {
      rows.push({
        key: `${ck}-${i}`,
        pk: ct ? ct.key : null,
        names: ct ? ct.names : [],
        emails: ct ? ct.emails : [],
        lead: ct?.role === '大区总负责人',
        country: c.name,
        sites: c.sites,
        first: i === 0,
        span: list.length,
        cont: !!c.inherited,
        cspan: 1,
        ck,
      });
    });
  });
  rows.forEach((r, i) => {
    if (!r.cont) return;
    let j = i - 1;
    while (rows[j].cont) j--;
    rows[j].cspan++;
  });
  const personKeys = Array.from(new Set(rg.countries.flatMap((c) => c.contacts.map((x) => x.key))));
  return {
    region: rg.region,
    code: rg.code,
    countries: rg.countries,
    personKeys,
    siteCount: rg.countries.reduce((n, c) => n + c.sites.filter((s) => isHttp(s.u)).length, 0),
    langs: Array.from(new Set(rg.countries.flatMap((c) => c.sites.map((s) => s.l).filter(Boolean)))),
    rows,
  };
});

/* ───── 勾选（以联系人为单位） ───── */
const isSel = (key: string) => selected.value.includes(key);
function toggle(key: string, v: boolean) {
  const set = new Set(selected.value);
  if (v) set.add(key);
  else set.delete(key);
  selected.value = Array.from(set);
}
const onCheck = (key: string, v: unknown) => toggle(key, v === true);
/** 三态全选：全选 / 部分选（半选）/ 全不选；半选状态下点击为全选 */
const onAll = (v: unknown) => {
  selected.value = v === true ? [...ALL_SENDER_KEYS] : [];
};
const selPersons = computed(() => ALL_SENDER_KEYS.filter(isSel));
const allOn = computed(() => selPersons.value.length === ALL_SENDER_KEYS.length);
const noneOn = computed(() => selPersons.value.length === 0);
/** 已选联系人覆盖的国家：国家下有任意一位被勾选即算 */
const coveredCountries = (rows: DetailRow[]) => new Set(rows.filter((r) => r.pk && isSel(r.pk)).map((r) => r.ck)).size;
const selCountries = computed(() => coveredCountries(regions.flatMap((r) => r.rows)));
const regionStat = (r: RegionInfo) => ({ p: r.personKeys.filter(isSel).length, c: coveredCountries(r.rows) });

/* ───── 展开 / 收起（Arco 表格展开行，默认全部展开） ───── */
const expandedKeys = ref<string[]>(regions.map((r) => r.region));
const allCollapsed = computed(() => expandedKeys.value.length === 0);
const toggleAll = () => {
  expandedKeys.value = allCollapsed.value ? regions.map((r) => r.region) : [];
};

const toggleOne = (k: string) => {
  expandedKeys.value = expandedKeys.value.includes(k) ? expandedKeys.value.filter((x) => x !== k) : [...expandedKeys.value, k];
};
const siteText = (s: ContactSite) => (isHttp(s.u) ? s.u.replace('https://', '') : t(s.u));
const join = (arr: string[]) => arr.map((x) => t(x)).join(isEn() ? ', ' : '、');

defineExpose({ selCountries, selPersons });
</script>

<template>
  <div class="sender">
    <div class="sender__bar">
      <div class="sender__acts">
        <a-checkbox :model-value="allOn" :indeterminate="!allOn && !noneOn" @change="onAll">{{ t('全选') }}</a-checkbox>
        <a-link @click="toggleAll">{{ allCollapsed ? t('展开全部明细') : t('收起全部明细') }}</a-link>
      </div>
      <span class="sender__count">
        <Tr k="已选 {p} 位区域负责人 · {c} / {n} 个国家" :params="{ n: SENDER_COUNTRY_TOTAL }">
          <template #p><b>{{ selPersons.length }}</b></template>
          <template #c><b>{{ selCountries }}</b></template>
        </Tr>
      </span>
    </div>

    <div class="sender__wrap">
      <table class="gt">
        <colgroup>
          <col style="width: 200px" />
          <col style="width: 48px" />
          <col />
          <col style="width: 250px" />
          <col style="width: 130px" />
          <col style="width: 260px" />
          <col style="width: 130px" />
        </colgroup>
        <thead>
          <tr>
            <th>{{ t('大区') }}</th>
            <th></th>
            <th>{{ t('区域负责人') }}</th>
            <th>{{ t('邮箱') }}</th>
            <th>{{ t('国家') }}</th>
            <th>{{ t('官网站点') }}</th>
            <th>{{ t('语言') }}</th>
          </tr>
        </thead>
        <tbody v-for="rg in regions" :key="rg.region">
          <template v-if="expandedKeys.includes(rg.region)">
            <tr v-for="(r, i) in rg.rows" :key="r.key">
              <td v-if="i === 0" class="gt__region" :rowspan="rg.rows.length">
                <div class="region__box">
                  <div class="region__name">
                    <IconDown class="region__arrow" role="button" :aria-label="t('收起全部明细')" @click="toggleOne(rg.region)" />
                    {{ t(rg.region) }}
                  </div>
                  <div class="region__code">REGION-{{ rg.code }}</div>
                  <div class="region__stat">
                    <Tr k="已选 {p} 位负责人 · {c} 个国家">
                      <template #p><b class="num">{{ regionStat(rg).p }}</b></template>
                      <template #c><b class="num">{{ regionStat(rg).c }}</b></template>
                    </Tr>
                  </div>
                  <div class="region__total">{{ t('{n} 位负责人', { n: rg.personKeys.length }) }} · {{ t('{n} 个国家', { n: rg.countries.length }) }}</div>
                </div>
              </td>
              <td v-if="!r.cont" class="gt__cb" :rowspan="r.cspan">
                <a-checkbox
                  v-if="r.pk"
                  :model-value="isSel(r.pk)"
                  :aria-label="t('选择 {m}', { m: join(r.names) })"
                  @change="onCheck(r.pk, $event)"
                />
                <a-checkbox v-else disabled :aria-label="t('暂无联系人')" />
              </td>
              <td v-if="!r.cont" :rowspan="r.cspan">
                <template v-if="r.names.length"><div v-for="(n, k) in r.names" :key="k" class="gt__name">{{ t(n) }}<span v-if="r.lead" class="lead-tag">{{ t('全站') }}</span></div></template>
                <span v-else class="muted">—</span>
              </td>
              <td v-if="!r.cont" class="gt__email" :rowspan="r.cspan">
                <template v-if="r.emails.length"><div v-for="(e, k) in r.emails" :key="k">{{ e }}</div></template>
                <span v-else class="muted">—</span>
              </td>
              <template v-if="r.first">
                <td :rowspan="r.span">{{ t(r.country) }}</td>
                <td :rowspan="r.span">
                  <template v-if="r.sites.length"><div v-for="s in r.sites" :key="s.u">{{ siteText(s) }}</div></template>
                  <span v-else class="muted">—</span>
                </td>
                <td :rowspan="r.span">
                  <template v-if="r.sites.length"><div v-for="s in r.sites" :key="s.u">{{ s.l ? t(s.l) : '—' }}</div></template>
                  <span v-else class="muted">—</span>
                </td>
              </template>
            </tr>
          </template>
          <tr v-else>
            <td class="gt__region">
              <div class="region__box">
                <div class="region__name">
                  <IconRight class="region__arrow" role="button" :aria-label="t('展开全部明细')" @click="toggleOne(rg.region)" />
                  {{ t(rg.region) }}
                </div>
                <div class="region__code">REGION-{{ rg.code }}</div>
              </div>
            </td>
            <td colspan="6" class="gt__sum">
              {{ t('{n} 位负责人', { n: rg.personKeys.length }) }} · {{ t('{n} 个国家', { n: rg.countries.length }) }} ·
              <Tr k="已选 {p} 位负责人 · {c} 个国家">
                <template #p><b class="num">{{ regionStat(rg).p }}</b></template>
                <template #c><b class="num">{{ regionStat(rg).c }}</b></template>
              </Tr>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.sender__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.sender__acts {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sender__count {
  font-size: 12px;
  color: var(--color-text-3);
}
.sender__count b,
.num {
  color: rgb(var(--primary-6));
}
.sender__wrap {
  max-height: 560px;
  overflow: auto;
  border: 1px solid var(--color-neutral-3);
  border-radius: var(--border-radius-large);
}
.gt {
  width: 100%;
  min-width: 1060px;
  table-layout: auto;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 14px;
  color: var(--color-text-1);
}
.gt th,
.gt td {
  padding: 9px 16px;
  text-align: left;
  vertical-align: middle;
  border-left: 1px solid var(--color-neutral-3);
  border-bottom: 1px solid var(--color-neutral-3);
  word-break: break-all;
}
.gt th:first-child,
.gt td.gt__region {
  border-left: 0;
}
.gt__name {
  white-space: nowrap;
}
.lead-tag {
  margin-left: 8px;
  padding: 0 6px;
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  vertical-align: 1px;
  color: rgb(var(--primary-6));
  background: rgb(var(--primary-1));
  border-radius: var(--border-radius-small);
}
.gt th {
  position: sticky;
  top: 0;
  z-index: 3;
  height: 40px;
  box-sizing: border-box;
  background: var(--color-fill-2);
  font-weight: 500;
  color: var(--color-text-2);
}
.gt__cb {
  padding-left: 0 !important;
  padding-right: 0 !important;
  text-align: center !important;
}
.gt__region {
  vertical-align: top !important;
  background: var(--color-fill-1);
}
/* 锁定：滚动时大区信息贴在表头下方，随大区范围滚出 */
.region__box {
  position: sticky;
  top: 50px;
}
.region__arrow {
  margin-right: 4px;
  font-size: 12px;
  color: var(--color-text-3);
  cursor: pointer;
}
.region__stat,
.region__total {
  margin-top: 4px;
  font-size: 12px;
  line-height: 18px;
  color: var(--color-text-3);
}
.region__stat {
  margin-top: 8px;
}
.gt__sum {
  color: var(--color-text-3);
  font-size: 12px;
}
.region__name {
  font-weight: 600;
  color: var(--color-text-1);
}
.region__code {
  font-size: 12px;
  color: var(--color-text-3);
}
.muted {
  color: var(--color-text-3);
}
</style>
