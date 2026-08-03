<template>
  <div class="summon-panel">
    <div class="summon-header">
      <h2 class="banner-title">🔮 神圣怪兽卡包召唤阵 🔮</h2>
      <p class="banner-subtitle">必定获得怪兽卡片！最高可获得 UR 级“三幻神”与“青眼白龙”</p>
    </div>

    <div class="summon-options">
      <div
        v-for="option in summonOptions"
        :key="option.id"
        class="summon-option"
      >
        <div class="option-icon">{{ option.icon }}</div>
        <div class="option-name">{{ option.name }}</div>
        <div class="option-desc">{{ option.description }}</div>
        <div class="option-cost">
          <span v-if="option.goldCost">💰 {{ option.goldCost.toLocaleString() }} 金币</span>
          <span v-if="option.gemCost">💎 {{ option.gemCost }} 钻石</span>
        </div>
        <button
          class="summon-btn"
          :disabled="!canSummon(option)"
          @click="performSummon(option)"
        >
          {{ canSummon(option) ? '立即召唤' : '资源不足' }}
        </button>
      </div>
    </div>

    <!-- 召唤结果金光爆棚弹窗 -->
    <div v-if="resultMonster" class="summon-result-overlay">
      <div class="summon-result-panel" :class="`rarity-${resultMonster.rarity.toLowerCase()}`">
        <div class="result-light-ray"></div>
        <h3 class="result-title">🌟 契约完成！召唤成功！ 🌟</h3>
        <div class="result-card-box">
          <Card :card="resultMonster" />
        </div>
        <button class="close-btn" @click="closeResult">加入卡库 (Confirm)</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'
import { createBattleMonster } from '@/utils/battle.js'
import monstersData from '@/data/monsters.json'

const gameStore = useGameStore()
const resultMonster = ref(null)

const summonOptions = [
  {
    id: 'gold_summon',
    name: '金币标准卡包',
    icon: '📦',
    description: '概率获得 R / SR 级基础怪兽',
    goldCost: 1000,
    rates: { N: 0.4, R: 0.5, SR: 0.1, SSR: 0, UR: 0 }
  },
  {
    id: 'gem_summon',
    name: '钻石神圣卡包',
    icon: '🔮',
    description: '大幅提升 SR / SSR 级稀有怪兽概率',
    gemCost: 100,
    rates: { N: 0.1, R: 0.4, SR: 0.35, SSR: 0.1, UR: 0.05 }
  },
  {
    id: 'ur_god_summon',
    name: '幻神限定召唤阵',
    icon: '⚡',
    description: '神级强力契约！高概率爆出 UR 青眼白龙/幻神卡',
    gemCost: 300,
    rates: { N: 0, R: 0.2, SR: 0.4, SSR: 0.25, UR: 0.15 }
  }
]

function canSummon(option) {
  if (option.goldCost && gameStore.player.gold < option.goldCost) return false
  if (option.gemCost && gameStore.player.gems < option.gemCost) return false
  return true
}

function performSummon(option) {
  if (option.goldCost) gameStore.player.gold -= option.goldCost
  if (option.gemCost) gameStore.player.gems -= option.gemCost

  // Determine rarity from rates
  const rand = Math.random()
  let cumulative = 0
  let targetRarity = 'R'
  for (const [rarity, rate] of Object.entries(option.rates)) {
    cumulative += rate
    if (rand <= cumulative) {
      targetRarity = rarity
      break
    }
  }

  // Filter monsters matching targetRarity
  let pool = monstersData.filter(m => m.rarity === targetRarity)
  if (pool.length === 0) pool = monstersData

  const randomMonster = pool[Math.floor(Math.random() * pool.length)]
  const newCard = createBattleMonster(randomMonster, 1)

  gameStore.addCard(newCard)
  resultMonster.value = newCard
  gameStore.saveGameData()
}

function closeResult() {
  resultMonster.value = null
}
</script>

<style scoped>
.summon-panel {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
}

.summon-header {
  text-align: center;
  margin-bottom: 25px;
}

.banner-title {
  font-size: 24px;
  color: var(--ygo-gold-bright);
  text-shadow: 0 0 12px rgba(243, 210, 96, 0.6);
}

.banner-subtitle {
  font-size: 13px;
  color: #b0a8ba;
  margin-top: 6px;
}

.summon-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.summon-option {
  padding: 24px;
  background: linear-gradient(135deg, rgba(28, 24, 36, 0.95), rgba(12, 10, 18, 0.95));
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 12px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  transition: all 0.3s ease;
}

.summon-option:hover {
  transform: translateY(-4px);
  border-color: var(--ygo-gold-bright);
  box-shadow: 0 8px 25px rgba(243, 210, 96, 0.3);
}

.option-icon {
  font-size: 52px;
  margin-bottom: 10px;
}

.option-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--ygo-gold-bright);
}

.option-desc {
  font-size: 11px;
  color: #b0a8ba;
  margin: 8px 0 12px;
}

.option-cost {
  font-family: 'Orbitron', monospace;
  font-weight: 700;
  font-size: 13px;
  color: var(--ygo-gold);
  margin-bottom: 16px;
}

.summon-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #f3d260, #8a6414);
  color: #000;
  font-weight: 900;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  width: 100%;
  transition: all 0.2s;
}

.summon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background: #444;
  color: #888;
}

.summon-result-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.summon-result-panel {
  position: relative;
  background: linear-gradient(135deg, #1c142c, #0a0812);
  border: 2px solid var(--ygo-gold);
  padding: 30px 40px;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 0 50px rgba(243, 210, 96, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.result-title {
  color: var(--ygo-gold-bright);
  font-size: 20px;
  margin-bottom: 20px;
}

.result-card-box {
  margin: 15px 0;
  transform: scale(1.2);
}

.close-btn {
  margin-top: 25px;
  padding: 12px 36px;
  background: linear-gradient(135deg, #f3d260, #8a6414);
  color: #000;
  font-weight: 900;
  font-size: 15px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
}
</style>