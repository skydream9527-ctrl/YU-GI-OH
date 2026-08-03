<template>
  <div class="shop-modal-overlay">
    <div class="shop-modal-panel">
      <div class="shop-header">
        <h2>🏪 地牢秘境商人 (Dungeon Merchant)</h2>
        <div class="player-gold">💰 金币: {{ gameStore.player.gold.toLocaleString() }}</div>
      </div>

      <div class="shop-sections">
        <!-- 怪兽卡片出售 -->
        <div class="shop-group">
          <h3>🃏 怪兽卡片</h3>
          <div class="shop-items-grid">
            <div v-for="item in shopItems.monsters" :key="item.id" class="shop-item-card">
              <Card :card="item.monster" />
              <button 
                class="buy-btn"
                :disabled="gameStore.player.gold < item.cost || item.bought"
                @click="buyMonster(item)"
              >
                {{ item.bought ? '已购买' : `💰 ${item.cost}` }}
              </button>
            </div>
          </div>
        </div>

        <!-- 药剂与增益道具 -->
        <div class="shop-group">
          <h3>🧪 恢复与增益道具</h3>
          <div class="shop-items-grid">
            <div v-for="item in shopItems.consumables" :key="item.id" class="shop-item-box">
              <div class="item-icon">{{ item.icon }}</div>
              <div class="item-name">{{ item.name }}</div>
              <div class="item-desc">{{ item.desc }}</div>
              <button 
                class="buy-btn"
                :disabled="gameStore.player.gold < item.cost || item.bought"
                @click="buyConsumable(item)"
              >
                {{ item.bought ? '已售罄' : `💰 ${item.cost}` }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="shop-footer">
        <button class="close-btn" @click="$emit('close')">离开商店</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'
import { createBattleMonster } from '@/utils/battle.js'
import monstersData from '@/data/monsters.json'

defineEmits(['close'])

const gameStore = useGameStore()

const shopItems = ref({
  monsters: [],
  consumables: []
})

onMounted(() => {
  generateShopStock()
})

function generateShopStock() {
  // Random 3 monsters
  const randomMonsters = [...monstersData].sort(() => 0.5 - Math.random()).slice(0, 3)
  const monsterItems = randomMonsters.map((m, idx) => ({
    id: `shop_m_${idx}`,
    monster: createBattleMonster(m, 1),
    cost: m.rarity === 'UR' ? 3000 : m.rarity === 'SSR' ? 1500 : 500,
    bought: false
  }))

  const consumableItems = [
    { id: 'heal_potion', name: '生命圣水', icon: '🍷', desc: '全队恢复 50% 生命值', cost: 200, bought: false },
    { id: 'energy_crystal', name: '能量水晶', icon: '🔮', desc: '全员能量上限 +1', cost: 300, bought: false },
    { id: 'remove_card', name: '卡牌封印服务', icon: '🔥', desc: '从卡组中净化移除一张卡牌', cost: 150, bought: false }
  ]

  shopItems.value = {
    monsters: monsterItems,
    consumables: consumableItems
  }
}

function buyMonster(item) {
  if (gameStore.player.gold >= item.cost && !item.bought) {
    gameStore.player.gold -= item.cost
    gameStore.addCard(item.monster)
    item.bought = true
    alert(`🎉 成功购买《${item.monster.name}》！`)
  }
}

function buyConsumable(item) {
  if (gameStore.player.gold >= item.cost && !item.bought) {
    gameStore.player.gold -= item.cost
    item.bought = true

    if (item.id === 'heal_potion') {
      gameStore.team.forEach(m => {
        m.hp = Math.min(m.maxHp, Math.floor(m.hp + m.maxHp * 0.5))
      })
      alert('🍷 生命圣水成功滋养了全体出战怪兽！')
    } else if (item.id === 'energy_crystal') {
      alert('🔮 能量水晶生效！对战能量上限得到提升。')
    } else if (item.id === 'remove_card') {
      if (gameStore.cards.length > 4) {
        gameStore.cards.pop()
        alert('🔥 商人帮您封印净化了一张多余卡牌。')
      }
    }
  }
}
</script>

<style scoped>
.shop-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.shop-modal-panel {
  background: linear-gradient(135deg, #1c142c, #0a0812);
  border: 2px solid var(--ygo-gold);
  border-radius: 16px;
  padding: 24px 30px;
  width: 90%;
  max-width: 900px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 0 40px rgba(243, 210, 96, 0.4);
}

.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(243, 210, 96, 0.3);
  padding-bottom: 12px;
}

.shop-header h2 {
  color: var(--ygo-gold-bright);
  font-size: 20px;
}

.player-gold {
  font-family: 'Orbitron', monospace;
  font-size: 15px;
  font-weight: 700;
  color: var(--ygo-gold);
}

.shop-group {
  margin-bottom: 20px;
}

.shop-group h3 {
  font-size: 14px;
  color: var(--ygo-gold);
  margin-bottom: 12px;
}

.shop-items-grid {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  justify-content: center;
}

.shop-item-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.shop-item-box {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 10px;
  padding: 15px;
  width: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.item-icon { font-size: 36px; margin-bottom: 6px; }
.item-name { font-size: 14px; font-weight: bold; color: var(--ygo-gold-bright); }
.item-desc { font-size: 11px; color: #b0a8ba; margin: 6px 0 12px; }

.buy-btn {
  padding: 8px 16px;
  background: linear-gradient(135deg, #f3d260, #8a6414);
  color: #000;
  font-weight: 900;
  border: none;
  border-radius: 15px;
  cursor: pointer;
  width: 100%;
}

.buy-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background: #555;
  color: #aaa;
}

.shop-footer {
  text-align: center;
  margin-top: 20px;
}

.close-btn {
  padding: 10px 30px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 1px solid var(--ygo-gold);
  border-radius: 20px;
  cursor: pointer;
}
</style>
