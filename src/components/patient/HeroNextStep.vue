<script setup lang="ts">
import { computed, ref } from 'vue'
import StepNotes from './StepNotes.vue'
import { etiquetaTipo } from '../../domain/tipoPaso'
import ProgressBar from '../ui/ProgressBar.vue'
import IconBase from '../ui/IconBase.vue'
import type { PasoCalculado, Progreso } from '../../types'

const props = defineProps<{ paso?: PasoCalculado; avance: Progreso; soloLectura?: boolean }>()
defineEmits<{ marcar: [id: string] }>()

const puedeHablar = typeof window !== 'undefined' && 'speechSynthesis' in window
const hablando = ref(false)

const texto = computed(() =>
  props.paso ? `${props.paso.titulo}. ${props.paso.fechaHoraLegible}. ${props.paso.textoSimple}` : '',
)

function escuchar() {
  const synth = window.speechSynthesis
  if (hablando.value) {
    synth.cancel()
    hablando.value = false
    return
  }
  const u = new SpeechSynthesisUtterance(texto.value)
  u.lang = 'es-CL'
  u.rate = 0.9
  u.onend = u.onerror = () => (hablando.value = false)
  hablando.value = true
  synth.cancel()
  synth.speak(u)
}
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
      <div v-if="!soloLectura" class="mt-4 flex flex-col gap-3">
        <button type="button" class="btn-light w-full !min-h-14 text-xl" @click="$emit('marcar', paso.id)">
          <IconBase name="check-circle" />
          <span>Ya lo cumplí<span class="sr-only">: {{ paso.titulo }}</span></span>
        </button>
        <button
          v-if="puedeHablar"
          type="button"
          class="btn w-full border-white bg-transparent text-white hover:bg-white/20"
          :aria-pressed="hablando"
          @click="escuchar"
        >
          <IconBase name="volume" />
          <span>{{ hablando ? 'Detener lectura' : 'Escuchar este paso' }}</span>
        </button>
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
