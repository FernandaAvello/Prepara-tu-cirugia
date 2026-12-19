<script setup lang="ts">
import { ref } from 'vue'
import { aInputLocal, formatHoraDia } from '../../domain/dateCalculator'
import type { CambioSimulado } from '../../types'

const props = defineProps<{ cambio?: CambioSimulado; inicioActual: string }>()
const emit = defineEmits<{ aplicar: [inicio: string, motivo: string] }>()

const otra = ref(aInputLocal(props.inicioActual))

function aplicarLibre() {
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(otra.value)) emit('aplicar', otra.value, 'Fecha probada por quien evalúa')
}
</script>

<template>
  <details class="border-t-2 border-slate-300 pt-3 print:hidden">
    <summary class="min-h-12 cursor-pointer py-2.5 text-lg font-bold text-sky-900">Simular cambio de fecha (solo demostración)</summary>
    <div class="mt-2 flex flex-col gap-4">
      <div v-if="cambio">
        <p class="text-base text-slate-800">Cambio de ejemplo de los datos: «{{ cambio.motivo }}».</p>
        <button type="button" class="btn-primary mt-2 w-full" @click="emit('aplicar', cambio.nuevo_inicio, cambio.motivo)">
          Aplicar cambio: cirugía {{ formatHoraDia(cambio.nuevo_inicio) }}
        </button>
      </div>
      <div>
        <label for="otra-fecha" class="block text-base font-bold">Probar otra fecha y hora de cirugía</label>
        <input id="otra-fecha" v-model="otra" type="datetime-local" class="field mt-1" />
        <button type="button" class="btn-secondary mt-2 w-full" @click="aplicarLibre">Aplicar esta fecha</button>
      </div>
    </div>
  </details>
</template>
