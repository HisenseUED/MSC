<script setup lang="ts">
/**
 * 上传组件 · 融合项目设计稿 4924:105897 uploader（fileKey fDUOekCZB3Iq6MEB69sTBH）
 * 78×78 方形上传位：fill-1 #F7F8FA 底、圆角 8，上传图标 28 + 文案 10 Medium text-1（居中）；
 * 已选图片同尺寸 78 缩略图（圆角 8）横排，间距 12；下方注意事项 12/18 text-3，与上传位间距 12。
 * 校验：仅图片（accept 里的 MIME），超出 maxSize 提示；v-model 为 van-uploader 文件列表。
 */
import type { UploaderFileListItem } from 'vant';
import { toast } from '@/utils/feedback';
import uploadIcon from '@/assets/icons/upload.svg';
const props = withDefaults(
  defineProps<{
    maxCount?: number;
    /** 单张大小上限（字节），默认 10MB */
    maxSize?: number;
    accept?: string;
    label?: string;
    note?: string;
  }>(),
  { maxCount: 3, maxSize: 10 * 1024 * 1024, accept: 'image/jpeg,image/png,image/bmp', label: '添加图片', note: '' },
);
const files = defineModel<UploaderFileListItem[]>({ default: () => [] });
const beforeRead = (file: File | File[]) => {
  const allowed = props.accept.split(',');
  const arr = Array.isArray(file) ? file : [file];
  if (arr.some((f) => !allowed.includes(f.type))) {
    toast.warning('仅支持 JPG / PNG / BMP 图片');
    return false;
  }
  return true;
};
const onOversize = () => toast.warning(`图片不能超过 ${Math.round(props.maxSize / 1024 / 1024)}MB`);
</script>
<template>
  <div class="m-uploader">
    <van-uploader
      v-model="files"
      class="m-uploader__list"
      :max-count="maxCount"
      :max-size="maxSize"
      :accept="accept"
      :preview-size="78"
      :before-read="beforeRead"
      @oversize="onOversize"
    >
      <div class="m-uploader__btn">
        <img :src="uploadIcon" alt="" width="28" height="28" />
        <span class="m-uploader__label">{{ label }}</span>
      </div>
    </van-uploader>
    <p v-if="note" class="m-uploader__note">{{ note }}</p>
  </div>
</template>
<style scoped>
.m-uploader {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.m-uploader__list :deep(.van-uploader__preview) {
  margin: 0 12px 0 0;
}
.m-uploader__list :deep(.van-uploader__preview-image) {
  border-radius: 8px;
}
.m-uploader__btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  box-sizing: border-box;
  width: 78px;
  height: 78px;
  border-radius: 8px;
  background: var(--m-fill-1);
}
.m-uploader__label {
  width: 66px;
  font-size: 10px;
  line-height: 14px;
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
  text-align: center;
}
.m-uploader__note {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
