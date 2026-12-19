<script setup lang="ts">
import { nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import BottomTabBar from './BottomTabBar.vue'
import IconBase from '../ui/IconBase.vue'
import { AVISO_FICTICIO } from '../../data'
import { useAnnouncer } from '../../composables/useAnnouncer'

const route = useRoute()
const { mensaje, announce } = useAnnouncer()

function saltar() {
  document.getElementById('vista-titulo')?.focus()
}

// Navegación SPA: foco al título de la vista nueva y anuncio (no en la primera carga).
watch(
  () => route.fullPath,
  async () => {
    await nextTick()
    const h1 = document.getElementById('vista-titulo')
    const titulo = h1?.textContent?.trim() || String(route.meta.titulo ?? '')
    document.title = `${titulo} · Prepara tu procedimiento`
    h1?.focus({ preventScroll: true })
    announce(`Vista: ${titulo}`)
  },
)
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#contenido"
      class="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-blue-900"
      @click.prevent="saltar"
    >
      Saltar al contenido
    </a>
    <aside aria-label="Aviso de datos ficticios" class="border-b-2 border-amber-700 bg-amber-50 px-4 py-2 text-sm text-amber-900">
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
