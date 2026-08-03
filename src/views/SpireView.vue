<template>
  <div class="spire-view">
    <header class="spire-header">
      <div class="header-row">
        <h1>🗼 无尽决斗天梯塔 (Infinite Spire)</h1>
        <router-link to="/" class="back-btn">← 返回大厅</router-link>
      </div>
      <p class="spire-desc">挑战 100 层无尽强者！每 5 层遭遇海马濑人、暗游戏与暗马利克等宿敌！</p>
    </header>

    <main class="spire-main">
      <div class="spire-floor-card">
        <div class="floor-badge">当前挑战: 第 {{ currentFloor }} 层</div>
        <div class="rival-preview">
          <div class="rival-icon">{{ rivalIcon }}</div>
          <div class="rival-name">守关宿敌: {{ rivalName }}</div>
          <div class="rival-power">推荐对战战力: {{ (currentFloor * 1200).toLocaleString() }}</div>
        </div>

        <button class="challenge-act-btn" @click="startSpireDuel">
          ⚔️ 开启第 {{ currentFloor }} 层天梯决斗！
        </button>
      </div>

      <div class="spire-rewards-info">
        <h3>🎁 通关奖励预览</h3>
        <div class="reward-tags">
          <span>💰 金币: +{{ currentFloor * 200 }}</span>
          <span>💎 钻石: +{{ currentFloor * 20 }}</span>
          <span v-if="currentFloor % 5 === 0" class="special-tag">🌟 彩虹全息卡牌凭证</span>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBattleStore } from '@/stores/battleStore.js'
import { useGameStore } from '@/stores/gameStore.js'
import { createBattleMonster } from '@/utils/battle.js'
import monstersData from '@/data/monsters.json'

const router = useRouter()
const battleStore = useBattleStore()
const gameStore = useGameStore()

const currentFloor = ref(1)

const rivals = [
  { name: '暗黑决斗者', icon: '👤' },
  { name: '海马濑人 (青眼白龙主将)', icon: '🐉' },
  { name: '武藤游戏 (黑魔导士统帅)', icon: '🧙‍♂️' },
  { name: '暗马利克 (太阳神神官)', icon: '👁️' }
]

const rivalName = computed(() => {
  if (currentFloor.value % 5 === 0) {
    const idx = (currentFloor.value / 5) % rivals.length
    return rivals[idx].name
  }
  return `第 ${currentFloor.value} 层地牢守卫`
})

const rivalIcon = computed(() => {
  if (currentFloor.value % 5 === 0) {
    const idx = (currentFloor.value / 5) % rivals.length
    return rivals[idx].icon
  }
  return '⚔️'
})

function startSpireDuel() {
  const playerMonsters = gameStore.team.length > 0 ? gameStore.team : gameStore.cards.slice(0, 4)

  // Generate enemy team based on floor
  const enemyTemplates = [...monstersData].sort(() => 0.5 - Math.random()).slice(0, 4)
  const enemyMonsters = enemyTemplates.map(m => createBattleMonster(m, Math.floor(currentFloor.value / 2) + 1))

  battleStore.initializeBattle(playerMonsters, enemyMonsters)
  router.push('/battle/spire')
}
</script>

<style scoped>
.spire-view {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  padding-bottom: 80px;
}

.spire-header {
  background: rgba(18, 14, 28, 0.95);
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 25px;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.spire-header h1 {
  font-size: 22px;
  color: var(--ygo-gold-bright);
}

.back-btn {
  color: var(--ygo-gold);
  text-decoration: none;
  font-size: 13px;
}

.spire-desc {
  font-size: 12px;
  color: #b0a8ba;
}

.spire-floor-card {
  background: linear-gradient(135deg, rgba(35, 26, 54, 0.95), rgba(16, 12, 24, 0.95));
  border: 2px solid var(--ygo-gold);
  border-radius: 16px;
  padding: 30px;
  text-align: center;
  box-shadow: 0 0 30px rgba(243, 210, 96, 0.3);
  margin-bottom: 25px;
}

.floor-badge {
  font-family: 'Orbitron', monospace;
  font-size: 18px;
  font-weight: 900;
  color: #00f0ff;
  margin-bottom: 20px;
}

.rival-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 25px;
}

.rival-icon {
  font-size: 56px;
  margin-bottom: 8px;
}

.rival-name {
  font-size: 18px;
  font-weight: bold;
  color: var(--ygo-gold-bright);
}

.rival-power {
  font-size: 13px;
  color: #b0a8ba;
  margin-top: 4px;
}

.challenge-act-btn {
  padding: 14px 40px;
  background: linear-gradient(135deg, #ffd700, #ff8c00);
  color: #000;
  font-weight: 900;
  font-size: 16px;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.6);
}

.spire-rewards-info {
  background: rgba(18, 14, 28, 0.9);
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 12px;
  padding: 16px 20px;
}

.spire-rewards-info h3 {
  font-size: 14px;
  color: var(--ygo-gold);
  margin-bottom: 10px;
}

.reward-tags {
  display: flex;
  gap: 15px;
  font-size: 13px;
  color: #fff;
  flex-wrap: wrap;
}

.special-tag {
  color: #c040ff;
  font-weight: bold;
}
</style>
