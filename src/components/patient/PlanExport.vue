<script setup lang="ts">
import { ref } from 'vue'
import IconBase from '../ui/IconBase.vue'
import { useAnnouncer } from '../../composables/useAnnouncer'
import { construirIcs } from '../../domain/icsBuilder'
import { toIso } from '../../domain/dateCalculator'
import type { PasoCalculado } from '../../types'

const props = defineProps<{ plan: PasoCalculado[]; codigo: string; procedimiento: string }>()
const { announce } = useAnnouncer()
const estado = ref('')

function imprimir() {
  window.print()
}

function descargarCalendario() {
  const pendientes = props.plan.filter((p) => !p.completado)
  if (pendientes.length === 0) {
    estado.value = 'No quedan pasos pendientes para agregar al calendario.'
    announce(estado.value)
    return
  }
  const ics = construirIcs(
    pendientes.map((p) => ({ id: p.id, titulo: p.titulo, descripcion: `${p.fechaHoraLegible}. ${p.textoSimple}`, inicioIso: p.fechaHoraIso })),
    {
      nombreCalendario: `${props.procedimiento} (datos ficticios)`,
      uidBase: props.codigo,
      generadoEn: toIso(Math.floor(Date.now() / 60000)),
    },
  )
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `plan-cirugia-${props.codigo}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  estado.value = `Descargamos ${pendientes.length} recordatorios. Ábrelos con la app de calendario de tu teléfono o computador.`
  announce(estado.value)
}
</script>

<template>
  <section class="rounded-2xl border border-slate-300 bg-white p-4 print:hidden" aria-labelledby="exportar-titulo">
    <h2 id="exportar-titulo" class="flex items-start gap-2 text-2xl font-bold text-sky-900">
      <IconBase name="calendar" class="mt-1" />
      <span class="min-w-0">Llévate tu plan</span>
    </h2>
    <p class="mt-1 text-lg text-slate-900">Guarda los recordatorios en tu calendario o imprime una lista de lo pendiente y lo que ya hiciste.</p>
    <div class="mt-3 flex flex-col gap-3">
      <button type="button" class="btn w-full border-sky-700 bg-sky-700 text-white hover:bg-sky-800" @click="descargarCalendario">
        <IconBase name="calendar" />
        <span>Agregar a mi calendario</span>
      </button>
      <button type="button" class="btn w-full border-sky-700 bg-white text-sky-900 hover:bg-sky-50" @click="imprimir">
        <IconBase name="printer" />
        <span>Imprimir mi lista de pasos</span>
      </button>
    </div>
    <p v-if="estado" role="status" class="mt-3 flex items-start gap-2 text-lg font-bold text-green-900">
      <IconBase name="check-circle" class="mt-0.5" />
      <span class="min-w-0">{{ estado }}</span>
    </p>
  </section>
</template>
