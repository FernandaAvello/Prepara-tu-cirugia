<script setup lang="ts">
import { computed, ref } from 'vue'
import SimulatedClockControl from '../components/nurse/SimulatedClockControl.vue'
import NurseTriageCard from '../components/nurse/NurseTriageCard.vue'
import IconBase from '../components/ui/IconBase.vue'
import { getProcedimiento, listaEnfermera } from '../data'
import { buildPlan } from '../domain/planEngine'
import { evaluarTriage, ordenarTriage } from '../domain/triageEngine'
import { useSimulatedClock } from '../composables/useSimulatedClock'

const clock = useSimulatedClock()
const busqueda = ref('')

const resultados = computed(() =>
  ordenarTriage(
    listaEnfermera.pacientes.map((p) =>
      evaluarTriage(
        { ...p, plan: buildPlan(getProcedimiento(p.procedimiento_id), p.inicio, p.pasos_marcados) },
        clock.ahora.value,
      ),
    ),
  ),
)
const nombreProc = (id: string) => getProcedimiento(id).nombre
const ayuda = computed(() => resultados.value.filter((r) => r.estado === 'necesita_ayuda').length)
const visibles = computed(() => {
  const q = busqueda.value.trim().toLowerCase()
  if (!q) return resultados.value
  return resultados.value.filter(
    (r) => r.paciente_id.toLowerCase().includes(q) || nombreProc(r.procedimiento_id).toLowerCase().includes(q),
  )
})
</script>

<template>
  <h1 id="vista-titulo" tabindex="-1" class="text-4xl font-bold leading-tight text-sky-900">Vista Enfermera</h1>

  <div class="mt-4 flex flex-col gap-4">
    <SimulatedClockControl />

    <p
      class="flex items-start gap-2 rounded-xl border-2 p-3 text-xl font-bold"
      :class="ayuda ? 'border-red-700 bg-red-50 text-red-800' : 'border-green-700 bg-green-50 text-green-900'"
      role="status"
    >
      <IconBase :name="ayuda ? 'alert' : 'check-circle'" class="mt-0.5" />
      <span class="min-w-0">{{ ayuda === 1 ? '1 paciente necesita ayuda' : `${ayuda} pacientes necesitan ayuda` }}</span>
    </p>

    <div>
      <label for="buscar" class="block text-base font-bold">Buscar por código o procedimiento</label>
      <input id="buscar" v-model="busqueda" type="search" class="field mt-1" autocomplete="off" placeholder="Ej.: PAC-063" />
      <p class="mt-1 text-base text-slate-700" aria-live="polite">Mostrando {{ visibles.length }} de {{ resultados.length }} pacientes.</p>
    </div>

    <ul class="m-0 flex list-none flex-col gap-3 p-0">
      <NurseTriageCard
        v-for="r in visibles"
        :key="r.paciente_id"
        :r="r"
        :procedimiento="nombreProc(r.procedimiento_id)"
        :ahora="clock.ahora.value"
      />
    </ul>
    <p v-if="!visibles.length" class="text-base">No hay pacientes con ese código.</p>
  </div>
</template>
