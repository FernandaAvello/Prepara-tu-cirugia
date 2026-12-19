import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import PatientView from './views/PatientView.vue'
import CompanionView from './views/CompanionView.vue'
import CenterView from './views/CenterView.vue'
import NurseView from './views/NurseView.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'inicio', component: HomeView, meta: { titulo: 'Inicio' } },
    { path: '/plan/:codigo?', name: 'plan', component: PatientView, meta: { titulo: 'Mi plan' } },
    { path: '/acompanante/:codigo', name: 'acompanante', component: CompanionView, meta: { titulo: 'Vista para acompañante' } },
    { path: '/centro', name: 'centro', component: CenterView, meta: { titulo: 'Establecimiento' } },
    { path: '/enfermera', name: 'enfermera', component: NurseView, meta: { titulo: 'Enfermera' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
