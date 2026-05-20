<template>
  <div class="dungeon-view">
    <header class="dungeon-header">
      <h1>第{{ chapter }}章 地牢</h1>
      <div class="floor-info">
        层数: {{ dungeonStore.currentFloor }}
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
    </header>

    <div v-if="currentRoom" class="room-container">
      <div class="room-info">
        <h2>{{ roomTitle }}</h2>
        <p>{{ roomDescription }}</p>
      </div>

      <div class="room-actions">
        <button 
          v-if="currentRoom.type === 'battle' || currentRoom.type === 'elite' || currentRoom.type === 'boss'"
          class="action-btn battle"
          @click="enterBattle"
        >
          进入战斗
        </button>
        
        <button 
          v-if="currentRoom.type === 'rest'"
          class="action-btn heal"
          @click="healTeam"
        >
          恢复HP (30%)
        </button>
        
        <button 
          v-if="currentRoom.type === 'shop'"
          class="action-btn shop"
          @click="openShop"
        >
          打开商店
        </button>
        
        <button 
          v-if="currentRoom.type === 'event'"
          class="action-btn event"
          @click="triggerEvent"
        >
          触发事件
        </button>
      </div>

      <div v-if="rewards" class="rewards-panel">
        <h3>获得奖励</h3>
        <div class="reward-list">
          <div v-if="rewards.gold" class="reward-item">
            金币: +{{ rewards.gold }}
          </div>
          <div v-if="rewards.exp" class="reward-item">
            经验: +{{ rewards.exp }}
          </div>
        </div>
        <button class="action-btn" @click="collectRewards">确认</button>
      </div>
    </div>

    <div v-else class="dungeon-complete">
      <h2>地牢探索完成！</h2>
      <button class="action-btn" @click="returnToTown">返回城镇</button>
    </div>

    <div class="relics-panel">
      <h3>遗物</h3>
      <div class="relic-list">
        <div v-for="relic in dungeonStore.relics" :key="relic.id" class="relic-item">
          {{ relic.name }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDungeonStore } from '@/stores/dungeonStore.js'
import { useGameStore } from '@/stores/gameStore.js'

const props = defineProps({
  chapter: {
    type: String,
    required: true
  }
})

const router = useRouter()
const dungeonStore = useDungeonStore()
const gameStore = useGameStore()

const rewards = ref(null)

const currentRoom = computed(() => dungeonStore.currentRoom)

const progressPercent = computed(() => {
  return Math.floor(dungeonStore.progress * 100)
})

const roomTitle = computed(() => {
  if (!currentRoom.value) return ''
  const titles = {
    battle: '普通战斗',
    elite: '精英战斗',
    boss: 'Boss战斗',
    event: '随机事件',
    shop: '商店',
    rest: '休息点'
  }
  return titles[currentRoom.value.type] || '未知房间'
})

const roomDescription = computed(() => {
  if (!currentRoom.value) return ''
  switch (currentRoom.value.type) {
    case 'battle':
      return `遭遇 ${currentRoom.value.enemies.length} 只怪兽`
    case 'elite':
      return `遭遇精英怪兽: ${currentRoom.value.enemies[0]?.name}`
    case 'boss':
      return `Boss战: ${currentRoom.value.enemies[0]?.name}`
    case 'event':
      return currentRoom.value.event?.description || '你遇到了一个神秘事件'
    case 'shop':
      return '商人愿意与你交易'
    case 'rest':
      return '一处安全的休息点'
    default:
      return ''
  }
})

onMounted(() => {
  if (!dungeonStore.isInDungeon) {
    dungeonStore.startDungeon(parseInt(props.chapter))
  }
})

function enterBattle() {
  router.push(`/battle/${currentRoom.value.id}`)
}

function healTeam() {
  // Heal logic will be implemented
  dungeonStore.completeCurrentRoom()
}

function openShop() {
  // Shop logic will be implemented
}

function triggerEvent() {
  // Event logic will be implemented
}

function collectRewards() {
  if (rewards.value) {
    gameStore.addGold(rewards.value.gold || 0)
    gameStore.addExp(rewards.value.exp || 0)
    rewards.value = null
    dungeonStore.completeCurrentRoom()
  }
}

function returnToTown() {
  dungeonStore.endDungeon()
  router.push('/adventure')
}
</script>

<style scoped>
.dungeon-view {
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.dungeon-header {
  margin-bottom: 20px;
}

.dungeon-header h1 {
  margin: 0 0 10px 0;
  color: #ffd700;
}

.progress-bar {
  height: 8px;
  background: rgba(255,255,255,0.2);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #3498db;
  transition: width 0.3s ease;
}

.room-container {
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.room-info {
  margin-bottom: 20px;
}

.room-info h2 {
  margin: 0 0 10px 0;
  color: #fff;
}

.room-info p {
  margin: 0;
  opacity: 0.8;
}

.room-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.action-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  transition: transform 0.2s, background 0.2s;
}

.action-btn:hover {
  transform: scale(1.05);
}

.action-btn.battle {
  background: #e74c3c;
  color: white;
}

.action-btn.heal {
  background: #2ecc71;
  color: white;
}

.action-btn.shop {
  background: #f39c12;
  color: white;
}

.action-btn.event {
  background: #9b59b6;
  color: white;
}

.rewards-panel {
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
  padding: 15px;
  margin-top: 20px;
}

.rewards-panel h3 {
  margin: 0 0 10px 0;
  color: #ffd700;
}

.reward-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 15px;
}

.reward-item {
  padding: 8px;
  background: rgba(255,255,255,0.1);
  border-radius: 4px;
}

.relics-panel {
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 20px;
}

.relics-panel h3 {
  margin: 0 0 10px 0;
  color: #ffd700;
}

.relic-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.relic-item {
  padding: 8px 12px;
  background: rgba(255,215,0,0.2);
  border: 1px solid #ffd700;
  border-radius: 4px;
  font-size: 14px;
}

.dungeon-complete {
  text-align: center;
  padding: 40px;
}

.dungeon-complete h2 {
  color: #ffd700;
  margin-bottom: 20px;
}
</style>
