<script setup lang="ts">
import { computed } from 'vue'
import IconBase, { type IconName } from './IconBase.vue'

export type BadgeKind =
  | 'hacer' | 'no hacer' | 'llevar' | 'critico' | 'completado' | 'pendiente'
  | 'ayuda' | 'aldia' | 'cambiada'

const props = defineProps<{ kind: BadgeKind }>()

const config: Record<BadgeKind, { label: string; icon: IconName; cls: string }> = {
  hacer: { label: 'Hacer', icon: 'arrow-right', cls: 'border-blue-700 bg-blue-50 text-blue-900' },
  'no hacer': { label: 'No hacer', icon: 'ban', cls: 'border-slate-700 bg-slate-100 text-slate-900' },
  llevar: { label: 'Llevar', icon: 'bag', cls: 'border-teal-700 bg-teal-50 text-teal-900' },
  critico: { label: 'Crítico', icon: 'alert', cls: 'border-red-700 bg-red-50 text-red-800' },
  completado: { label: 'Completado', icon: 'check-circle', cls: 'border-green-700 bg-green-50 text-green-900' },
  pendiente: { label: 'Pendiente', icon: 'clock', cls: 'border-slate-600 bg-white text-slate-800' },
  ayuda: { label: 'Necesita ayuda', icon: 'alert', cls: 'border-red-700 bg-red-50 text-red-800' },
  aldia: { label: 'Al día', icon: 'check-circle', cls: 'border-green-700 bg-green-50 text-green-900' },
  cambiada: { label: 'Fecha cambiada', icon: 'calendar', cls: 'border-amber-700 bg-amber-50 text-amber-900' },
}
const c = computed(() => config[props.kind])
</script>

<template>
  <span
    class="inline-flex min-w-0 items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-sm font-semibold"
    :class="c.cls"
  >
    <IconBase :name="c.icon" class="!size-4" />
    <span>{{ c.label }}</span>
  </span>
</template>
