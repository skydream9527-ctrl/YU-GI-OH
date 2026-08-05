<template>
  <div class="cards-view">
    <header class="cards-header">
      <div class="header-title-row">
        <h1>🎴 怪兽卡牌图鉴 & 卡组</h1>
        <div class="action-btns-group">
          <button class="evo-btn-shortcut" @click="openEvolutionWithSelected">✨ 圣光进化</button>
          <button class="fusion-btn-shortcut" @click="showFusionModal = true">🌀 融合神能</button>
          <button class="share-btn-shortcut" @click="exportDeckCode">📋 导出卡组码</button>
          <button class="import-btn-shortcut" @click="importDeckCode">📥 导入卡组码</button>
        </div>
      </div>
      <div class="collection-stats">
        当前收藏进度: <span>{{ gameStore.cards.length }}</span> / {{ totalMonsters }} 张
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
      <div v-for="card in filteredCards" :key="card.id" class="card-item-wrapper">
        <Card :card="card" @click="selectCard(card)" />
        <button class="in-card-evo-btn" @click.stop="openEvolution(card)">✨ 进化</button>
      </div>
    </div>

    <CardDetail
      v-if="selectedCard"
      :card="selectedCard"
      @close="selectedCard = null"
      @evolve="openEvolution(selectedCard)"
    />

    <!-- 进化 Modal -->
    <EvolutionModal
      v-if="showEvolutionModal && evolutionMonster"
      :monster="evolutionMonster"
      @close="showEvolutionModal = false"
      @evolved="onMonsterEvolved"
    />

    <!-- 融合 Modal -->
    <FusionModal
      v-if="showFusionModal"
      @close="showFusionModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'
import CardDetail from '@/components/CardDetail.vue'
import EvolutionModal from '@/components/EvolutionModal.vue'
import FusionModal from '@/components/FusionModal.vue'
import monstersData from '@/data/monsters.json'
import { createBattleMonster } from '@/utils/battle.js'
import { sounds } from '@/utils/sound.js'

const gameStore = useGameStore()

const selectedCard = ref(null)
const showEvolutionModal = ref(false)
const showFusionModal = ref(false)
const evolutionMonster = ref(null)

const currentFilter = ref('all')

const filters = [
  { label: '全部', value: 'all' },
  { label: '龙族', value: 'dragon' },
  { label: '魔法师', value: 'spellcaster' },
  { label: '幻神兽', value: 'divine-beast' },
  { label: '恶魔族', value: 'fiend' }
]

const totalMonsters = computed(() => monstersData.length)

const filteredCards = computed(() => {
  if (currentFilter.value === 'all') {
    return gameStore.cards
  }
  return gameStore.cards.filter(card => card.race === currentFilter.value)
})

function selectCard(card) {
  sounds.playDraw()
  selectedCard.value = card
}

function openEvolution(card) {
  sounds.playSummon()
  evolutionMonster.value = card || gameStore.cards[0]
  showEvolutionModal.value = true
  selectedCard.value = null
}

function openEvolutionWithSelected() {
  evolutionMonster.value = gameStore.cards[0] || monstersData[0]
  showEvolutionModal.value = true
}

function onMonsterEvolved() {
  gameStore.initializeGame()
}

function exportDeckCode() {
  const ids = gameStore.team.map(c => c.templateId || c.id)
  const code = 'YGO-' + btoa(ids.join(','))
  navigator.clipboard?.writeText(code)
  alert(`📋 卡组分享码已生成并复制到剪贴板！\n分享码：${code}`)
}

function importDeckCode() {
  const input = prompt('请输入卡组分享码 (例如 YGO-...)：')
  if (input && input.startsWith('YGO-')) {
    try {
      const raw = atob(input.substring(4))
      const ids = raw.split(',')
      const newTeam = []
      ids.forEach(templateId => {
        const m = monstersData.find(x => x.id === templateId) || monstersData[0]
        const card = createBattleMonster(m, 5)
        newTeam.push(card)
        gameStore.addCard(card)
      })
      gameStore.team = newTeam
      gameStore.saveGameData()
      alert('🎉 成功导入全新最强卡组！')
    } catch {
      alert('❌ 无效的卡组分享码！')
    }
  }
}

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.cards-view {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
  padding-bottom: 80px;
}

.cards-header {
  margin-bottom: 20px;
  background: rgba(18, 14, 28, 0.95);
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid var(--ygo-dark-gold);
}

.header-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.cards-header h1 {
  font-size: 22px;
  color: var(--ygo-gold-bright);
}

.action-btns-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.evo-btn-shortcut, .fusion-btn-shortcut, .share-btn-shortcut, .import-btn-shortcut {
  padding: 6px 14px;
  font-weight: 900;
  font-size: 11px;
  border: none;
  border-radius: 15px;
  cursor: pointer;
}

.evo-btn-shortcut { background: linear-gradient(135deg, #ffd700, #ff8c00); color: #000; }
.fusion-btn-shortcut { background: linear-gradient(135deg, #c040ff, #7e22ce); color: #fff; }
.share-btn-shortcut { background: rgba(0, 240, 255, 0.2); color: #00f0ff; border: 1px solid #00f0ff; }
.import-btn-shortcut { background: rgba(16, 185, 129, 0.2); color: #10b981; border: 1px solid #10b981; }

.collection-stats {
  font-size: 13px;
  color: #b0a8ba;
  margin-top: 6px;
}

.collection-stats span {
  color: var(--ygo-gold-bright);
  font-family: 'Orbitron', monospace;
  font-weight: bold;
}

.filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.filter-bar button {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  color: #aaa;
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 20px;
  cursor: pointer;
  font-size: 13px;
}

.filter-bar button.active {
  background: rgba(243, 210, 96, 0.2);
  color: var(--ygo-gold-bright);
  border-color: var(--ygo-gold-bright);
}

.cards-grid {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.card-item-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.in-card-evo-btn {
  padding: 4px 12px;
  font-size: 10px;
  background: rgba(243, 210, 96, 0.2);
  color: var(--ygo-gold);
  border: 1px solid var(--ygo-gold);
  border-radius: 10px;
  cursor: pointer;
}
</style>