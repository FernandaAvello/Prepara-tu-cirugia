<script setup lang="ts">
import { RouterLink } from 'vue-router'
import IconBase from '../components/ui/IconBase.vue'
import { ayuda, AVISO_FICTICIO } from '../data'
</script>

<template>
  <RouterLink to="/" class="btn-ghost -ml-2 !justify-start !px-2">
    <IconBase name="arrow-left" />
    <span>Volver al inicio</span>
  </RouterLink>
  <h1 id="vista-titulo" tabindex="-1" class="mt-1 text-4xl font-bold leading-tight text-sky-900">Preguntas y palabras</h1>
  <p class="mt-2 text-xl text-slate-800">Respuestas cortas a dudas comunes y el significado de palabras de salud.</p>

  <p class="mt-4 flex items-start gap-2 rounded-xl border-2 border-amber-700 bg-amber-50 p-3 text-base text-amber-900" role="note">
    <IconBase name="info" class="mt-0.5" />
    <span class="min-w-0">{{ AVISO_FICTICIO }}</span>
  </p>

  <section class="mt-6" aria-labelledby="faq-titulo">
    <h2 id="faq-titulo" class="text-3xl font-bold text-sky-900">Preguntas frecuentes</h2>
    <div class="mt-3 flex flex-col gap-3">
      <details v-for="q in ayuda.preguntas" :key="q.id" class="rounded-2xl border border-sky-200 bg-sky-50 p-3" :data-pregunta="q.id">
        <summary class="min-h-12 cursor-pointer py-2.5 text-xl font-bold text-slate-900">{{ q.pregunta }}</summary>
        <p class="mt-1 text-lg text-slate-800">{{ q.respuesta }}</p>
      </details>
    </div>
  </section>

  <section class="mt-8" aria-labelledby="glosario-titulo">
    <h2 id="glosario-titulo" class="text-3xl font-bold text-sky-900">Palabras que quizás no conozcas</h2>
    <dl class="mt-3 flex flex-col gap-4">
      <div v-for="t in ayuda.glosario" :key="t.termino" class="min-w-0">
        <dt class="text-xl font-bold text-slate-900">{{ t.termino }}</dt>
        <dd class="m-0 text-lg text-slate-800">{{ t.significado }}</dd>
      </div>
    </dl>
  </section>
</template>
