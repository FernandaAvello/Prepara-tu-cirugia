<script setup lang="ts">
import { computed } from 'vue'
import IconBase from '../ui/IconBase.vue'
import { aInputLocal, formatDiaCompleto, formatHora } from '../../domain/dateCalculator'
import { CA7_AHORA, useSimulatedClock } from '../../composables/useSimulatedClock'
import { useAnnouncer } from '../../composables/useAnnouncer'

const clock = useSimulatedClock()
const { announce } = useAnnouncer()
const valor = computed({
  get: () => aInputLocal(clock.ahora.value),
  set: (v: string) => clock.set(v),
})

function probarCA7() {
  clock.set(CA7_AHORA)
  announce('Hora simulada: 09:00 del 11 de enero de 2027.')
}
</script>

<template>
  <section class="card" aria-labelledby="reloj-titulo">
    <h2 id="reloj-titulo" class="flex items-start gap-2 text-xl font-bold">
      <IconBase name="clock" class="mt-0.5" />
      <span class="min-w-0">Fecha y hora simulada</span>
    </h2>
    <p class="mt-1 text-base text-slate-800">
      Ahora simulado: <strong>{{ formatHora(clock.ahora.value) }} del {{ formatDiaCompleto(clock.ahora.value) }}</strong>
    </p>
    <label for="ahora-sim" class="mt-3 block text-base font-semibold">Cambiar fecha y hora</label>
    <input id="ahora-sim" v-model="valor" type="datetime-local" class="field mt-1" />
    <button type="button" class="btn-secondary mt-3 w-full" @click="probarCA7">
      Probar caso CA7 (11-01-2027 09:00)
    </button>
  </section>
</template>
