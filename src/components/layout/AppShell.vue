<script setup lang="ts">
import { nextTick, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import BottomTabBar from './BottomTabBar.vue'
import IconBase from '../ui/IconBase.vue'
import { AVISO_FICTICIO } from '../../data'
import { useAnnouncer } from '../../composables/useAnnouncer'
import { useDisplayPrefs } from '../../composables/useDisplayPrefs'
import { useSpeech } from '../../composables/useSpeech'

const route = useRoute()
const { mensaje, announce } = useAnnouncer()
const letra = useDisplayPrefs()
const voz = useSpeech()

function saltar() {
  document.getElementById('vista-titulo')?.focus()
}

// Navegación SPA: foco al título de la vista nueva y anuncio (no en la primera carga).
watch(
  () => route.fullPath,
  async () => {
    voz.detener() // la lectura de la vista anterior no debe seguir sonando
    await nextTick()
    const h1 = document.getElementById('vista-titulo')
    const titulo = h1?.textContent?.trim() || String(route.meta.titulo ?? '')
    document.title = `${titulo} · Prepara tu Cirugía`
    h1?.focus({ preventScroll: true })
    announce(`Vista: ${titulo}`)
  },
)

function cambiarContraste() {
  letra.alternarContraste()
  announce(letra.altoContraste.value ? 'Alto contraste activado.' : 'Alto contraste desactivado.')
}

function cambiarLetra(dir: 1 | -1) {
  if (dir === 1) letra.mas()
  else letra.menos()
  announce(`Tamaño de letra: ${letra.porcentaje.value} por ciento.`)
}
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#contenido"
      class="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-sky-900"
      @click.prevent="saltar"
    >
      Saltar al contenido
    </a>

    <header class="bg-sky-700 text-white print:hidden">
      <div class="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <RouterLink to="/" class="flex min-h-12 min-w-0 items-center gap-3 text-xl font-bold leading-tight text-white no-underline">
          <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-sky-700 shadow">
            <IconBase name="clipboard" />
          </span>
          <span class="min-w-0">Prepara tu Cirugía</span>
        </RouterLink>

        <div role="group" aria-label="Tamaño de letra" class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border-2 border-white bg-white/10 px-3 text-lg font-bold text-white hover:bg-white/25 disabled:opacity-50"
            :disabled="!letra.puedeMenos.value"
            @click="cambiarLetra(-1)"
          >
            <span aria-hidden="true">A−</span>
            <span class="sr-only">Letra más pequeña</span>
          </button>
          <button
            type="button"
            class="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border-2 border-white bg-white/10 px-3 text-2xl font-bold text-white hover:bg-white/25 disabled:opacity-50"
            :disabled="!letra.puedeMas.value"
            @click="cambiarLetra(1)"
          >
            <span aria-hidden="true">A+</span>
            <span class="sr-only">Letra más grande</span>
          </button>
          <button
            type="button"
            class="inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-lg border-2 border-white px-3 text-lg font-bold"
            :class="letra.altoContraste.value ? 'bg-white text-sky-900' : 'bg-white/10 text-white hover:bg-white/25'"
            :aria-pressed="letra.altoContraste.value"
            @click="cambiarContraste"
          >
            <IconBase name="contrast" />
            <span class="sr-only">Alto contraste</span>
          </button>
        </div>
      </div>
    </header>

    <aside aria-label="Aviso de datos ficticios" class="border-b-2 border-amber-700 bg-amber-50 px-4 py-2 text-[1rem] text-amber-900">
      <p class="mx-auto flex max-w-2xl items-start gap-2">
        <IconBase name="info" class="mt-0.5 !size-5" />
        <span class="min-w-0">{{ AVISO_FICTICIO }}</span>
      </p>
    </aside>

    <main id="contenido" class="mx-auto w-full max-w-2xl min-w-0 flex-1 px-4 py-6">
      <slot />
    </main>
    <BottomTabBar />
    <div class="sr-only" aria-live="polite" aria-atomic="true">{{ mensaje }}</div>
  </div>
</template>
