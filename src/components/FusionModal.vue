<template>
  <div class="fusion-modal-overlay">
    <div class="fusion-modal-panel">
      <div class="modal-header">
        <h2>🌀 神圣怪兽融合阵 (Fusion Summon)</h2>
        <button class="close-x" @click="$emit('close')">✕</button>
      </div>

      <div class="fusion-recipes-list">
        <div v-for="recipe in fusionRecipes" :key="recipe.id" class="recipe-card">
          <div class="recipe-materials-row">
            <div v-for="(matId, idx) in recipe.materials" :key="idx" class="material-item">
              <span class="mat-name">{{ getMonsterName(matId) }}</span>
              <span class="mat-status" :class="{ owned: checkMonsterOwned(matId) }">
                {{ checkMonsterOwned(matId) ? '✓ 已拥有' : '✕ 未拥有' }}
              </span>
            </div>
          </div>

          <div class="fusion-arrow">
            <span>🌀 融合发动 ➔</span>
          </div>

          <div class="result-monster-preview">
            <Card :card="recipe.resultMonsterCard" />
            <button 
              class="fusion-act-btn"
              :disabled="!canPerformRecipe(recipe)"
              @click="performFusion(recipe)"
            >
              {{ canPerformRecipe(recipe) ? '发动融合召唤！' : '素材不足' }}
            </button>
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

const emit = defineEmits(['close'])
const gameStore = useGameStore()

const ultimateDragonTemplate = monstersData.find(m => m.id === 'blue_eyes_ultimate_dragon') || monstersData[0]
const darkDragoonTemplate = monstersData.find(m => m.id === 'red_eyes_dark_dragoon') || monstersData[1]

const fusionRecipes = ref([
  {
    id: 'ultimate_dragon_recipe',
    name: '青眼究极龙融合',
    materials: ['blue_eyes_white_dragon', 'blue_eyes_white_dragon', 'blue_eyes_white_dragon'],
    resultMonsterCard: createBattleMonster(ultimateDragonTemplate, 10)
  },
  {
    id: 'dark_dragoon_recipe',
    name: '超魔导龙骑士融合',
    materials: ['dark_magician', 'red_eyes_black_dragon'],
    resultMonsterCard: createBattleMonster(darkDragoonTemplate, 10)
  }
])

function getMonsterName(templateId) {
  const m = monstersData.find(x => x.id === templateId)
  return m ? m.name : templateId
}

function checkMonsterOwned(templateId) {
  return gameStore.cards.some(c => c.templateId === templateId || c.id === templateId)
}

function canPerformRecipe(recipe) {
  for (const matId of recipe.materials) {
    if (!checkMonsterOwned(matId)) return false
  }
  return true
}

function performFusion(recipe) {
  if (!canPerformRecipe(recipe)) return

  // Remove material cards
  for (const matId of recipe.materials) {
    const idx = gameStore.cards.findIndex(c => c.templateId === matId || c.id === matId)
    if (idx !== -1) {
      gameStore.cards.splice(idx, 1)
    }
  }

  // Add fusion monster to cards & team
  gameStore.addCard(recipe.resultMonsterCard)
  if (gameStore.team.length < 4) {
    gameStore.team.push(recipe.resultMonsterCard)
  }

  gameStore.saveGameData()
  alert(`🌀 融合降临成功！你神圣召唤出了《${recipe.resultMonsterCard.name}》 (ATK ${recipe.resultMonsterCard.atk})！`)
  emit('close')
}
</script>

<style scoped>
.fusion-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.fusion-modal-panel {
  background: linear-gradient(135deg, #1c142c, #0a0812);
  border: 2px solid var(--ygo-gold);
  border-radius: 16px;
  padding: 24px 30px;
  width: 90%;
  max-width: 850px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 0 50px rgba(192, 64, 255, 0.5);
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
  color: #c040ff;
  text-shadow: 0 0 10px rgba(192, 64, 255, 0.6);
}

.close-x {
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
}

.fusion-recipes-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 20px;
}

.recipe-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(192, 64, 255, 0.3);
  border-radius: 12px;
  gap: 15px;
  flex-wrap: wrap;
}

.recipe-materials-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.material-item {
  display: flex;
  gap: 10px;
  font-size: 12px;
}

.mat-name { color: var(--ygo-gold-bright); font-weight: bold; }
.mat-status { color: #ff4d4d; }
.mat-status.owned { color: #10b981; }

.fusion-arrow {
  font-size: 14px;
  color: #c040ff;
  font-weight: bold;
}

.result-monster-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.fusion-act-btn {
  padding: 8px 20px;
  background: linear-gradient(135deg, #c040ff, #7e22ce);
  color: #fff;
  font-weight: 900;
  border: none;
  border-radius: 15px;
  cursor: pointer;
  box-shadow: 0 0 15px rgba(192, 64, 255, 0.6);
}

.fusion-act-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background: #555;
  color: #aaa;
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
