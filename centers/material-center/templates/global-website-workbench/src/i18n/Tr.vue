<script lang="ts">
/**
 * 带样式片段的翻译：<Tr k="已选 {p} 位区域负责人" :params="…"><template #p><b>{{ n }}</b></template></Tr>
 * 把翻译后的模板按 {name} 拆开，命名插槽优先，其次 params。英文语序不同时也能正确落位。
 */
import { defineComponent } from 'vue';
import { tpl } from './index';

export default defineComponent({
  name: 'Tr',
  props: {
    k: { type: String, required: true },
    params: { type: Object as () => Record<string, string | number>, default: () => ({}) },
  },
  setup(props, { slots }) {
    return () =>
      tpl(props.k)
        .split(/(\{\w+\})/g)
        .map((part) => {
          const m = /^\{(\w+)\}$/.exec(part);
          if (!m) return part;
          const slot = slots[m[1]];
          return slot ? slot() : String(props.params[m[1]] ?? '');
        });
  },
});
</script>
