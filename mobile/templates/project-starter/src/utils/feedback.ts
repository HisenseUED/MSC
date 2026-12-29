/**
 * 反馈 API · 信天翁营销领域移动端规范
 * - 轻提示 63:3111：纯文字 / 图标型（成功·警告·失败·信息）/ 加载
 * - 对话框 72:1595：胶囊按钮，左描边次按钮、右主按钮
 *
 * 页面里不要直接调 vant 的 showToast / showConfirmDialog，统一走这里，
 * 保证图标、按钮顺序、主题一致。
 */
import { closeToast, showConfirmDialog, showDialog, showLoadingToast, showToast } from 'vant';

type ToastKind = 'success' | 'warning' | 'fail' | 'info';

/** 规范中的图标均为白色线性圆形图标 */
const TOAST_ICON: Record<ToastKind, string> = {
  success: 'passed',
  warning: 'warning-o',
  fail: 'close',
  info: 'info-o',
};

const iconToast = (kind: ToastKind, message: string) =>
  showToast({ message, icon: TOAST_ICON[kind], className: `m-toast m-toast--${kind}`, duration: 2000 });

export const toast = Object.assign(
  /** 纯文字：校验不通过、轻量说明。≤ 3 行，超出改用对话框 */
  (message: string) => showToast({ message, className: 'm-toast', duration: 2000 }),
  {
    /** 操作已完成 */
    success: (message: string) => iconToast('success', message),
    /** 不允许的操作、前置条件不满足 */
    warning: (message: string) => iconToast('warning', message),
    /** 提交 / 请求失败 */
    fail: (message: string) => iconToast('fail', message),
    /** 网络、系统状态类信息 */
    info: (message: string) => iconToast('info', message),
    /** 加载中：需要手动 close；默认禁止背景点击 */
    loading: (message = '加载中') =>
      showLoadingToast({ message, forbidClick: true, duration: 0, className: 'm-toast', loadingType: 'circular' }),
    close: () => closeToast(),
  },
);

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  /** 危险操作：主按钮用 danger 色 */
  danger?: boolean;
}

/** 二次确认：resolve true = 确认，false = 取消（不抛异常，调用方无需 catch） */
export const confirm = ({ title, message, confirmText = '确认', cancelText = '取消', danger = false }: ConfirmOptions) =>
  showConfirmDialog({
    title,
    message,
    theme: 'round-button',
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    confirmButtonColor: danger ? 'var(--m-danger)' : undefined,
    className: 'm-dialog',
  }).then(
    () => true,
    () => false,
  );

/** 单按钮告知 */
export const alert = ({ title, message, confirmText = '我知道了' }: Omit<ConfirmOptions, 'cancelText' | 'danger'>) =>
  showDialog({ title, message, theme: 'round-button', confirmButtonText: confirmText, className: 'm-dialog' }).then(() => undefined);
