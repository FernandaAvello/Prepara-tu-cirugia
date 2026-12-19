<script setup lang="ts">
// Indicador de carga: círculo + texto (no depende solo del movimiento ni del color).
// Con «reducir movimiento» el círculo queda quieto y el texto sigue visible.
withDefaults(defineProps<{ texto?: string; anunciar?: boolean }>(), { texto: 'Cargando…', anunciar: true })
</script>

<template>
  <span class="inline-flex min-w-0 items-center gap-2 font-bold" :role="anunciar ? 'status' : undefined">
    <svg class="size-[1.2em] shrink-0 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.3" stroke-width="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    </svg>
    <span class="min-w-0">{{ texto }}</span>
  </span>
</template>
