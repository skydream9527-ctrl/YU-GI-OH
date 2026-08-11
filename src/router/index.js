import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import AdventureView from '@/views/AdventureView.vue'
import CardsView from '@/views/CardsView.vue'
import SummonView from '@/views/SummonView.vue'
import SettingsView from '@/views/SettingsView.vue'
import DungeonView from '@/views/DungeonView.vue'
import BattleView from '@/views/BattleView.vue'
import SpireView from '@/views/SpireView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/adventure', component: AdventureView },
  { path: '/cards', component: CardsView },
  { path: '/summon', component: SummonView },
  { path: '/settings', component: SettingsView },
  { path: '/spire', component: SpireView },
  { path: '/dungeon/:chapter', component: DungeonView, props: true },
  { path: '/battle/:roomId', component: BattleView, props: true }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
