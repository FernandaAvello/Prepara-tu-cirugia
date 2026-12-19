<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppShell from './components/layout/AppShell.vue'
import LoadingSpinner from './components/ui/LoadingSpinner.vue'

// Las vistas se cargan bajo demanda: si tardan, se avisa (con retardo para no parpadear).
const router = useRouter()
const cargando = ref(false)
let temporizador: ReturnType<typeof setTimeout> | undefined

function terminar() {
  clearTimeout(temporizador)
  cargando.value = false
}
const quitarAntes = router.beforeEach(() => {
  clearTimeout(temporizador)
  temporizador = setTimeout(() => (cargando.value = true), 200)
})
const quitarDespues = router.afterEach(terminar)
const quitarError = router.onError(terminar)
onBeforeUnmount(() => {
  quitarAntes()
  quitarDespues()
  quitarError()
  clearTimeout(temporizador)
})
</script>

<template>
  <AppShell>
    <p v-if="cargando" class="card mb-4 text-lg text-sky-900">
      <LoadingSpinner texto="Cargando la pantalla…" />
    </p>
    <RouterView />
  </AppShell>
</template>
