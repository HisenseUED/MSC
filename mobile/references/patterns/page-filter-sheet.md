# 底部弹窗 · 综合筛选（MFilterSheet）

来源：融合项目设计稿 `fDUOekCZB3Iq6MEB69sTBH` node `1537:128212`「底部弹窗_综合筛选」。示例页：PISO 转款清账记录（`pages/Ledger`）。

## 何时用
- 列表页筛选维度 ≥ 3 个时，「筛选」入口与下拉筛选栏**合并在同一条 FilterBar 里**（营销云 `S8QYNfrcCBwMcjiuhUlJZT` 5351:6668），不放导航栏右上角：
  `<MFilterBar align="start">` 左侧下拉项左对齐（每项 pl16，文字与箭头间距 2），`#action` 放 `MFilterButton`（14「筛选」+ 12 icon/筛选，gap 4，px16），前置 1×16 `#E5E6EB` 竖分隔垂直居中。
- 下拉项放高频维度（如交易类型/账户类型），与弹窗共用同一份筛选状态；`MFilterButton :active` 只统计弹窗独有维度。

## 结构与规格
- 白底顶部圆角 16，高 628（最大 85%）；标题栏 46「筛选」16 Medium 居中 + 右侧 22 灰圆关闭（`popup-close.svg`）。
- 左侧导航 80 宽、`#F2F3F5` 底；当前项白底 + 右侧圆角 8 + 主色 14 Medium + 左侧 3×16 主色竖条；点击滚动到对应分组，滚动时联动高亮。
- 右侧内容区 `padding: 12 8 24`，分组间距 24；分组标题 14 Medium，选项超过 2 行时右侧「展开 / 收起」12 Medium text-3 + 箭头。
- 选项按钮 h32 r16 12 号，列间 4 行间 8；未选 fill-2 底；已选 `--m-primary-soft` 底 + 0.5 主色边框 + 主色 Medium。`cols` 控制每行个数（长文案用 1）。
- 输入类分组（`type: 'input'`）：fill-2 底 r16 h32 输入框。
- 底部「重置」（线框绿）/「确定」（主色）44 胶囊等宽，间距 16，`padding: 16 16 4 + 安全区`。

## 用法
```vue
<MPage title="转款清账记录">
  <template #sticky>
    <MFilterBar align="start">
      <van-dropdown-item v-model="txType" :options="txOptions" />
      <van-dropdown-item v-model="wallet" :options="walletOptions" />
      <template #action><MFilterButton :active="filterActive" @click="show = true" /></template>
    </MFilterBar>
  </template>
  ...
  <MFilterSheet v-model:show="show" v-model="filterValue" :sections="sections" />
</MPage>
```
```ts
const sections: FilterSection[] = [
  { key: 'salesOrg', title: '所属销售组织', options, cols: 2 },
  { key: 'company', title: '公司名称', options, cols: 1 },
  { key: 'txType', title: '交易类型', options, cols: 3 },
  { key: 'wallet', title: '资金账户类型', options, cols: 2 },
  { key: 'operator', title: '转款运营商名称', type: 'input', placeholder: '请输入运营商名称' },
];
// filterValue 用 computed get/set 映射到页面各 ref；单选值为 string（空串=不限），multiple 为 string[]
```

## 注意
- 不 teleport 到 body，留在 MobileShell 内，宽度跟随 375 外壳。
- 字段一律按原型/PRD，不自行增加筛选维度。
