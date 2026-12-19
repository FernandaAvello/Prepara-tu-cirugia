<script setup lang="ts">
import { useRouter, RouterLink } from 'vue-router'
import CodeEntryForm from '../components/CodeEntryForm.vue'
import IconBase from '../components/ui/IconBase.vue'
import { getProcedimiento, pacientesDemo } from '../data'
import { ultimoCodigo } from '../composables/usePatientPlan'

const router = useRouter()
const ultimo = ultimoCodigo()
const colores = [
  'bg-sky-100 text-sky-900 border-sky-700',
  'bg-sky-100 text-sky-900 border-sky-700',
  'bg-sky-100 text-sky-900 border-sky-700',
]
</script>

<template>
  <section class="flex flex-col items-center gap-3 text-center">
    <svg class="h-28 w-auto" viewBox="0 0 160 112" aria-hidden="true" focusable="false">
      <circle cx="80" cy="56" r="52" fill="#bae6fd" />
      <circle cx="26" cy="24" r="8" fill="#e0f2fe" />
      <circle cx="140" cy="86" r="10" fill="#7dd3fc" />
      <rect x="40" y="22" width="80" height="72" rx="12" fill="#fff" stroke="#0369a1" stroke-width="4" />
      <rect x="40" y="22" width="80" height="20" rx="12" fill="#0369a1" />
      <rect x="56" y="14" width="8" height="16" rx="4" fill="#0369a1" />
      <rect x="96" y="14" width="8" height="16" rx="4" fill="#0369a1" />
      <path d="m56 66 12 12 22-24" fill="none" stroke="#15803d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M96 62h12M96 78h12" stroke="#94a3b8" stroke-width="5" stroke-linecap="round" />
    </svg>
    <h1 id="vista-titulo" tabindex="-1" class="text-4xl font-bold leading-tight text-sky-900">
      Tu cirugía, paso a paso
    </h1>
    <p class="text-xl text-slate-800">Te decimos qué hacer, a qué hora y qué te falta. Sin complicaciones.</p>
  </section>

  <div class="mt-6 flex flex-col gap-6">
    <CodeEntryForm />

    <RouterLink
      v-if="ultimo"
      :to="`/plan/${ultimo}`"
      class="btn-secondary w-full !min-h-16 text-xl"
    >
      <IconBase name="clipboard" />
      <span>Continuar con {{ ultimo }}</span>
    </RouterLink>

    <section aria-labelledby="demo-titulo">
      <h2 id="demo-titulo" class="text-2xl font-bold text-slate-900">¿Solo quieres probar?</h2>
      <p class="mt-1 text-lg text-slate-800">Toca un paciente de ejemplo.</p>
      <ul class="m-0 mt-3 flex list-none flex-col gap-3 p-0">
        <li v-for="(p, idx) in pacientesDemo" :key="p.paciente_id">
          <button
            type="button"
            class="flex min-h-16 w-full min-w-0 items-center gap-3 rounded-xl border-2 bg-white px-3 py-2.5 text-left shadow-sm hover:bg-sky-50"
            :class="colores[idx % colores.length].split(' ')[2]"
            @click="router.push(`/plan/${p.paciente_id}`)"
          >
            <span class="grid size-12 shrink-0 place-items-center rounded-full" :class="colores[idx % colores.length]">
              <IconBase name="users" />
            </span>
            <span class="min-w-0">
              <span class="block text-xl font-bold text-slate-900">{{ p.paciente_id }}</span>
              <span class="block text-lg text-slate-800">{{ getProcedimiento(p.procedimiento_id).nombre }}</span>
            </span>
          </button>
        </li>
      </ul>
    </section>

    <section aria-labelledby="ayuda-titulo" class="border-t-2 border-slate-300 pt-5">
      <h2 id="ayuda-titulo" class="text-2xl font-bold text-sky-900">¿Tienes dudas?</h2>
      <RouterLink to="/ayuda" class="btn-secondary mt-3 w-full">
        <IconBase name="info" />
        <span>Preguntas y palabras de salud</span>
      </RouterLink>
    </section>

    <section aria-labelledby="enf-titulo" class="border-t-2 border-slate-300 pt-5">
      <h2 id="enf-titulo" class="text-2xl font-bold text-sky-900">¿Eres del equipo de enfermería?</h2>
      <RouterLink to="/enfermera" class="btn-secondary mt-3 w-full">
        <IconBase name="pulse" />
        <span>Ver quién necesita ayuda</span>
      </RouterLink>
    </section>
  </div>
</template>
