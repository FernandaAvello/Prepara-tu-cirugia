<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
import { formatDiaCompleto, formatDuracion, formatHora, diffHours } from '../../domain/dateCalculator'
import type { PasoCalculado } from '../../types'

const props = defineProps<{ antes: string; nuevo: string; motivo?: string; pasos: readonly PasoCalculado[]; soloLectura?: boolean }>()
defineEmits<{ restaurar: [] }>()

const delta = () => diffHours(props.antes, props.nuevo)
const cuando = (iso: string) => `${formatHora(iso)} del ${formatDiaCompleto(iso)}`
const cambiados = () => props.pasos.filter((p) => p.cambio)
</script>

<template>
  <section class="rounded-2xl border-2 border-amber-700 bg-amber-50 p-4 shadow-md" aria-labelledby="cambio-titulo">
    <h2 id="cambio-titulo" class="flex items-start gap-2 text-2xl font-bold text-amber-900">
      <IconBase name="calendar" class="mt-1" />
      <span class="min-w-0">La fecha de tu cirugía cambió</span>
    </h2>
    <p v-if="motivo" class="mt-1 text-lg text-amber-900">Motivo: {{ motivo }}</p>
    <p class="mt-2 text-lg text-slate-900"><span class="font-bold">Antes:</span> <s>{{ cuando(antes) }}</s></p>
    <p class="text-lg text-slate-900"><span class="font-bold">Nuevo:</span> <strong>{{ cuando(nuevo) }}</strong></p>
    <p class="mt-2 text-lg text-slate-900">
      Tus horarios se movieron {{ formatDuracion(delta()) }} {{ delta() >= 0 ? 'más tarde' : 'antes' }}. Ya los recalculamos.
    </p>

    <details class="mt-3 rounded-xl border-2 border-amber-700 bg-white p-3">
      <summary class="min-h-12 cursor-pointer py-2 text-lg font-bold text-amber-900">
        Qué instrucciones cambiaron ({{ cambiados().length }})
      </summary>
      <ul class="m-0 mt-2 flex list-none flex-col gap-3 p-0">
        <li v-for="p in cambiados()" :key="p.id" class="border-t border-amber-300 pt-2 text-base text-slate-900 first:border-t-0 first:pt-0">
          <p class="font-bold">{{ p.titulo }}</p>
          <p><span class="font-bold">Antes:</span> <s>{{ p.cambio!.anteriorLegible }}</s></p>
          <p><span class="font-bold">Nuevo:</span> <strong>{{ p.cambio!.nuevoLegible }}</strong></p>
        </li>
      </ul>
    </details>

    <button v-if="!soloLectura" type="button" class="btn-secondary mt-3 w-full" @click="$emit('restaurar')">
      <IconBase name="undo" />
      <span>Restaurar fecha original</span>
    </button>
  </section>
</template>
