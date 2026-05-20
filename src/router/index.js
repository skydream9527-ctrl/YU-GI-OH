import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import AdventureView from '@/views/AdventureView.vue'
import CardsView from '@/views/CardsView.vue'
import SummonView from '@/views/SummonView.vue'
import SettingsView from '@/views/SettingsView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/adventure', component: AdventureView },
  { path: '/cards', component: CardsView },
  { path: '/summon', component: SummonView },
  { path: '/settings', component: SettingsView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router