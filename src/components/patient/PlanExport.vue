<script setup lang="ts">
import { ref } from 'vue'
import IconBase from '../ui/IconBase.vue'
import { useAnnouncer } from '../../composables/useAnnouncer'
import { construirIcs } from '../../domain/icsBuilder'
import { toIso } from '../../domain/dateCalculator'
import { armarHojaPlan } from '../../domain/hojaPlan'
import { AVISO_FICTICIO } from '../../data'
import type { PasoCalculado } from '../../types'

const props = defineProps<{
  plan: PasoCalculado[]
  codigo: string
  procedimiento: string
  inicio: string
  inicioOriginal?: string
  centro: string
  direccion: string
  recepcion: string
}>()
const { announce } = useAnnouncer()
const estado = ref('')
const generando = ref(false)

function descargar(blob: Blob, nombre: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function descargarPdf() {
  if (generando.value) return
  generando.value = true
  estado.value = 'Preparando tu PDF…'
  announce(estado.value)
  try {
    const hoja = armarHojaPlan({
      plan: props.plan,
      codigo: props.codigo,
      procedimiento: props.procedimiento,
      inicio: props.inicio,
      inicioOriginal: props.inicioOriginal,
      centro: props.centro,
      direccion: props.direccion,
      recepcion: props.recepcion,
      aviso: AVISO_FICTICIO,
    })
    const { crearPdf } = await import('../../lib/pdfPlan')
    descargar(await crearPdf(hoja), hoja.nombreArchivo)
    estado.value = 'Descargamos tu plan en PDF. Búscalo en las descargas de tu teléfono o computador.'
  } catch {
    estado.value = 'No pudimos crear el PDF. Inténtalo de nuevo.'
  } finally {
    generando.value = false
  }
  announce(estado.value)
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
  descargar(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), `plan-cirugia-${props.codigo}.ics`)
  estado.value = `Descargamos ${pendientes.length} recordatorios. Ábrelos con la app de calendario de tu teléfono o computador.`
  announce(estado.value)
}
</script>

<template>
  <section class="rounded-2xl border border-slate-300 bg-white p-4" aria-labelledby="exportar-titulo">
    <h2 id="exportar-titulo" class="flex items-start gap-2 text-2xl font-bold text-sky-900">
      <IconBase name="calendar" class="mt-1" />
      <span class="min-w-0">Llévate tu plan</span>
    </h2>
    <p class="mt-1 text-lg text-slate-900">Guarda los recordatorios en tu calendario o descarga un PDF con tu cirugía, el centro y tus pasos pendientes y cumplidos.</p>
    <div class="mt-3 flex flex-col gap-3">
      <button type="button" class="btn w-full border-sky-700 bg-sky-700 text-white hover:bg-sky-800" @click="descargarCalendario">
        <IconBase name="calendar" />
        <span>Agregar a mi calendario</span>
      </button>
      <button type="button" class="btn w-full border-sky-700 bg-white text-sky-900 hover:bg-sky-50" :aria-disabled="generando" @click="descargarPdf">
        <IconBase name="download" />
        <span>Descargar mi plan en PDF</span>
      </button>
    </div>
    <p v-if="estado" role="status" class="mt-3 flex items-start gap-2 text-lg font-bold text-green-900">
      <IconBase name="check-circle" class="mt-0.5" />
      <span class="min-w-0">{{ estado }}</span>
    </p>
  </section>
</template>
