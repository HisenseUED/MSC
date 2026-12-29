/** 本期不改造的菜单：统一展示「保持原样」说明（文案取自《海外官网.html》） */
export interface PlaceholderDef {
  title: string;
  text: string;
}
const WORKBENCH_TEXT = '该工作台为现有功能，请从左侧进入「全球官网工作台」查看新增原型。';
export const PLACEHOLDERS: Record<string, PlaceholderDef> = {
  intl: { title: '国际营销工作台', text: WORKBENCH_TEXT },
  cn: { title: '中国区工作台', text: WORKBENCH_TEXT },
  intlReq: { title: '国际营销需求列表', text: '国际营销需求列表为现有功能，本原型保持原样。' },
  cnReq: { title: '中国区需求列表', text: '中国区需求列表为现有功能，本原型保持原样。' },
  product: { title: '产品管理', text: '产品管理为现有功能，本原型保持原样。' },
  library: { title: '内容库', text: '内容库为现有功能，本原型保持原样。' },
  folder: { title: '区域素材文件夹', text: '区域素材文件夹为现有功能，本原型保持原样。' },
};
