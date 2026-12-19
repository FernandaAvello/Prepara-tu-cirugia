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
    { etiqueta: 'Inicio', icono: 'home', to: '/', activo: n === 'inicio' },
    { etiqueta: 'Mi plan', icono: 'clipboard', to: ultimo ? `/plan/${ultimo}` : '/plan', activo: n === 'plan' || n === 'acompanante' },
    { etiqueta: 'Centro', icono: 'building', to: '/centro', activo: n === 'centro' },
    { etiqueta: 'Enfermera', icono: 'pulse', to: '/enfermera', activo: n === 'enfermera' },
  ]
})
</script>

<template>
  <nav aria-label="Navegación principal" class="sticky bottom-0 z-10 print:hidden border-t-2 border-sky-700 bg-white shadow-[0_-4px_12px_rgba(30,64,175,0.15)]">
    <ul class="m-0 flex list-none flex-wrap p-0 grande:grid grande:grid-cols-2">
      <li v-for="t in tabs" :key="t.to" class="flex grow basis-0 [min-width:min(100%,max-content)] grande:basis-auto grande:min-w-0">
        <RouterLink v-slot="{ href, navigate }" :to="t.to" custom>
          <a
            :href="href"
            :aria-current="t.activo ? 'page' : undefined"
            class="flex min-h-16 min-w-0 grow flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center text-[1rem] font-bold no-underline"
            :class="t.activo ? 'bg-sky-700 text-white' : 'bg-white text-sky-900 hover:bg-sky-50'"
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
