<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import HeroNextStep from '../components/patient/HeroNextStep.vue'
import ChangeDateBanner from '../components/patient/ChangeDateBanner.vue'
import TimelineStep from '../components/patient/TimelineStep.vue'
import SimulationPanel from '../components/patient/SimulationPanel.vue'
import ShareSummary from '../components/patient/ShareSummary.vue'
import { usePatientPlan } from '../composables/usePatientPlan'
import { useAnnouncer } from '../composables/useAnnouncer'
import { formatDiaCompleto, formatHora } from '../domain/dateCalculator'
import { tablasN231, TIPO_IDENT_HISTORIA_CLINICA } from '../data'

const route = useRoute()
const codigo = computed(() => String(route.params.codigo ?? ''))
const {
  paciente, procedimiento, estado, inicioOriginal, inicioActual, hayCambio, plan, avance, siguiente,
  cambioDisponible, resumen, alternar, aplicarCambio, restaurar,
} = usePatientPlan(codigo)
const { announce } = useAnnouncer()

const especialidad = computed(() =>
  procedimiento.value ? tablasN231.especialidad[procedimiento.value.especialidad_codigo] : '',
)
const etiquetaId = computed(() =>
  paciente.value ? (tablasN231.tipoIdentificador[paciente.value.tipo_identificador] ?? 'Código') : 'Código',
)

function onCambiar(id: string, marcado: boolean) {
  alternar(id, marcado)
  const p = plan.value.find((x) => x.id === id)
  announce(`${marcado ? 'Marcaste' : 'Desmarcaste'} «${p?.titulo ?? id}». Avance: ${avance.value.texto}.`)
}

function onAplicar(inicio: string, motivo: string) {
  aplicarCambio(inicio, motivo)
  announce(
    hayCambio.value
      ? `La fecha de tu cirugía cambió. Ahora es a las ${formatHora(inicioActual.value)} del ${formatDiaCompleto(inicioActual.value)}. Recalculamos tus horarios.`
      : 'Se mantiene la fecha original.',
  )
}

function onRestaurar() {
  restaurar()
  announce('Restauramos la fecha original de tu cirugía y recalculamos tus horarios.')
}

</script>

<template>
  <template v-if="paciente && procedimiento">
    <h1 id="vista-titulo" tabindex="-1" class="text-3xl font-bold leading-tight">Mi plan</h1>
    <div class="mt-2 text-base text-slate-900">
      <p><span class="font-semibold">{{ etiquetaId }}:</span> {{ paciente.paciente_id }}<template v-if="paciente.tipo_identificador === TIPO_IDENT_HISTORIA_CLINICA && paciente.codigo_cirugia"> · Cirugía {{ paciente.codigo_cirugia }}</template></p>
      <p>{{ procedimiento.nombre }} <span class="text-slate-700">({{ especialidad }})</span></p>
      <p class="text-lg font-bold">
        Cirugía: {{ formatHora(inicioActual) }} del {{ formatDiaCompleto(inicioActual) }}
      </p>
    </div>

    <div class="mt-4 flex flex-col gap-4">
      <HeroNextStep :paso="siguiente" :avance="avance" />
      <ChangeDateBanner
        v-if="hayCambio"
        :antes="inicioOriginal"
        :nuevo="inicioActual"
        :motivo="estado.motivo"
        @restaurar="onRestaurar"
      />

      <section aria-labelledby="pasos-titulo">
        <h2 id="pasos-titulo" class="text-2xl font-bold">Todos tus pasos</h2>
        <ol class="mt-3 m-0 flex list-none flex-col gap-3 p-0">
          <TimelineStep v-for="p in plan" :key="p.id" :paso="p" @cambiar="onCambiar" />
        </ol>
      </section>

      <ShareSummary :texto="resumen" />
      <SimulationPanel
        :key="paciente.paciente_id + inicioActual"
        :cambio="cambioDisponible"
        :inicio-actual="inicioActual"
        @aplicar="onAplicar"
      />
    </div>
  </template>
  <template v-else>
    <h1 id="vista-titulo" tabindex="-1" class="text-3xl font-bold">No encontramos ese código</h1>
    <p class="mt-2 text-lg">Revisa que esté bien escrito o elige un paciente de demostración.</p>
    <RouterLink to="/" class="btn-primary mt-4 w-full">Volver al inicio</RouterLink>
  </template>
</template>
