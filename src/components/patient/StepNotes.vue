<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
import type { PasoCalculado } from '../../types'

/**
 * Avisos de un paso. Cada dato se dice UNA vez y solo si se sale de lo normal:
 * crítico (con su porqué) y fecha cambiada (Antes / Nuevo).
 */
defineProps<{ paso: PasoCalculado; plano?: boolean }>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-2">
    <p
      v-if="paso.critico"
      class="flex min-w-0 items-start gap-2 text-lg text-red-900"
      :class="plano ? '' : 'rounded-xl border-2 border-red-700 bg-red-50 p-3'"
    >
      <IconBase name="alert" class="mt-0.5 text-red-700" />
      <span class="min-w-0"><strong>Paso crítico.</strong> Si no lo cumples, tu cirugía puede suspenderse.</span>
    </p>


    <div v-if="paso.cambio" class="rounded-xl border-2 border-amber-700 bg-amber-50 p-3 text-lg text-slate-900">
      <p class="flex items-start gap-2 font-bold text-amber-900">
        <IconBase name="calendar" class="mt-0.5" />
        <span class="min-w-0">Fecha cambiada</span>
      </p>
      <p class="mt-1"><span class="font-bold">Antes:</span> <s>{{ paso.cambio.anteriorLegible }}</s></p>
      <p><span class="font-bold">Nuevo:</span> <strong>{{ paso.cambio.nuevoLegible }}</strong></p>
    </div>
  </div>
</template>
