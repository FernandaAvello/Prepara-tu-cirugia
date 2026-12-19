<script setup lang="ts">
import { computed } from 'vue'
import IconBase, { type IconName } from './IconBase.vue'

export type BadgeKind = 'ayuda' | 'aldia'

const props = defineProps<{ kind: BadgeKind }>()

const config: Record<BadgeKind, { label: string; icon: IconName; cls: string }> = {
  ayuda: { label: 'Necesita ayuda', icon: 'alert', cls: 'border-red-700 bg-red-50 text-red-800' },
  aldia: { label: 'Al día', icon: 'check-circle', cls: 'border-green-700 bg-green-50 text-green-900' },
}
const c = computed(() => config[props.kind])
</script>

<template>
  <span
    class="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-[1rem] font-bold"
    :class="c.cls"
  >
    <IconBase :name="c.icon" class="!size-[1.25em]" />
    <span class="min-w-0 [overflow-wrap:anywhere]">{{ c.label }}</span>
  </span>
</template>
