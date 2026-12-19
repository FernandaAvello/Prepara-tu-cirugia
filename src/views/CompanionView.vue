<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import HeroNextStep from '../components/patient/HeroNextStep.vue'
import ChangeDateBanner from '../components/patient/ChangeDateBanner.vue'
import ShareSummary from '../components/patient/ShareSummary.vue'
import PackingList from '../components/patient/PackingList.vue'
import StepNotes from '../components/patient/StepNotes.vue'
import IconBase from '../components/ui/IconBase.vue'
import CodeEntryForm from '../components/CodeEntryForm.vue'
import { usePatientPlan } from '../composables/usePatientPlan'
import { buildPlan, nextPending, progress } from '../domain/planEngine'
import { diffPlans } from '../domain/diffEngine'
import { buildSummary } from '../domain/summaryBuilder'
import { formatDiaCompleto, formatHora } from '../domain/dateCalculator'
import { ayuda, establecimiento } from '../data'

const route = useRoute()
const codigo = computed(() => String(route.params.codigo ?? ''))
const base = usePatientPlan(codigo)

const RE_FECHA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
const compartido = computed(() => typeof route.query.m === 'string' || typeof route.query.i === 'string')

// El enlace compartido trae las marcas y la fecha; si no, se usa lo guardado en este dispositivo.
const marcados = computed(() =>
  typeof route.query.m === 'string' ? route.query.m.split(',').filter(Boolean) : base.estado.marcados,
)
const inicio = computed(() =>
  typeof route.query.i === 'string' && RE_FECHA.test(route.query.i) ? route.query.i : base.inicioActual.value,
)
const hayCambio = computed(() => inicio.value !== base.inicioOriginal.value)
const plan = computed(() => {
  const proc = base.procedimiento.value
  if (!proc) return []
  const nuevo = buildPlan(proc, inicio.value, marcados.value)
  return hayCambio.value ? diffPlans(buildPlan(proc, base.inicioOriginal.value, marcados.value), nuevo) : nuevo
})
const avance = computed(() => progress(plan.value))
const siguiente = computed(() => nextPending(plan.value))
const resumen = computed(() => {
  const p = base.paciente.value
  const proc = base.procedimiento.value
  if (!p || !proc) return ''
  return buildSummary({
    codigo: p.paciente_id,
    procedimiento: proc.nombre,
    inicioIso: inicio.value,
    plan: plan.value,
    centro: establecimiento.nombre,
    direccion: base.direccion.value.legible,
    acompanante: p.acompanante ? `${p.acompanante.nombre} (${p.acompanante.parentesco})` : undefined,
    enlace: location.href,
  })
})
</script>

<template>
  <template v-if="base.paciente.value && base.procedimiento.value">
    <h1 id="vista-titulo" tabindex="-1" class="text-4xl font-bold leading-tight text-sky-900">Vista para acompañante</h1>
    <p class="mt-2 text-xl text-slate-800">
      Plan de <strong>{{ base.paciente.value.paciente_id }}</strong>: {{ base.procedimiento.value.nombre }}.
      <template v-if="compartido">Estás viendo el plan que te compartieron.</template>
    </p>

    <div class="mt-4 flex flex-col gap-5">
      <section aria-labelledby="cuando-donde">
        <h2 id="cuando-donde" class="text-2xl font-bold text-sky-900">Cuándo y dónde</h2>
        <p class="mt-2 flex items-start gap-2 text-xl font-bold text-slate-900">
          <IconBase name="calendar" class="mt-0.5" />
          <span class="min-w-0">{{ formatHora(inicio) }} del {{ formatDiaCompleto(inicio) }}</span>
        </p>
        <p class="mt-2 flex items-start gap-2 text-lg text-slate-900">
          <IconBase name="building" class="mt-0.5" />
          <span class="min-w-0">{{ establecimiento.nombre }}. {{ base.direccion.value.legible }}. {{ establecimiento.recepcion }}.</span>
        </p>
      </section>

      <HeroNextStep :paso="siguiente" :avance="avance" solo-lectura />

      <ChangeDateBanner
        v-if="hayCambio"
        :antes="base.inicioOriginal.value"
        :nuevo="inicio"
        :motivo="compartido ? undefined : base.estado.motivo"
        :pasos="plan"
        solo-lectura
      />

      <PackingList :plan="plan" solo-lectura />

      <section aria-labelledby="ayudar-titulo">
        <h2 id="ayudar-titulo" class="text-3xl font-bold text-sky-900">Cómo puedes ayudar</h2>
        <ul class="mt-2 flex list-disc flex-col gap-2 pl-6 text-lg text-slate-900">
          <li v-for="c in ayuda.consejos_acompanante" :key="c">{{ c }}</li>
        </ul>
      </section>

      <section aria-labelledby="lista-titulo">
        <h2 id="lista-titulo" class="text-3xl font-bold text-sky-900">Todos los pasos</h2>
        <ol class="m-0 mt-4 flex list-none flex-col gap-4 p-0">
          <li
            v-for="p in plan"
            :key="p.id"
            class="min-w-0 rounded-2xl border p-4"
            :class="p.completado ? 'border-green-200 bg-green-50' : 'border-sky-200 bg-sky-50'"
          >
            <p class="flex items-start gap-2 text-xl font-bold text-slate-900">
              <IconBase :name="p.completado ? 'check-circle' : 'clock'" class="mt-0.5" :class="p.completado ? 'text-green-700' : 'text-slate-700'" />
              <span class="min-w-0">{{ p.titulo }}</span>
            </p>
            <p class="mt-1 text-xl font-bold text-sky-900 hora">{{ p.fechaHoraLegible }}</p>
            <StepNotes class="mt-2" :paso="p" plano />
            <p class="mt-2 text-lg font-bold" :class="p.completado ? 'text-green-900' : 'text-slate-800'">
              {{ p.completado ? 'Completado' : 'Pendiente' }}
            </p>
          </li>
        </ol>
      </section>

      <ShareSummary :texto="resumen" />

      <RouterLink to="/ayuda" class="btn-secondary w-full">
        <IconBase name="info" />
        <span>Preguntas y palabras de salud</span>
      </RouterLink>

      <RouterLink :to="`/plan/${base.paciente.value.paciente_id}`" class="btn-secondary w-full">
        <IconBase name="clipboard" />
        <span>Abrir el plan completo (marcar pasos)</span>
      </RouterLink>
    </div>
  </template>
  <template v-else>
    <h1 id="vista-titulo" tabindex="-1" class="text-4xl font-bold leading-tight text-sky-900">No encontramos ese plan</h1>
    <p class="mb-4 mt-2 text-xl text-slate-800">Escribe el código de la cirugía de tu familiar.</p>
    <CodeEntryForm />
  </template>
</template>
