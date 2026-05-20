<template>
  <div v-if="level" class="level-detail-overlay" @click.self="$emit('close')">
    <div class="level-detail-panel">
      <button class="close-btn" @click="$emit('close')">✕</button>

      <div class="detail-header">
        <h2>{{ level.name }}</h2>
        <div class="detail-meta">
          <span class="level-type">{{ levelTypeText }}</span>
          <span class="recommended-level">推荐等级: Lv.{{ level.recommendedLevel }}</span>
        </div>
      </div>

      <div class="detail-enemies">
        <h3>敌人信息</h3>
        <div class="enemy-list">
          <div v-for="enemy in level.enemies" :key="enemy.monsterId" class="enemy-item">
            <div class="enemy-name">{{ getMonsterName(enemy.monsterId) }}</div>
            <div class="enemy-level">Lv.{{ enemy.level }}</div>
          </div>
        </div>
      </div>

      <div class="detail-drops">
        <h3>通关奖励</h3>
        <div class="drop-info">
          <div>金币: {{ level.drops.gold }}</div>
          <div v-if="level.drops.cards?.length">可获得卡牌</div>
          <div v-if="level.drops.materials?.length">素材: {{ level.drops.materials.join(', ') }}</div>
        </div>
      </div>

      <div class="detail-actions">
        <button class="start-btn" @click="startBattle">
          开始战斗
        </button>
        <button class="cancel-btn" @click="$emit('close')">
          取消
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import monstersData from '@/data/monsters.json'

const props = defineProps({
  level: Object
})

const emit = defineEmits(['close', 'start'])

const levelTypeText = computed(() => {
  const texts = {
    normal: '普通关卡',
    elite: '精英关卡',
    boss: 'Boss关卡',
    special: '特殊关卡'
  }
  return texts[props.level?.type] || '普通关卡'
})

function getMonsterName(monsterId) {
  const monster = monstersData.find(m => m.id === monsterId)
  return monster?.name || monsterId
}

function startBattle() {
  emit('start', props.level)
}
</script>

<style scoped>
.level-detail-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.level-detail-panel {
  background: #2c3e50;
  padding: 30px;
  border-radius: 12px;
  max-width: 400px;
  width: 90%;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: transparent;
  color: white;
  font-size: 20px;
  border: none;
  cursor: pointer;
}

.detail-header {
  margin-bottom: 20px;
}

.detail-meta {
  display: flex;
  gap: 15px;
  margin-top: 10px;
  opacity: 0.8;
}

.detail-enemies,
.detail-drops {
  margin-top: 20px;
  padding: 15px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
}

.enemy-item {
  padding: 10px;
  background: rgba(255,255,255,0.1);
  border-radius: 5px;
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
}

.drop-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

.start-btn {
  flex: 1;
  padding: 12px;
  background: #27ae60;
  color: white;
  font-weight: bold;
}

.cancel-btn {
  flex: 1;
  padding: 12px;
  background: #e74c3c;
  color: white;
}
</style>