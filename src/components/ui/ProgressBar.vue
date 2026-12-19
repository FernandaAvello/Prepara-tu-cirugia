<script setup lang="ts">
defineProps<{ hechos: number; total: number; porcentaje: number; texto: string; etiqueta: string }>()
</script>

<template>
  <div>
    <div
      class="h-4 w-full rounded-full border-2 border-blue-700 bg-white"
      role="progressbar"
      :aria-label="etiqueta"
      aria-valuemin="0"
      :aria-valuemax="total"
      :aria-valuenow="hechos"
      :aria-valuetext="texto"
    >
      <div class="h-full rounded-full bg-blue-700 transition-[width]" :style="{ width: porcentaje + '%' }" />
    </div>
    <p class="mt-1.5 text-base font-semibold text-slate-900">{{ texto }}</p>
  </div>
</template>
