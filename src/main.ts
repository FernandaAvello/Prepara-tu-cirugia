import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { router } from './router'
import { initPrefs } from './composables/useDisplayPrefs'

initPrefs()
createApp(App).use(router).mount('#app')
