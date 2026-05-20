<template>
  <div class="summon-panel">
    <div class="summon-options">
      <div
        v-for="option in summonOptions"
        :key="option.id"
        class="summon-option"
      >
        <div class="option-icon">{{ option.icon }}</div>
        <div class="option-name">{{ option.name }}</div>
        <div class="option-requirements">
          <div v-for="(count, material) in option.requirements.materials">
            {{ material }}: {{ count }}
          </div>
          <div>金币: {{ option.requirements.gold }}</div>
        </div>
        <button
          :disabled="!canSummon(option)"
          @click="performSummon(option)"
        >
          {{ canSummon(option) ? '召唤' : '素材不足' }}
        </button>
      </div>
    </div>

    <div v-if="resultMonster" class="summon-result">
      <h3>召唤成功！</h3>
      <Card :card="resultMonster" />
      <button @click="closeResult">确认</button>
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
    id: 'random_r',
    name: '随机召唤(R)',
    icon: '✨',
    requirements: {
      materials: { summonStone: 1 },
      gold: 1000
    },
    resultRarity: 'R'
  },
  {
    id: 'random_sr',
    name: '随机召唤(SR)',
    icon: '💎',
    requirements: {
      materials: { summonStone: 3 },
      gold: 3000
    },
    resultRarity: 'SR'
  }
]

function canSummon(option) {
  const materials = option.requirements.materials
  for (const [name, count] of Object.entries(materials)) {
    if ((gameStore.materials[name] || 0) < count) {
      return false
    }
  }
  return gameStore.player.gold >= option.requirements.gold
}

function performSummon(option) {
  // Consume materials
  for (const [name, count] of Object.entries(option.requirements.materials)) {
    gameStore.materials[name] -= count
  }
  gameStore.player.gold -= option.requirements.gold

  // Random monster selection
  const filtered = monstersData.filter(m => m.rarity === option.resultRarity)
  const randomMonster = filtered[Math.floor(Math.random() * filtered.length)]

  // Create new card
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
.summon-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.summon-option {
  padding: 20px;
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  text-align: center;
}

.option-icon {
  font-size: 48px;
}

.summon-result {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #2c3e50;
  padding: 30px;
  border-radius: 12px;
  z-index: 100;
}

.summon-result h3 {
  text-align: center;
  margin-bottom: 20px;
}

.summon-result button {
  display: block;
  margin: 20px auto 0;
  background: #3498db;
  color: white;
  padding: 10px 30px;
}
</style>