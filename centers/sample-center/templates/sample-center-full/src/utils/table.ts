/**
 * 列表单元格统一规则：内容超过一行用「…」省略，鼠标悬浮气泡展示全部内容（未被省略时不出气泡）。
 * 已显式声明 ellipsis 的列保持不变；操作列、固定在右侧的列、进度条列不处理。
 */
const SKIP_SLOTS = new Set(['actions', 'ops', 'op', '__actions__', 'progress']);
export function withEllipsis<T extends { title?: unknown; slotName?: string; fixed?: string; ellipsis?: boolean; tooltip?: unknown }>(cols: T[]): T[] {
  return cols.map((c) => {
    if (c.ellipsis !== undefined) return c;
    if (c.title === '操作' || c.fixed === 'right' || (c.slotName && SKIP_SLOTS.has(c.slotName))) return c;
    return { ...c, ellipsis: true, tooltip: true };
  });
}
