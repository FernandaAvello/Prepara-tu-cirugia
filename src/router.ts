import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

// Pantallas secundarias bajo demanda (la PWA las deja en caché para uso sin conexión).
const PatientView = () => import('./views/PatientView.vue')
const CompanionView = () => import('./views/CompanionView.vue')
const CenterView = () => import('./views/CenterView.vue')
const HelpView = () => import('./views/HelpView.vue')
const NurseView = () => import('./views/NurseView.vue')

export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'inicio', component: HomeView, meta: { titulo: 'Inicio' } },
    { path: '/plan/:codigo?', name: 'plan', component: PatientView, meta: { titulo: 'Mi plan' } },
    { path: '/acompanante/:codigo', name: 'acompanante', component: CompanionView, meta: { titulo: 'Vista para acompañante' } },
    { path: '/centro', name: 'centro', component: CenterView, meta: { titulo: 'Establecimiento' } },
    { path: '/ayuda', name: 'ayuda', component: HelpView, meta: { titulo: 'Preguntas y palabras' } },
    { path: '/enfermera', name: 'enfermera', component: NurseView, meta: { titulo: 'Enfermera' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
