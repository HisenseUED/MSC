/**
 * 表格「操作」列宽度规范：最宽 200px；按钮总宽超过 200px 则按钮换行，不超过则按内容自适应。
 * 宽度 = 本页最宽一行的「按钮宽度之和 + 按钮间距」+ 单元格左右内边距，再限制在 [min, 200]。
 * 按钮宽度用 canvas 按真实字体量字（中英文都准），不靠固定每字宽度。
 */
export const OPS_MAX_WIDTH = 200;
/** 单元格左右内边距各 16px（Arco 表格 medium） */
export const OPS_CELL_PADDING = 32;
/** 链接按钮左右内边距各 4px（Arco a-link） */
const LINK_PADDING = 8;
/** 按钮之间的间距 */
export const OPS_GAP = 12;
/** 保险余量：避免亚像素取整导致本来一行的按钮被挤到下一行 */
const SLACK = 2;

let ctx: CanvasRenderingContext2D | null = null;
function textWidth(text: string): number {
  if (typeof document === 'undefined') return text.length * 14;
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return text.length * 14;
  ctx.font = `14px ${getComputedStyle(document.body).fontFamily}`;
  return ctx.measureText(text).width;
}

/** rows：每一行操作按钮的文案列表（已翻译）；min：列宽下限，保证表头「操作」放得下 */
export function measureOpsWidth(rows: string[][], min = 76): number {
  const widest = rows.reduce((max, labels) => {
    const w = labels.reduce((sum, l, i) => sum + textWidth(l) + LINK_PADDING + (i ? OPS_GAP : 0), 0);
    return Math.max(max, w);
  }, 0);
  return Math.min(OPS_MAX_WIDTH, Math.max(min, Math.ceil(widest + OPS_CELL_PADDING + SLACK)));
}
