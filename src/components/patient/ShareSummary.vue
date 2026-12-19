<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import IconBase from '../ui/IconBase.vue'
import { useAnnouncer } from '../../composables/useAnnouncer'

const props = defineProps<{ texto: string; vistaSimple?: RouteLocationRaw }>()
const { announce } = useAnnouncer()
const estado = ref('')
const area = ref<HTMLTextAreaElement | null>(null)
const abierto = ref(false)
const puedeCompartir = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

async function copiar() {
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
  try {
    await navigator.share({ title: 'Plan para mi cirugía (datos ficticios)', text: props.texto })
    estado.value = 'Resumen compartido.'
    announce(estado.value)
  } catch {
    /* la persona canceló */
  }
}
</script>

<template>
  <section class="rounded-2xl border-2 border-teal-700 bg-teal-50 p-4 shadow-md" aria-labelledby="compartir-titulo">
    <h2 id="compartir-titulo" class="flex items-start gap-2 text-2xl font-bold text-teal-900">
      <IconBase name="users" class="mt-1" />
      <span class="min-w-0">Para tu acompañante</span>
    </h2>
    <p class="mt-1 text-lg text-slate-900">Envíale tu plan o ábrelo en una vista simple y grande.</p>
    <div class="mt-3 flex flex-col gap-3">
      <button type="button" class="btn w-full border-teal-700 bg-teal-700 text-white hover:bg-teal-800" @click="copiar">
        <IconBase name="copy" />
        <span>Copiar resumen para WhatsApp</span>
      </button>
      <button v-if="puedeCompartir" type="button" class="btn w-full border-teal-700 bg-white text-teal-900 hover:bg-teal-100" @click="compartir">
        <IconBase name="share" />
        <span>Compartir…</span>
      </button>
      <RouterLink v-if="vistaSimple" :to="vistaSimple" class="btn w-full border-teal-700 bg-white text-teal-900 no-underline hover:bg-teal-100">
        <IconBase name="users" />
        <span>Abrir vista simple para acompañante</span>
      </RouterLink>
    </div>
    <p v-if="estado" role="status" class="mt-3 flex items-start gap-2 text-lg font-bold text-green-900">
      <IconBase name="check-circle" class="mt-0.5" />
      <span class="min-w-0">{{ estado }}</span>
    </p>
    <details class="mt-3" :open="abierto" @toggle="abierto = ($event.target as HTMLDetailsElement).open">
      <summary class="min-h-12 cursor-pointer py-2.5 text-lg font-bold text-teal-900">Ver el texto del resumen</summary>
      <label for="resumen-texto" class="sr-only">Resumen para compartir</label>
      <textarea id="resumen-texto" ref="area" readonly rows="10" class="field mt-1 font-mono text-[1rem]" :value="texto" />
    </details>
  </section>
</template>
