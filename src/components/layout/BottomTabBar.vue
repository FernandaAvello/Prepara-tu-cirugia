<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import IconBase, { type IconName } from '../ui/IconBase.vue'
import { ultimoCodigo } from '../../composables/usePatientPlan'

const route = useRoute()

interface Tab { etiqueta: string; icono: IconName; to: string; activo: boolean }

// route.fullPath cambia al navegar: reevalúa el último paciente guardado.
const tabs = computed<Tab[]>(() => {
  void route.fullPath
  const ultimo = ultimoCodigo()
  const n = route.name
  return [
    { etiqueta: 'Mi Plan', icono: 'clipboard', to: ultimo ? `/plan/${ultimo}` : '/', activo: n === 'plan' || n === 'inicio' },
    { etiqueta: 'Establecimiento', icono: 'building', to: '/centro', activo: n === 'centro' },
    { etiqueta: 'Enfermera', icono: 'pulse', to: '/enfermera', activo: n === 'enfermera' },
  ]
})
</script>

<template>
  <nav aria-label="Navegación principal" class="sticky bottom-0 z-10 border-t-2 border-slate-300 bg-white">
    <ul class="m-0 flex list-none flex-wrap p-0">
      <li v-for="t in tabs" :key="t.to" class="flex grow basis-0 [min-width:min(100%,max-content)]">
        <RouterLink v-slot="{ href, navigate }" :to="t.to" custom>
          <a
            :href="href"
            :aria-current="t.activo ? 'page' : undefined"
            class="flex min-h-14 min-w-0 grow flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center text-sm font-semibold"
            :class="t.activo ? 'bg-blue-700 text-white' : 'bg-white text-blue-900 hover:bg-blue-50'"
            @click="navigate"
          >
            <IconBase :name="t.icono" />
            <span class="min-w-0 [overflow-wrap:anywhere]">{{ t.etiqueta }}</span>
          </a>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
