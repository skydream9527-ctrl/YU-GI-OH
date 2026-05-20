<template>
  <div class="cards-view">
    <header class="cards-header">
      <h1>卡牌收藏</h1>
      <div class="collection-stats">
        收藏进度: {{ gameStore.cards.length }} / {{ totalMonsters }}
      </div>
    </header>

    <div class="filter-bar">
      <button
        v-for="filter in filters"
        :key="filter.value"
        :class="{ active: currentFilter === filter.value }"
        @click="currentFilter = filter.value"
      >
        {{ filter.label }}
      </button>
    </div>

    <div class="cards-grid">
      <Card
        v-for="card in filteredCards"
        :key="card.id"
        :card="card"
        @click="selectCard"
      />
    </div>

    <CardDetail
      v-if="selectedCard"
      :card="selectedCard"
      @close="selectedCard = null"
      @evolve="handleEvolve"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'
import CardDetail from '@/components/CardDetail.vue'
import monstersData from '@/data/monsters.json'

const gameStore = useGameStore()

const selectedCard = ref(null)
const currentFilter = ref('all')

const filters = [
  { label: '全部', value: 'all' },
  { label: '龙族', value: 'dragon' },
  { label: '精灵', value: 'elf' },
  { label: '灵魂', value: 'spirit' },
  { label: '鸟族', value: 'bird' }
]

const totalMonsters = computed(() => monstersData.length)

const filteredCards = computed(() => {
  if (currentFilter.value === 'all') {
    return gameStore.cards
  }
  return gameStore.cards.filter(card => card.race === currentFilter.value)
})

function selectCard(card) {
  selectedCard.value = card
}

function handleEvolve(card) {
  // TODO: 跳转到进化页面或显示进化选项
  console.log('进化:', card)
  selectedCard.value = null
}

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.cards-view {
  padding: 20px;
}

.cards-header {
  margin-bottom: 20px;
}

.cards-header h1 {
  margin-bottom: 10px;
}

.collection-stats {
  font-size: 14px;
  opacity: 0.8;
}

.filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.filter-bar button {
  padding: 8px 16px;
  background: rgba(255,255,255,0.2);
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.filter-bar button.active {
  background: #3498db;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
}
</style>