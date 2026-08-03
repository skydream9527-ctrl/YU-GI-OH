<template>
  <div class="summon-panel">
    <div class="summon-header">
      <h2 class="banner-title">🔮 神圣怪兽卡包召唤阵 🔮</h2>
      <p class="banner-subtitle">必定获得怪兽卡片！最高可爆出 UR 级“三幻神”、“青眼白龙”及埃及使者部件</p>
    </div>

    <div class="summon-options">
      <!-- 单抽 -->
      <div class="summon-option">
        <div class="option-icon">📦</div>
        <div class="option-name">单张卡包召唤</div>
        <div class="option-desc">概率获得 R / SR / SSR 级怪兽</div>
        <div class="option-cost">💰 1,000 金币</div>
        <button
          class="summon-btn"
          :disabled="gameStore.player.gold < 1000"
          @click="performSummon(1)"
        >
          单抽召唤
        </button>
      </div>

      <!-- 十连抽 -->
      <div class="summon-option multi-pull">
        <div class="option-icon">✨</div>
        <div class="option-name">十连神圣召唤 (10x Pull)</div>
        <div class="option-desc">保底获得 SR 以上怪兽！额外赠送契约徽章</div>
        <div class="option-cost">💰 9,000 金币 (9折) / 💎 900 钻石</div>
        <button
          class="summon-btn multi-btn"
          :disabled="gameStore.player.gold < 9000 && gameStore.player.gems < 900"
          @click="performSummon(10)"
        >
          🚀 爆发十连抽！
        </button>
      </div>

      <!-- 幻神限定阵 -->
      <div class="summon-option god-pull">
        <div class="option-icon">⚡</div>
        <div class="option-name">幻神限定召唤阵</div>
        <div class="option-desc">神级强力契约！高概率爆出 UR 青眼白龙/幻神卡</div>
        <div class="option-cost">💎 300 钻石</div>
        <button
          class="summon-btn god-btn"
          :disabled="gameStore.player.gems < 300"
          @click="performGodSummon"
        >
          ⚡ 幻神降临召唤
        </button>
      </div>
    </div>

    <!-- 召唤结果网格弹窗 (10x Grid) -->
    <div v-if="resultCards.length > 0" class="summon-result-overlay">
      <div class="summon-result-panel" :class="{ 'is-ten': resultCards.length > 1 }">
        <h3 class="result-title">🌟 契约完成！获得以下卡牌！ 🌟</h3>
        <div class="result-cards-grid">
          <div v-for="(card, i) in resultCards" :key="i" class="grid-card-item">
            <Card :card="card" />
          </div>
        </div>
        <button class="close-btn" @click="closeResult">全部收下 (Confirm)</button>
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
const resultCards = ref([])

function performSummon(count = 1) {
  const goldCost = count === 10 ? 9000 : 1000
  if (gameStore.player.gold < goldCost && gameStore.player.gems < 900) return

  if (gameStore.player.gold >= goldCost) {
    gameStore.player.gold -= goldCost
  } else {
    gameStore.player.gems -= count === 10 ? 900 : 100
  }

  const drawn = []
  for (let i = 0; i < count; i++) {
    const rand = Math.random()
    let rarity = 'R'
    if (rand < 0.05) rarity = 'UR'
    else if (rand < 0.2) rarity = 'SSR'
    else if (rand < 0.5) rarity = 'SR'

    // Guaranteed SR for 10th pull
    if (count === 10 && i === 9 && (rarity === 'R' || rarity === 'N')) {
      rarity = 'SR'
    }

    let pool = monstersData.filter(m => m.rarity === rarity)
    if (pool.length === 0) pool = monstersData

    const template = pool[Math.floor(Math.random() * pool.length)]
    const newCard = createBattleMonster(template, 1)
    gameStore.addCard(newCard)
    drawn.push(newCard)
  }

  resultCards.value = drawn
  gameStore.saveGameData()
}

function performGodSummon() {
  if (gameStore.player.gems < 300) return
  gameStore.player.gems -= 300

  const godPool = monstersData.filter(m => m.rarity === 'UR' || m.rarity === 'SSR')
  const template = godPool[Math.floor(Math.random() * godPool.length)] || monstersData[0]

  const newCard = createBattleMonster(template, 5)
  gameStore.addCard(newCard)
  resultCards.value = [newCard]
  gameStore.saveGameData()
}

function closeResult() {
  resultCards.value = []
}
</script>

<style scoped>
.summon-panel {
  padding: 20px;
  max-width: 950px;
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
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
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

.multi-pull { border-color: #00f0ff; }
.god-pull { border-color: #c040ff; }

.option-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.option-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--ygo-gold-bright);
}

.option-desc {
  font-size: 11px;
  color: #b0a8ba;
  margin: 6px 0 12px;
}

.option-cost {
  font-family: 'Orbitron', monospace;
  font-weight: 700;
  font-size: 12px;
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
}

.multi-btn { background: linear-gradient(135deg, #00f0ff, #0077ff); color: #000; }
.god-btn { background: linear-gradient(135deg, #c040ff, #7e22ce); color: #fff; }

.summon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background: #555;
  color: #aaa;
}

.summon-result-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.summon-result-panel {
  background: linear-gradient(135deg, #1c142c, #0a0812);
  border: 2px solid var(--ygo-gold);
  padding: 30px;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 0 50px rgba(243, 210, 96, 0.7);
  max-width: 900px;
  max-height: 90vh;
  overflow-y: auto;
}

.result-title {
  color: var(--ygo-gold-bright);
  font-size: 20px;
  margin-bottom: 20px;
}

.result-cards-grid {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.grid-card-item {
  animation: cardFlip 0.5s ease-out;
}

@keyframes cardFlip {
  0% { transform: scale(0.5) rotateY(90deg); opacity: 0; }
  100% { transform: scale(1) rotateY(0deg); opacity: 1; }
}

.close-btn {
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