<template>
  <div class="evolution-modal-overlay">
    <div class="evolution-modal-panel">
      <div class="modal-header">
        <h2>✨ 怪兽圣光升华进化 (Monster Evolution)</h2>
        <button class="close-x" @click="$emit('close')">✕</button>
      </div>

      <div v-if="monster" class="evolution-body">
        <div class="current-monster-box">
          <h3>出战怪兽现状</h3>
          <Card :card="monster" />
          <div class="monster-level-badge">当前等级: Lv.{{ monster.level }}</div>
        </div>

        <div class="arrow-divider">
          <span>➔</span>
          <span class="sparkle">✨ 进化升华 ✨</span>
        </div>

        <div class="target-monster-box">
          <h3>进化升阶分支</h3>
          <div v-if="targetTemplate" class="target-card-preview">
            <Card :card="targetPreviewMonster" />
            <div class="requirements-box">
              <p>💰 所需金币: {{ evolutionGoldCost.toLocaleString() }}</p>
              <button
                class="evolve-act-btn"
                :disabled="!canEvolve"
                @click="performEvolution"
              >
                {{ canEvolve ? '发动神圣进化！' : '满足进化条件' }}
              </button>
            </div>
          </div>
          <div v-else class="max-evo-hint">
            该怪兽已达终极形态，无需继续进化！
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button class="close-btn" @click="$emit('close')">返回</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'
import { createBattleMonster } from '@/utils/battle.js'
import monstersData from '@/data/monsters.json'

const props = defineProps({
  monster: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'evolved'])
const gameStore = useGameStore()

const evolutionGoldCost = ref(1000)

const targetTemplate = computed(() => {
  // If monster is R, evolve to UR (Blue Eyes or Dark Magician)
  if (props.monster.rarity === 'R' || props.monster.rarity === 'N') {
    return monstersData.find(m => m.id === 'blue_eyes_white_dragon') || monstersData[0]
  }
  if (props.monster.rarity === 'SR') {
    return monstersData.find(m => m.id === 'dark_magician') || monstersData[1]
  }
  return null
})

const targetPreviewMonster = computed(() => {
  if (!targetTemplate.value) return props.monster
  return createBattleMonster(targetTemplate.value, props.monster.level + 5)
})

const canEvolve = computed(() => {
  return targetTemplate.value && gameStore.player.gold >= evolutionGoldCost.value
})

function performEvolution() {
  if (!canEvolve.value) return

  gameStore.player.gold -= evolutionGoldCost.value

  // Replace monster card in store
  const newMonster = createBattleMonster(targetTemplate.value, props.monster.level + 5)
  const idx = gameStore.cards.findIndex(c => c.id === props.monster.id)
  if (idx !== -1) {
    gameStore.cards[idx] = newMonster
  } else {
    gameStore.addCard(newMonster)
  }

  // Update team if in team
  const teamIdx = gameStore.team.findIndex(c => c.id === props.monster.id)
  if (teamIdx !== -1) {
    gameStore.team[teamIdx] = newMonster
  }

  gameStore.saveGameData()
  alert(`🌟 升华成功！《${props.monster.name}》进化为了《${newMonster.name}》！`)
  emit('evolved', newMonster)
  emit('close')
}
</script>

<style scoped>
.evolution-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.evolution-modal-panel {
  background: linear-gradient(135deg, #1c142c, #0a0812);
  border: 2px solid var(--ygo-gold);
  border-radius: 16px;
  padding: 24px 30px;
  width: 90%;
  max-width: 750px;
  box-shadow: 0 0 40px rgba(243, 210, 96, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(243, 210, 96, 0.3);
  padding-bottom: 10px;
}

.modal-header h2 {
  font-size: 20px;
  color: var(--ygo-gold-bright);
}

.close-x {
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
}

.evolution-body {
  display: flex;
  justify-content: space-around;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.current-monster-box, .target-monster-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.current-monster-box h3, .target-monster-box h3 {
  font-size: 13px;
  color: var(--ygo-gold);
}

.monster-level-badge {
  font-family: 'Orbitron', monospace;
  font-size: 12px;
  color: #00f0ff;
}

.arrow-divider {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 32px;
  color: var(--ygo-gold-bright);
}

.sparkle {
  font-size: 12px;
  color: #c040ff;
}

.requirements-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  font-size: 13px;
  color: var(--ygo-gold);
}

.evolve-act-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #ffd700, #ff8c00);
  color: #000;
  font-weight: 900;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  box-shadow: 0 0 15px rgba(255, 215, 0, 0.6);
}

.evolve-act-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background: #555;
  color: #aaa;
}

.max-evo-hint {
  padding: 20px;
  color: #b0a8ba;
  font-size: 13px;
}

.modal-footer {
  text-align: center;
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
