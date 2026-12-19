<script setup lang="ts">
import { computed } from 'vue'
import IconBase from './IconBase.vue'
import { useSpeech } from '../../composables/useSpeech'

const props = defineProps<{
  /** Identifica este texto: así cada botón sabe si es el que está leyendo. */
  id: string
  texto: string
  etiqueta?: string
  /** 'oscuro' para fondos azules oscuros; 'claro' para tarjetas blancas. */
  variante?: 'oscuro' | 'claro'
}>()

const { disponible, hablandoId, alternar } = useSpeech()
const leyendo = computed(() => hablandoId.value === props.id)
</script>

<template>
  <button
    v-if="disponible"
    type="button"
    class="btn w-full print:hidden"
    :class="
      variante === 'oscuro'
        ? 'border-white bg-transparent text-white hover:bg-white/20'
        : 'border-sky-700 bg-white text-sky-900 hover:bg-sky-50'
    "
    :aria-pressed="leyendo"
    @click="alternar(id, texto)"
  >
    <IconBase :name="leyendo ? 'ban' : 'volume'" />
    <span>{{ leyendo ? 'Detener lectura' : (etiqueta ?? 'Escuchar este paso') }}</span>
  </button>
</template>
