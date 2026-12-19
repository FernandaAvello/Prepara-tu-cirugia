<script setup lang="ts">
import StatusBadge from '../ui/StatusBadge.vue'
import ProgressBar from '../ui/ProgressBar.vue'
import type { PasoCalculado, Progreso } from '../../types'

defineProps<{ paso?: PasoCalculado; avance: Progreso }>()
</script>

<template>
  <section class="rounded-xl border-2 border-blue-700 bg-white p-4 shadow-sm" aria-labelledby="hero-titulo">
    <h2 id="hero-titulo" class="text-base font-bold uppercase tracking-wide text-blue-800">Tu próximo paso</h2>
    <template v-if="paso">
      <p class="mt-2 text-2xl font-bold leading-snug text-slate-900">{{ paso.titulo }}</p>
      <p class="mt-1 text-xl font-semibold text-blue-900">{{ paso.fechaHoraLegible }}</p>
      <p class="mt-2 text-base text-slate-800">{{ paso.textoSimple }}</p>
      <div v-if="paso.cambio" class="mt-3 rounded-lg border-2 border-amber-700 bg-amber-50 p-3 text-base">
        <p><span class="font-semibold">Antes:</span> <s>{{ paso.cambio.anteriorLegible }}</s></p>
        <p><span class="font-semibold">Nuevo:</span> <strong>{{ paso.cambio.nuevoLegible }}</strong></p>
      </div>
      <p class="mt-3 flex flex-wrap gap-2">
        <StatusBadge :kind="paso.tipo" />
        <StatusBadge v-if="paso.critico" kind="critico" />
      </p>
    </template>
    <p v-else class="mt-2 flex items-start gap-2 text-xl font-bold text-green-900">
      <span>Completaste todos los pasos. Ya estás lista o listo para tu cirugía.</span>
    </p>
    <div class="mt-4">
      <ProgressBar v-bind="avance" etiqueta="Avance de tu preparación" />
    </div>
  </section>
</template>
