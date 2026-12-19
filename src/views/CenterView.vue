<script setup lang="ts">
import IconBase from '../components/ui/IconBase.vue'
import { AVISO_FICTICIO, establecimiento, tablasN231, TIPO_IDENT_HISTORIA_CLINICA } from '../data'
import { decodificarDireccion } from '../domain/n231Decoder'

const dir = decodificarDireccion(establecimiento, tablasN231)
const tipoId = tablasN231.tipoIdentificador[TIPO_IDENT_HISTORIA_CLINICA]
</script>

<template>
  <h1 id="vista-titulo" tabindex="-1" class="text-4xl font-bold leading-tight text-sky-900">Establecimiento</h1>

  <section class="mt-4" aria-labelledby="centro-nombre">
    <h2 id="centro-nombre" class="flex items-start gap-2 text-xl font-bold">
      <IconBase name="building" class="mt-0.5" />
      <span class="min-w-0">{{ establecimiento.nombre }}</span>
    </h2>
    <dl class="mt-3 flex flex-col gap-3 text-base">
      <div>
        <dt class="font-bold">Dirección</dt>
        <dd class="text-lg">{{ dir.legible }}</dd>
      </div>
      <div>
        <dt class="font-bold">Dónde llegar</dt>
        <dd class="text-lg">{{ establecimiento.recepcion }}</dd>
      </div>
    </dl>
  </section>

  <p class="mt-4 flex items-start gap-2 rounded-xl border-2 border-amber-700 bg-amber-50 p-3 text-base text-amber-900" role="note">
    <IconBase name="info" class="mt-0.5" />
    <span class="min-w-0">{{ AVISO_FICTICIO }} Este centro no existe.</span>
  </p>

  <details class="mt-5 border-t-2 border-slate-300 pt-3">
    <summary class="min-h-12 cursor-pointer py-2.5 text-lg font-bold">Detalles técnicos / Códigos N°231</summary>
    <p class="mt-1 text-base text-slate-800">
      Códigos de la Norma Técnica N°231 (Estándares de Información en Salud, DEIS - MINSAL) que respaldan la dirección.
    </p>
    <dl class="mt-3 flex flex-col gap-3 text-base">
      <div v-for="c in dir.codigos" :key="c.etiqueta">
        <dt class="font-bold">{{ c.etiqueta }}</dt>
        <dd>{{ c.codigo }} → {{ c.valor }}</dd>
      </div>
      <div>
        <dt class="font-bold">Tipo de identificador del paciente</dt>
        <dd>{{ TIPO_IDENT_HISTORIA_CLINICA }} → {{ tipoId }}</dd>
      </div>
      <div>
        <dt class="font-bold">Código DEIS del establecimiento</dt>
        <dd>{{ establecimiento.codigo_deis }} (inventado, no corresponde a un establecimiento real)</dd>
      </div>
    </dl>
  </details>
</template>
