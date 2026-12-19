<script setup lang="ts">
import { ref } from 'vue'
import StatusBadge from '../ui/StatusBadge.vue'
import IconBase from '../ui/IconBase.vue'
import { diffHours, formatDiaCompleto, formatDuracion, formatHora } from '../../domain/dateCalculator'
import type { ResultadoTriage } from '../../types'

const props = defineProps<{ r: ResultadoTriage; procedimiento: string; ahora: string }>()
const aviso = ref('')

function tiempo(): string {
  const h = props.r.horasRestantes
  const cuando = `${formatHora(props.r.inicio)} del ${formatDiaCompleto(props.r.inicio)}`
  if (h <= 0) return `La cirugía ya se realizó (${cuando}).`
  return `Faltan ${formatDuracion(h)} para la cirugía (${cuando}).`
}

function vencimiento(iso: string): string {
  return diffHours(props.ahora, iso) < 0 ? 'ya venció' : 'aún no vence'
}
</script>

<template>
  <li class="card" :class="r.estado === 'necesita_ayuda' ? '!border-red-700 !border-2' : ''" :data-paciente="r.paciente_id" :data-estado="r.estado">
    <div class="flex flex-wrap items-start justify-between gap-2">
      <h3 class="min-w-0 text-xl font-bold">{{ r.paciente_id }}</h3>
      <StatusBadge :kind="r.estado === 'necesita_ayuda' ? 'ayuda' : 'aldia'" />
    </div>
    <p class="mt-1 text-base text-slate-800">{{ procedimiento }}</p>
    <p class="mt-1 text-base font-semibold">{{ tiempo() }}</p>
    <p v-if="r.estado === 'al_dia' && r.horasRestantes >= 24" class="text-base text-slate-800">
      Sin alerta: faltan más de 24 horas.
    </p>

    <div v-if="r.estado === 'necesita_ayuda'" class="mt-3 rounded-lg border-2 border-red-700 bg-red-50 p-3">
      <p class="text-base font-semibold text-red-800">Paso crítico sin marcar:</p>
      <ul class="m-0 mt-1 list-disc pl-5 text-base text-slate-900">
        <li v-for="p in r.pasosCriticosFaltantes" :key="p.id">
          {{ p.titulo }} — {{ p.fechaHoraLegible }} ({{ vencimiento(p.fechaHoraIso) }})
        </li>
      </ul>
      <button type="button" class="btn-primary mt-3 w-full" @click="aviso = `Simulación: no se hizo ninguna llamada real a la persona que acompaña a ${r.paciente_id}.`">
        <IconBase name="phone" />
        <span>Llamar acompañante</span>
      </button>
      <p v-if="aviso" role="status" class="mt-2 text-base font-semibold text-slate-900">{{ aviso }}</p>
    </div>
  </li>
</template>
