<script setup lang="ts">
import StatusBadge from '../ui/StatusBadge.vue'
import type { PasoCalculado } from '../../types'

defineProps<{ paso: PasoCalculado }>()
defineEmits<{ cambiar: [id: string, marcado: boolean] }>()
</script>

<template>
  <li class="card" :class="paso.completado ? 'border-green-700' : ''" :data-paso="paso.id">
    <label class="flex min-h-12 min-w-0 cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        class="mt-0.5 size-6 min-h-6 min-w-6 shrink-0 accent-blue-700"
        :checked="paso.completado"
        @change="$emit('cambiar', paso.id, ($event.target as HTMLInputElement).checked)"
      />
      <span class="min-w-0">
        <span class="block text-lg font-bold leading-snug" :class="paso.completado ? 'text-slate-700' : 'text-slate-900'">{{ paso.titulo }}</span>
        <span class="mt-0.5 block text-base font-semibold text-blue-900">{{ paso.fechaHoraLegible }}</span>
      </span>
    </label>
    <p class="mt-2 text-base text-slate-800">{{ paso.textoSimple }}</p>
    <div v-if="paso.cambio" class="mt-3 rounded-lg border-2 border-amber-700 bg-amber-50 p-3 text-base">
      <p><span class="font-semibold">Antes:</span> <s>{{ paso.cambio.anteriorLegible }}</s></p>
      <p><span class="font-semibold">Nuevo:</span> <strong>{{ paso.cambio.nuevoLegible }}</strong></p>
    </div>
    <p class="mt-3 flex flex-wrap gap-2">
      <StatusBadge :kind="paso.tipo" />
      <StatusBadge v-if="paso.critico" kind="critico" />
      <StatusBadge :kind="paso.completado ? 'completado' : 'pendiente'" />
      <StatusBadge v-if="paso.cambio" kind="cambiada" />
    </p>
  </li>
</template>
