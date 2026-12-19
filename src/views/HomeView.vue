<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import IconBase from '../components/ui/IconBase.vue'
import { buscarPaciente, getProcedimiento, pacientesDemo } from '../data'

const router = useRouter()
const codigo = ref('')
const error = ref('')

function ver() {
  const p = buscarPaciente(codigo.value)
  if (!p) {
    error.value = codigo.value.trim()
      ? `No encontramos el código «${codigo.value.trim()}». Revisa que esté escrito igual que en tu orden.`
      : 'Escribe tu código de cirugía para ver tu plan.'
    return
  }
  error.value = ''
  router.push(`/plan/${p.paciente_id}`)
}
</script>

<template>
  <h1 id="vista-titulo" tabindex="-1" class="text-3xl font-bold leading-tight text-slate-900">
    Prepara tu cirugía paso a paso
  </h1>
  <p class="mt-2 text-lg text-slate-800">
    Escribe tu código y te mostramos qué hacer, a qué hora y qué te falta.
  </p>

  <form class="card mt-6" novalidate @submit.prevent="ver">
    <label for="codigo" class="block text-lg font-semibold">Código de cirugía</label>
    <p id="codigo-ayuda" class="mt-1 text-base text-slate-700">Por ejemplo: PAC-061 o CIR-4821.</p>
    <input
      id="codigo"
      v-model="codigo"
      class="field mt-2"
      type="text"
      autocomplete="off"
      autocapitalize="characters"
      spellcheck="false"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? 'codigo-ayuda codigo-error' : 'codigo-ayuda'"
    />
    <p v-if="error" id="codigo-error" role="alert" class="mt-2 flex items-start gap-2 text-base font-semibold text-red-800">
      <IconBase name="alert" class="mt-0.5" />
      <span class="min-w-0">{{ error }}</span>
    </p>
    <button type="submit" class="btn-primary mt-4 w-full">Ver mi plan</button>
  </form>

  <section class="mt-8" aria-labelledby="demo-titulo">
    <h2 id="demo-titulo" class="text-xl font-bold">Pacientes de demostración</h2>
    <p class="mt-1 text-base text-slate-700">Toca uno para ver su plan sin escribir nada.</p>
    <ul class="mt-3 m-0 flex list-none flex-col gap-3 p-0">
      <li v-for="p in pacientesDemo" :key="p.paciente_id">
        <button type="button" class="btn-secondary w-full flex-col !items-start !text-left" @click="router.push(`/plan/${p.paciente_id}`)">
          <span>{{ p.paciente_id }}</span>
          <span class="text-base font-normal text-slate-800">{{ getProcedimiento(p.procedimiento_id).nombre }}</span>
        </button>
      </li>
    </ul>
  </section>

  <section class="mt-8" aria-labelledby="enf-titulo">
    <h2 id="enf-titulo" class="text-xl font-bold">¿Eres del equipo de enfermería?</h2>
    <RouterLink to="/enfermera" class="btn-secondary mt-3 w-full">
      <IconBase name="pulse" />
      <span>Ir a la vista Enfermera</span>
    </RouterLink>
  </section>
</template>
