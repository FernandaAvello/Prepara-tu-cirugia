<script setup lang="ts">
import { computed } from 'vue'
import IconBase, { type IconName } from '../ui/IconBase.vue'
import StepNotes from './StepNotes.vue'
import SpeakButton from '../ui/SpeakButton.vue'
import { etiquetaTipo } from '../../domain/tipoPaso'
import type { PasoCalculado } from '../../types'

const props = defineProps<{ paso: PasoCalculado; numero: number; total: number; soloLectura?: boolean }>()
defineEmits<{ cambiar: [id: string, marcado: boolean] }>()


const tema = computed(() => {
  if (props.paso.completado) return { borde: 'border-green-700', tile: 'bg-green-100 text-green-800', texto: 'text-green-900', icono: 'check' as IconName }
  switch (props.paso.tipo) {
    case 'no hacer': return { borde: 'border-red-700', tile: 'bg-red-100 text-red-900', texto: 'text-red-900', icono: 'ban' as IconName }
    case 'llevar': return { borde: 'border-sky-700', tile: 'bg-sky-100 text-sky-900', texto: 'text-sky-900', icono: 'bag' as IconName }
    default: return { borde: 'border-sky-700', tile: 'bg-sky-100 text-sky-900', texto: 'text-sky-900', icono: 'arrow-right' as IconName }
  }
})
</script>

<template>
  <li
    class="min-w-0 rounded-2xl border-2 border-l-[10px] bg-white p-4 shadow-md"
    :class="[tema.borde, paso.completado ? '!bg-green-50' : '']"
    :data-paso="paso.id"
  >
    <div class="flex min-w-0 items-start gap-3">
      <span class="grid size-12 shrink-0 place-items-center rounded-xl" :class="tema.tile">
        <IconBase :name="tema.icono" class="!size-7" />
      </span>
      <div class="min-w-0">
        <!-- El tipo se dice una vez, como texto junto al icono de color (sin chip). -->
        <p class="text-base font-bold" :class="tema.texto">
          Paso {{ numero }} de {{ total }} · {{ etiquetaTipo(paso.tipo) }}
        </p>
        <h3 class="text-xl font-bold leading-snug text-slate-900">{{ paso.titulo }}</h3>
      </div>
    </div>

    <p class="mt-3 inline-flex max-w-full items-start gap-2 rounded-xl bg-sky-100 px-3 py-2 text-2xl font-bold text-sky-900 hora">
      <IconBase name="clock" class="mt-0.5" />
      <span class="min-w-0">{{ paso.fechaHoraLegible }}</span>
    </p>
    <p class="mt-2 text-lg text-slate-800">{{ paso.textoSimple }}</p>

    <StepNotes class="mt-3" :paso="paso" />

    <SpeakButton
      class="mt-3"
      :id="`paso-${paso.id}`"
      :texto="`${paso.titulo}. ${paso.fechaHoraLegible}. ${paso.textoSimple}`"
      variante="claro"
    />

    <label
      v-if="!soloLectura"
      class="mt-4 flex min-h-14 min-w-0 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-xl font-bold"
      :class="paso.completado ? 'border-green-700 bg-green-700 text-white' : 'border-slate-700 bg-white text-slate-900 hover:bg-sky-50'"
    >
      <input
        type="checkbox"
        class="check-box"
        :checked="paso.completado"
        @change="$emit('cambiar', paso.id, ($event.target as HTMLInputElement).checked)"
      />
      <span class="min-w-0">
        {{ paso.completado ? 'Completado (toca para deshacer)' : 'Ya lo cumplí' }}<span class="sr-only">: {{ paso.titulo }}</span>
      </span>
    </label>
  </li>
</template>
