<script setup lang="ts">
import { useSpeech, VELOCIDADES } from '../../composables/useSpeech'
import IconBase from './IconBase.vue'

const { soportado, cargado, sinVozEspanola, voces, voz, velocidad, hablandoId, elegirVoz, cambiarVelocidad, probar, detener } =
  useSpeech()

function alCambiarVoz(e: Event) {
  elegirVoz((e.target as HTMLSelectElement).value)
  probar()
}
</script>

<template>
  <details v-if="soportado" class="rounded-2xl border-2 border-sky-700 bg-white shadow-md print:hidden" @toggle="detener()">
    <summary class="flex min-h-12 cursor-pointer flex-wrap items-center gap-2 px-4 py-2.5 text-lg font-bold text-sky-900">
      <IconBase name="volume" />
      <span class="min-w-0">Voz de lectura</span>
    </summary>
    <div class="space-y-3 border-t-2 border-sky-700 p-4 text-slate-900">
      <p v-if="sinVozEspanola" role="status" class="flex items-start gap-2 text-lg font-bold text-amber-900">
        <IconBase name="info" class="mt-0.5" />
        <span class="min-w-0">Tu dispositivo no tiene una voz en español. Puedes instalarla en los ajustes de idioma.</span>
      </p>
      <p v-else-if="!cargado" role="status" class="text-lg">Buscando voces…</p>
      <template v-else>
        <div>
          <label for="voz-select" class="block text-lg font-bold">Voz</label>
          <select id="voz-select" class="field mt-1 w-full" :value="voz?.name" @change="alCambiarVoz">
            <option v-for="v in voces" :key="v.name" :value="v.name">{{ v.name }}</option>
          </select>
          <p class="mt-1 text-base">Las voces «Natural» u «Online» suenan más humanas.</p>
        </div>

        <fieldset class="min-w-0">
          <legend class="text-lg font-bold">Velocidad</legend>
          <div class="mt-1 flex flex-wrap gap-2">
            <!-- El radio queda oculto a la vista y la etiqueta es el objetivo táctil grande. -->
            <label
              v-for="op in VELOCIDADES"
              :key="op.valor"
              class="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-lg font-bold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-700"
              :class="velocidad === op.valor ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-700 bg-white text-slate-900 hover:bg-sky-50'"
            >
              <input
                type="radio"
                name="velocidad-voz"
                class="sr-only"
                :value="op.valor"
                :checked="velocidad === op.valor"
                @change="cambiarVelocidad(op.valor)"
              />
              <IconBase v-if="velocidad === op.valor" name="check" />
              <span>{{ op.etiqueta }}</span>
            </label>
          </div>
        </fieldset>

        <button
          type="button"
          class="btn w-full border-sky-700 bg-sky-700 text-white hover:bg-sky-800"
          :aria-pressed="hablandoId === 'prueba'"
          @click="hablandoId === 'prueba' ? detener() : probar()"
        >
          <IconBase name="volume" />
          <span>{{ hablandoId === 'prueba' ? 'Detener prueba' : 'Probar voz' }}</span>
        </button>
      </template>
    </div>
  </details>
</template>
