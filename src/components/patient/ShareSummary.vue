<script setup lang="ts">
import { ref } from 'vue'
import IconBase from '../ui/IconBase.vue'
import { useAnnouncer } from '../../composables/useAnnouncer'

const props = defineProps<{ texto: string }>()
const { announce } = useAnnouncer()
const estado = ref('')
const area = ref<HTMLTextAreaElement | null>(null)
const abierto = ref(false)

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
</script>

<template>
  <section class="card" aria-labelledby="compartir-titulo">
    <h2 id="compartir-titulo" class="text-xl font-bold">Para tu acompañante</h2>
    <p class="mt-1 text-base text-slate-800">Copia un resumen simple para enviarlo por WhatsApp.</p>
    <button type="button" class="btn-primary mt-3 w-full" @click="copiar">
      <IconBase name="copy" />
      <span>Copiar resumen para WhatsApp</span>
    </button>
    <p v-if="estado" role="status" class="mt-2 flex items-start gap-2 text-base font-semibold text-green-900">
      <IconBase name="check-circle" class="mt-0.5" />
      <span class="min-w-0">{{ estado }}</span>
    </p>
    <details class="mt-3" :open="abierto" @toggle="abierto = ($event.target as HTMLDetailsElement).open">
      <summary class="min-h-12 cursor-pointer py-2.5 text-base font-semibold">Ver el resumen</summary>
      <label for="resumen-texto" class="sr-only">Resumen para compartir</label>
      <textarea
        id="resumen-texto"
        ref="area"
        readonly
        rows="10"
        class="field mt-1 font-mono text-sm"
        :value="texto"
      />
    </details>
  </section>
</template>
