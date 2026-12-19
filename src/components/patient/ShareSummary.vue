<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import IconBase from '../ui/IconBase.vue'
import LoadingSpinner from '../ui/LoadingSpinner.vue'
import SpeakButton from '../ui/SpeakButton.vue'
import { useAnnouncer } from '../../composables/useAnnouncer'

const props = defineProps<{ texto: string; vistaSimple?: RouteLocationRaw }>()
const { announce } = useAnnouncer()
const estado = ref('')
const area = ref<HTMLTextAreaElement | null>(null)
const abierto = ref(false)
const puedeCompartir = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

const copiando = ref(false)
const compartiendo = ref(false)

async function copiar() {
  if (copiando.value) return
  copiando.value = true
  try {
    await copiarTexto()
  } finally {
    copiando.value = false
  }
}

async function copiarTexto() {
  let ok = false
  try {
    await navigator.clipboard.writeText(props.texto)
    ok = true
  } catch {
    abierto.value = true
    await new Promise((r) => setTimeout(r, 0))
    area.value?.focus()
    area.value?.select()
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
  }
  estado.value = ok
    ? 'Resumen copiado. Ya puedes pegarlo en WhatsApp.'
    : 'No pudimos copiar solo. El resumen quedó seleccionado: cópialo con tu teclado.'
  announce(estado.value)
}

async function compartir() {
  if (compartiendo.value) return
  compartiendo.value = true
  try {
    await navigator.share({ title: 'Plan para mi cirugía (datos ficticios)', text: props.texto })
    estado.value = 'Resumen compartido.'
    announce(estado.value)
  } catch {
    /* la persona canceló */
  } finally {
    compartiendo.value = false
  }
}
</script>

<template>
  <section class="rounded-2xl border-2 border-sky-700 bg-sky-50 p-4 shadow-md print:hidden" aria-labelledby="compartir-titulo">
    <h2 id="compartir-titulo" class="flex items-start gap-2 text-2xl font-bold text-sky-900">
      <IconBase name="users" class="mt-1" />
      <span class="min-w-0">Para tu acompañante</span>
    </h2>
    <p class="mt-1 text-lg text-slate-900">Envíale tu plan o ábrelo en una vista simple y grande.</p>
    <div class="mt-3 flex flex-col gap-3">
      <button type="button" class="btn w-full border-sky-700 bg-sky-700 text-white hover:bg-sky-800" :aria-busy="copiando" @click="copiar">
        <LoadingSpinner v-if="copiando" texto="Copiando…" :anunciar="false" />
        <template v-else>
          <IconBase name="copy" />
          <span>Copiar resumen para WhatsApp</span>
        </template>
      </button>
      <button v-if="puedeCompartir" type="button" class="btn w-full border-sky-700 bg-white text-sky-900 hover:bg-sky-100" :aria-busy="compartiendo" @click="compartir">
        <LoadingSpinner v-if="compartiendo" texto="Abriendo…" :anunciar="false" />
        <template v-else>
          <IconBase name="share" />
          <span>Compartir…</span>
        </template>
      </button>
      <SpeakButton id="resumen" :texto="texto" etiqueta="Escuchar el resumen" variante="claro" />
      <RouterLink v-if="vistaSimple" :to="vistaSimple" class="btn w-full border-sky-700 bg-white text-sky-900 no-underline hover:bg-sky-100">
        <IconBase name="users" />
        <span>Abrir vista simple para acompañante</span>
      </RouterLink>
    </div>
    <p v-if="estado" role="status" class="mt-3 flex items-start gap-2 text-lg font-bold text-green-900">
      <IconBase name="check-circle" class="mt-0.5" />
      <span class="min-w-0">{{ estado }}</span>
    </p>
    <details class="mt-3" :open="abierto" @toggle="abierto = ($event.target as HTMLDetailsElement).open">
      <summary class="min-h-12 cursor-pointer py-2.5 text-lg font-bold text-sky-900">Ver el texto del resumen</summary>
      <label for="resumen-texto" class="sr-only">Resumen para compartir</label>
      <textarea id="resumen-texto" ref="area" readonly rows="10" class="field mt-1 font-mono text-[1rem]" :value="texto" />
    </details>
  </section>
</template>
