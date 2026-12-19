<script setup lang="ts">
import { computed } from 'vue'
import IconBase from '../ui/IconBase.vue'
import { formatDiaCompleto, formatHora } from '../../domain/dateCalculator'
import type { PasoCalculado } from '../../types'

/**
 * Hoja para imprimir: solo existe al imprimir (en pantalla está oculta). Es una lista
 * simple de lo pendiente y lo que ya está listo, en blanco y negro y con letra grande.
 * Las medidas van en pt para que no dependan del tamaño de letra elegido en pantalla.
 */
const props = defineProps<{
  plan: PasoCalculado[]
  codigo: string
  procedimiento: string
  inicio: string
  inicioOriginal?: string
}>()

const pendientes = computed(() => props.plan.filter((p) => !p.completado))
const listos = computed(() => props.plan.filter((p) => p.completado))
</script>

<template>
  <div class="hidden print:block" data-impresion>
    <h2 class="m-0 text-[22pt] font-bold leading-tight">Mi plan para la cirugía</h2>
    <p class="mt-2 text-[14pt]">
      <strong>{{ procedimiento }}</strong> · {{ codigo }}
    </p>
    <p class="mt-1 text-[16pt] font-bold">Cirugía: {{ formatHora(inicio) }} del {{ formatDiaCompleto(inicio) }}</p>
    <p v-if="inicioOriginal" class="mt-1 text-[13pt]">
      La fecha cambió. Antes era el {{ formatHora(inicioOriginal) }} del {{ formatDiaCompleto(inicioOriginal) }}. Todos los horarios ya están recalculados.
    </p>

    <section class="mt-6" aria-labelledby="imp-pendientes">
      <h3 id="imp-pendientes" class="m-0 border-b-2 border-black pb-1 text-[18pt] font-bold">Pendientes ({{ pendientes.length }})</h3>
      <p v-if="pendientes.length === 0" class="mt-2 text-[14pt]">No queda ningún paso pendiente.</p>
      <ul v-else class="m-0 mt-2 list-none p-0">
        <li v-for="p in pendientes" :key="p.id" class="flex gap-3 break-inside-avoid border-b border-black py-2.5" :data-imp-paso="p.id">
          <span class="mt-1 size-[14pt] shrink-0 border-2 border-black" aria-hidden="true" />
          <div class="min-w-0 text-[13pt] leading-snug">
            <p class="m-0 text-[15pt] font-bold">{{ p.fechaHoraLegible }}</p>
            <p class="m-0 font-bold">{{ p.titulo }}</p>
            <p class="m-0">{{ p.textoSimple }}</p>
            <p v-if="p.critico" class="m-0 mt-1 flex items-start gap-1 font-bold">
              <IconBase name="alert" class="mt-0.5" />
              <span>Paso crítico: si no lo cumples, tu cirugía puede suspenderse.</span>
            </p>
            <p v-if="p.cambio" class="m-0 mt-1">
              <strong>Antes:</strong> <s>{{ p.cambio.anteriorLegible }}</s> · <strong>Nuevo:</strong> {{ p.cambio.nuevoLegible }}
            </p>
          </div>
        </li>
      </ul>
    </section>

    <section class="mt-6" aria-labelledby="imp-listos">
      <h3 id="imp-listos" class="m-0 border-b-2 border-black pb-1 text-[18pt] font-bold">Listos ({{ listos.length }})</h3>
      <p v-if="listos.length === 0" class="mt-2 text-[14pt]">Todavía no marcas ningún paso como cumplido.</p>
      <ul v-else class="m-0 mt-2 list-none p-0">
        <li v-for="p in listos" :key="p.id" class="flex gap-3 break-inside-avoid border-b border-black py-2" :data-imp-paso="p.id">
          <span class="mt-1 grid size-[14pt] shrink-0 place-items-center border-2 border-black" aria-hidden="true">
            <IconBase name="check" class="!size-[11pt]" />
          </span>
          <div class="min-w-0 text-[13pt] leading-snug">
            <p class="m-0 font-bold">{{ p.titulo }}</p>
            <p class="m-0">{{ p.fechaHoraLegible }}</p>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
