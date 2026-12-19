<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import HeroNextStep from '../components/patient/HeroNextStep.vue'
import ChangeDateBanner from '../components/patient/ChangeDateBanner.vue'
import TimelineStep from '../components/patient/TimelineStep.vue'
import SimulationPanel from '../components/patient/SimulationPanel.vue'
import ShareSummary from '../components/patient/ShareSummary.vue'
import PackingList from '../components/patient/PackingList.vue'
import PlanExport from '../components/patient/PlanExport.vue'
import PrintPlan from '../components/patient/PrintPlan.vue'
import CodeEntryForm from '../components/CodeEntryForm.vue'
import IconBase from '../components/ui/IconBase.vue'
import { usePatientPlan } from '../composables/usePatientPlan'
import { useAnnouncer } from '../composables/useAnnouncer'
import { formatDiaCompleto, formatHora } from '../domain/dateCalculator'
import { tablasN231 } from '../data'

const route = useRoute()
const codigo = computed(() => String(route.params.codigo ?? ''))
const {
  paciente, procedimiento, estado, inicioOriginal, inicioActual, hayCambio, plan, avance, siguiente,
  cambioDisponible, resumen, queryCompartir, alternar, aplicarCambio, restaurar,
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

function irAlInicio() {
  // Esperar al re-render: el plan cambia de alto y el navegador puede reubicar el scroll.
  nextTick(() => {
    document.getElementById('vista-titulo')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'auto' })
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }))
  })
}

function onAplicar(inicio: string, motivo: string) {
  aplicarCambio(inicio, motivo)
  irAlInicio()
  announce(
    hayCambio.value
      ? `La fecha de tu cirugía cambió. Ahora es a las ${formatHora(inicioActual.value)} del ${formatDiaCompleto(inicioActual.value)}. Recalculamos tus horarios.`
      : 'Se mantiene la fecha original.',
  )
}

function onRestaurar() {
  restaurar()
  irAlInicio()
  announce('Restauramos la fecha original de tu cirugía y recalculamos tus horarios.')
}
</script>

<template>
  <template v-if="paciente && procedimiento">
    <div class="print:hidden">
    <RouterLink to="/" class="btn-ghost -ml-2 !justify-start !px-2">
      <IconBase name="arrow-left" />
      <span>Cambiar de paciente o código</span>
    </RouterLink>

    <h1 id="vista-titulo" tabindex="-1" class="mt-1 text-4xl font-bold leading-tight text-sky-900">Mi plan</h1>

    <div class="mt-3">
      <p class="text-lg text-slate-800"><span class="font-bold">{{ etiquetaId }}:</span> {{ paciente.paciente_id }}</p>
      <p class="text-xl font-bold text-slate-900">{{ procedimiento.nombre }}</p>
      <p class="text-base text-slate-700">Especialidad: {{ especialidad }}</p>
      <p class="mt-3 inline-flex max-w-full items-start gap-2 rounded-xl bg-sky-700 px-3 py-2 text-2xl font-bold text-white hora">
        <IconBase name="calendar" class="mt-0.5" />
        <span class="min-w-0">Cirugía: {{ formatHora(inicioActual) }} del {{ formatDiaCompleto(inicioActual) }}</span>
      </p>
    </div>

    <div class="mt-5 flex flex-col gap-5">
      <HeroNextStep :paso="siguiente" :avance="avance" @marcar="(id) => onCambiar(id, true)" />
      <ChangeDateBanner
        v-if="hayCambio"
        :antes="inicioOriginal"
        :nuevo="inicioActual"
        :motivo="estado.motivo"
        :pasos="plan"
        @restaurar="onRestaurar"
      />

      <PackingList :plan="plan" @cambiar="onCambiar" />

      <section aria-labelledby="pasos-titulo">
        <h2 id="pasos-titulo" class="text-3xl font-bold text-sky-900">Todos tus pasos</h2>
        <p class="mt-2 text-lg text-slate-800">
          Cuando termines un paso, toca <strong>«Ya lo cumplí»</strong> en ese paso.
        </p>
        <ol class="m-0 mt-4 flex list-none flex-col gap-4 p-0">
          <TimelineStep v-for="(p, idx) in plan" :key="p.id" :paso="p" :numero="idx + 1" :total="plan.length" @cambiar="onCambiar" />
        </ol>
      </section>

      <RouterLink to="/ayuda" class="btn-secondary w-full">
        <IconBase name="info" />
        <span>Preguntas y palabras de salud</span>
      </RouterLink>
      <PlanExport :plan="plan" :codigo="paciente.paciente_id" :procedimiento="procedimiento.nombre" />
      <ShareSummary
        :texto="resumen"
        :vista-simple="{ name: 'acompanante', params: { codigo: paciente.paciente_id }, query: queryCompartir }"
      />
      <SimulationPanel
        :key="paciente.paciente_id + inicioActual"
        :cambio="cambioDisponible"
        :inicio-actual="inicioActual"
        @aplicar="onAplicar"
      />
    </div>
    </div>

    <PrintPlan
      :plan="plan"
      :codigo="paciente.paciente_id"
      :procedimiento="procedimiento.nombre"
      :inicio="inicioActual"
      :inicio-original="hayCambio ? inicioOriginal : undefined"
    />
  </template>

  <template v-else>
    <h1 id="vista-titulo" tabindex="-1" class="text-4xl font-bold leading-tight text-sky-900">
      {{ codigo ? 'No encontramos ese código' : 'Primero, tu código' }}
    </h1>
    <p class="mb-4 mt-2 text-xl text-slate-800">
      {{ codigo ? 'Revisa que esté bien escrito e inténtalo de nuevo.' : 'Escríbelo para ver tu plan.' }}
    </p>
    <CodeEntryForm />
  </template>
</template>
