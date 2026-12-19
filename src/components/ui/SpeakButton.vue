<script setup lang="ts">
import { computed } from 'vue'
import IconBase from './IconBase.vue'
import { useSpeech } from '../../composables/useSpeech'

const props = defineProps<{
  /** Identifica este texto: así cada botón sabe si es el que está leyendo. */
  id: string
  texto: string
  etiqueta?: string
  /**
   * 'oscuro': borde blanco sobre fondo azul. 'texto': discreto, sin recuadro
   * (para repetirlo en cada paso sin recargar la pantalla).
   */
  variante?: 'oscuro' | 'texto'
}>()

const { disponible, hablandoId, alternar } = useSpeech()
const leyendo = computed(() => hablandoId.value === props.id)
</script>

<template>
  <button
    v-if="disponible"
    type="button"
    class="btn print:hidden"
    :class="
      variante === 'oscuro'
        ? 'w-full border-white bg-transparent text-white hover:bg-white/20'
        : 'border-transparent bg-transparent text-sky-900 underline hover:bg-sky-50'
    "
    :aria-pressed="leyendo"
    @click="alternar(id, texto)"
  >
    <IconBase :name="leyendo ? 'ban' : 'volume'" />
    <span>{{ leyendo ? 'Detener lectura' : (etiqueta ?? 'Escuchar este paso') }}</span>
  </button>
</template>
