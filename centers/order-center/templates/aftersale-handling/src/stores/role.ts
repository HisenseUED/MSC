import { reactive } from 'vue';

/** 当前预览角色：customer=客服岗 / order=订单管理岗 / both=两者兼有 */
export type RoleKey = 'customer' | 'order' | 'both';

export const roleState = reactive<{ role: RoleKey }>({ role: 'both' });

export const roleOptions = [
  { value: 'customer', label: '客服岗' },
  { value: 'order', label: '订单管理岗' },
  { value: 'both', label: '客服 + 订单管理' },
];

/** 客服岗权限：审核、关闭 */
export const canCustomer = () => roleState.role === 'customer' || roleState.role === 'both';
/** 订单管理岗权限：Make Decision */
export const canOrder = () => roleState.role === 'order' || roleState.role === 'both';
