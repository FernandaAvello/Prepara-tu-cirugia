<script setup lang="ts">
import { computed } from 'vue'
import IconBase from '../ui/IconBase.vue'
import { pasosQueLlevar, resumenQueLlevar } from '../../domain/queLlevar'
import type { PasoCalculado } from '../../types'

const props = defineProps<{ plan: readonly PasoCalculado[]; soloLectura?: boolean }>()
defineEmits<{ cambiar: [id: string, marcado: boolean] }>()

const lista = computed(() => pasosQueLlevar(props.plan))
const resumen = computed(() => resumenQueLlevar(props.plan))
</script>

<template>
  <section v-if="lista.length" aria-labelledby="llevar-titulo" data-llevar>
    <h2 id="llevar-titulo" class="flex items-start gap-2 text-3xl font-bold text-sky-900">
      <IconBase name="bag" class="mt-1.5 !size-7" />
      <span class="min-w-0">Qué llevar</span>
    </h2>
    <p class="mt-2 text-lg text-slate-800">
      Ten esto listo antes de salir de tu casa. <strong>{{ resumen.texto }}</strong>.
    </p>
    <ul class="m-0 mt-3 flex list-none flex-col gap-3 p-0">
      <li v-for="p in lista" :key="p.id" class="min-w-0 rounded-2xl border p-3" :class="p.completado ? 'border-green-200 bg-green-50' : 'border-sky-200 bg-sky-50'" :data-llevar-item="p.id">
        <component
          :is="soloLectura ? 'div' : 'label'"
          class="flex min-w-0 items-start gap-3"
          :class="soloLectura ? '' : 'min-h-14 cursor-pointer'"
        >
          <IconBase v-if="soloLectura" :name="p.completado ? 'check-circle' : 'bag'" class="mt-1" :class="p.completado ? 'text-green-700' : 'text-sky-900'" />
          <input
            v-else
            type="checkbox"
            class="check-box mt-1"
            :checked="p.completado"
            @change="$emit('cambiar', p.id, ($event.target as HTMLInputElement).checked)"
          />
          <span class="min-w-0">
            <span class="block text-xl font-bold text-slate-900">{{ p.titulo }}</span>
            <span class="mt-1 block text-lg text-slate-800">{{ p.textoSimple }}</span>
            <span class="mt-1 block text-lg font-bold text-sky-900">Tenlo listo: {{ p.fechaHoraLegible }}</span>
            <span class="mt-1 block text-lg font-bold" :class="p.completado ? 'text-green-900' : 'text-slate-800'">
              {{ p.completado ? 'Listo' : 'Falta' }}<span v-if="!soloLectura" class="sr-only"> (marca la casilla cuando lo tengas)</span>
            </span>
          </span>
        </component>
      </li>
    </ul>
  </section>
</template>
