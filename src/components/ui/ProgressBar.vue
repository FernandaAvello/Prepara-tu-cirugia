<script setup lang="ts">
defineProps<{ hechos: number; total: number; porcentaje: number; texto: string; etiqueta: string; oscuro?: boolean }>()
</script>

<template>
  <div>
    <div
      class="h-5 w-full rounded-full border-2"
      :class="oscuro ? 'border-white bg-sky-950/40' : 'border-sky-700 bg-white'"
      role="progressbar"
      :aria-label="etiqueta"
      aria-valuemin="0"
      :aria-valuemax="total"
      :aria-valuenow="hechos"
      :aria-valuetext="texto"
    >
      <div
        class="h-full rounded-full transition-[width]"
        :class="oscuro ? 'bg-white' : 'bg-sky-700'"
        :style="{ width: porcentaje + '%' }"
      />
    </div>
    <p class="mt-1.5 text-lg font-bold" :class="oscuro ? 'text-white' : 'text-slate-900'">{{ texto }}</p>
  </div>
</template>
