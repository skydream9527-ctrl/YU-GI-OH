<template>
  <div class="level-list">
    <div class="chapter-header">
      <h2>{{ chapter.name }}</h2>
    </div>

    <div class="levels">
      <div
        v-for="level in chapter.levels"
        :key="level.id"
        class="level-item"
        :class="{
          completed: isCompleted(level.id),
          locked: isLocked(level.id),
          current: isCurrent(level.id)
        }"
        @click="selectLevel(level)"
      >
        <div class="level-name">{{ level.name }}</div>
        <div class="level-type">{{ levelTypeText(level.type) }}</div>
        <div class="level-status">
          {{ statusText(level.id) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useGameStore } from '@/stores/gameStore.js'

const props = defineProps({
  chapter: Object
})

const emit = defineEmits(['select'])

const gameStore = useGameStore()

function isCompleted(levelId) {
  return gameStore.progress.completedLevels.includes(levelId)
}

function isLocked(levelId) {
  // TODO: 实现关卡解锁逻辑
  return false
}

function isCurrent(levelId) {
  return false
}

function statusText(levelId) {
  if (isCompleted(levelId)) return '✅ 已通关'
  if (isLocked(levelId)) return '🔒 未解锁'
  return '⏳ 可挑战'
}

function levelTypeText(type) {
  const texts = {
    normal: '普通',
    elite: '精英',
    boss: 'Boss',
    special: '特殊'
  }
  return texts[type] || type
}

function selectLevel(level) {
  if (!isLocked(level.id)) {
    emit('select', level)
  }
}
</script>

<style scoped>
.level-item {
  padding: 15px;
  background: rgba(255,255,255,0.2);
  border-radius: 8px;
  margin-bottom: 10px;
  cursor: pointer;
}

.level-item.completed {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
}

.level-item.locked {
  opacity: 0.5;
  cursor: not-allowed;
}

.level-item.current {
  border: 2px solid #ffd700;
}
</style>