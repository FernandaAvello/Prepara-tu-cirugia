<script setup lang="ts">
import { computed } from 'vue'
import StepNotes from './StepNotes.vue'
import SpeakButton from '../ui/SpeakButton.vue'
import { etiquetaTipo } from '../../domain/tipoPaso'
import ProgressBar from '../ui/ProgressBar.vue'
import IconBase from '../ui/IconBase.vue'
import type { PasoCalculado, Progreso } from '../../types'

const props = defineProps<{ paso?: PasoCalculado; avance: Progreso; soloLectura?: boolean }>()
defineEmits<{ marcar: [id: string] }>()

const texto = computed(() =>
  props.paso ? `${props.paso.titulo}. ${props.paso.fechaHoraLegible}. ${props.paso.textoSimple}` : '',
)
</script>

<template>
  <section
    class="rounded-2xl bg-sky-700 p-5 text-white shadow-lg"
    aria-labelledby="hero-titulo"
  >
    <h2 id="hero-titulo" class="flex items-center gap-2 text-lg font-bold uppercase tracking-wide text-sky-100">
      <IconBase name="arrow-right" />
      <span class="min-w-0 [overflow-wrap:anywhere]">Tu próximo paso</span>
    </h2>
    <template v-if="paso">
      <p class="mt-2 text-base font-bold text-sky-100">{{ etiquetaTipo(paso.tipo) }}</p>
      <p class="text-3xl font-bold leading-tight">{{ paso.titulo }}</p>
      <p class="mt-3 inline-flex max-w-full items-start gap-2 rounded-xl bg-white px-3 py-2 text-2xl font-bold text-sky-900 hora sm:text-3xl">
        <IconBase name="clock" class="mt-0.5" />
        <span class="min-w-0">{{ paso.fechaHoraLegible }}</span>
      </p>
      <p class="mt-3 text-lg">{{ paso.textoSimple }}</p>
      <StepNotes class="mt-3" :paso="paso" />
      <div class="mt-4 flex flex-col gap-3">
        <button v-if="!soloLectura" type="button" class="btn-light w-full !min-h-14 text-xl print:hidden" @click="$emit('marcar', paso.id)">
          <IconBase name="check-circle" />
          <span>Ya lo cumplí<span class="sr-only">: {{ paso.titulo }}</span></span>
        </button>
        <SpeakButton id="hero" :texto="texto" variante="oscuro" />
      </div>
    </template>
    <p v-else class="mt-2 flex items-start gap-2 text-2xl font-bold">
      <IconBase name="check-circle" class="mt-1" />
      <span class="min-w-0">¡Listo! Completaste todos los pasos.</span>
    </p>
    <div class="mt-5">
      <ProgressBar v-bind="avance" etiqueta="Avance de tu preparación" oscuro />
    </div>
  </section>
</template>
