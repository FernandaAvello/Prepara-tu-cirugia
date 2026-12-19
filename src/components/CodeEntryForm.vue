<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import IconBase from './ui/IconBase.vue'
import { buscarPaciente } from '../data'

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
  <form class="rounded-2xl border-2 border-sky-700 bg-white p-5 shadow-lg" novalidate @submit.prevent="ver">
    <div class="flex items-start gap-3">
      <span class="grid size-11 shrink-0 place-items-center rounded-full bg-sky-700 text-xl font-bold text-white" aria-hidden="true">1</span>
      <label for="codigo" class="min-w-0 text-2xl font-bold leading-snug text-sky-900">Escribe el código de tu cirugía</label>
    </div>
    <p id="codigo-ayuda" class="mt-2 text-lg text-slate-800">Lo encuentras en tu orden médica. Por ejemplo: <strong>PAC-061</strong> o <strong>CIR-4821</strong>.</p>
    <input
      id="codigo"
      v-model="codigo"
      class="field mt-3 !min-h-16 !border-sky-700 !text-2xl font-bold uppercase"
      type="text"
      autocomplete="off"
      autocapitalize="characters"
      spellcheck="false"
      placeholder="PAC-000"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? 'codigo-ayuda codigo-error' : 'codigo-ayuda'"
    />
    <p v-if="error" id="codigo-error" role="alert" class="mt-3 flex items-start gap-2 rounded-lg border-2 border-red-700 bg-red-50 p-3 text-lg font-bold text-red-800">
      <IconBase name="alert" class="mt-0.5" />
      <span class="min-w-0">{{ error }}</span>
    </p>
    <button type="submit" class="btn-primary mt-4 w-full !min-h-16 text-xl">
      <span>Ver mi plan</span>
      <IconBase name="arrow-right" />
    </button>
  </form>
</template>
