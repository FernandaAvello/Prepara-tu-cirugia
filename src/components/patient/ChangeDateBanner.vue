<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
import { formatDiaCompleto, formatDuracion, formatHora, diffHours } from '../../domain/dateCalculator'

const props = defineProps<{ antes: string; nuevo: string; motivo?: string }>()
defineEmits<{ restaurar: [] }>()

const delta = () => diffHours(props.antes, props.nuevo)
const cuando = (iso: string) => `${formatHora(iso)} del ${formatDiaCompleto(iso)}`
</script>

<template>
  <section class="rounded-xl border-2 border-amber-700 bg-amber-50 p-4" aria-labelledby="cambio-titulo">
    <h2 id="cambio-titulo" class="flex items-start gap-2 text-xl font-bold text-amber-900">
      <IconBase name="calendar" class="mt-0.5" />
      <span class="min-w-0">La fecha de tu cirugía cambió</span>
    </h2>
    <p v-if="motivo" class="mt-1 text-base text-amber-900">Motivo: {{ motivo }}</p>
    <p class="mt-2 text-base text-slate-900"><span class="font-semibold">Antes:</span> <s>{{ cuando(antes) }}</s></p>
    <p class="text-base text-slate-900"><span class="font-semibold">Nuevo:</span> <strong>{{ cuando(nuevo) }}</strong></p>
    <p class="mt-2 text-base text-slate-900">
      Todos tus horarios se movieron {{ formatDuracion(delta()) }} {{ delta() >= 0 ? 'más tarde' : 'antes' }}. Ya los recalculamos.
    </p>
    <button type="button" class="btn-secondary mt-3 w-full" @click="$emit('restaurar')">
      <IconBase name="undo" />
      <span>Restaurar fecha original</span>
    </button>
  </section>
</template>
