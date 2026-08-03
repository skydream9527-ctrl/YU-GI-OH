<template>
  <div class="dungeon-view">
    <header class="dungeon-header">
      <div class="dungeon-title-row">
        <h1>第 {{ chapter }} 章 暗黑地牢</h1>
        <button class="leave-dungeon-btn" @click="returnToTown">🚪 撤离地牢</button>
      </div>
      <div class="floor-info">
        当前探险进度: 层数 {{ dungeonStore.currentFloor }} / 10
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
    </header>

    <!-- 树状地牢分支地图 (Dungeon Visual Map) -->
    <div class="dungeon-map-section">
      <div class="map-title">🗺️ 暗黑地牢路线分支图 (Dungeon Map)</div>
      <div class="map-nodes-row">
        <div class="map-node node-done">🟢 节点1: 普通战</div>
        <div class="node-arrow">➔</div>
        <div class="map-node" :class="{ 'node-current': currentRoom?.type === 'event' }">🔮 节点2: 随机事件</div>
        <div class="node-arrow">➔</div>
        <div class="map-node" :class="{ 'node-current': currentRoom?.type === 'shop' }">🏪 节点3: 商店</div>
        <div class="node-arrow">➔</div>
        <div class="map-node" :class="{ 'node-current': currentRoom?.type === 'rest' }">💖 节点4: 休息点</div>
        <div class="node-arrow">➔</div>
        <div class="map-node node-boss" :class="{ 'node-current': currentRoom?.type === 'boss' }">☠️ 节点5: 终极Boss</div>
      </div>
    </div>

    <!-- 房间探索容器 -->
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
          ⚔️ 进入决斗战斗
        </button>
        
        <button 
          v-if="currentRoom.type === 'rest'"
          class="action-btn heal"
          @click="healTeam"
        >
          💖 恢复全队 HP (50%)
        </button>
        
        <button 
          v-if="currentRoom.type === 'shop'"
          class="action-btn shop"
          @click="openShop"
        >
          🏪 进入神秘商店
        </button>
        
        <button 
          v-if="currentRoom.type === 'event'"
          class="action-btn event"
          @click="triggerEvent"
        >
          🔮 触发随机事件
        </button>
      </div>
    </div>

    <div v-else class="dungeon-complete">
      <h2>🏆 恭喜通关整座暗黑地牢！</h2>
      <button class="action-btn battle" @click="returnToTown">返回主页领赏</button>
    </div>

    <!-- 商店 Modal 弹窗 -->
    <DungeonShopModal
      v-if="showShopModal"
      @close="closeShop"
    />

    <!-- 事件 Modal 弹窗 -->
    <DungeonEventModal
      v-if="showEventModal"
      @finish="closeEvent"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDungeonStore } from '@/stores/dungeonStore.js'
import { useGameStore } from '@/stores/gameStore.js'
import DungeonShopModal from '@/components/DungeonShopModal.vue'
import DungeonEventModal from '@/components/DungeonEventModal.vue'

const props = defineProps({
  chapter: {
    type: String,
    required: true
  }
})

const router = useRouter()
const dungeonStore = useDungeonStore()
const gameStore = useGameStore()

const showShopModal = ref(false)
const showEventModal = ref(false)

const currentRoom = computed(() => dungeonStore.currentRoom)

const progressPercent = computed(() => {
  return Math.floor(dungeonStore.progress * 100)
})

const roomTitle = computed(() => {
  if (!currentRoom.value) return ''
  const titles = {
    battle: '⚔️ 普通怪兽战场',
    elite: '🔥 精英关卡挑战',
    boss: '☠️ 最终暗黑 Boss 决斗',
    event: '🔮 命运随机事件',
    shop: '🏪 神秘地牢商人',
    rest: '💖 圣光休息避风港'
  }
  return titles[currentRoom.value.type] || '未知房间'
})

const roomDescription = computed(() => {
  if (!currentRoom.value) return ''
  switch (currentRoom.value.type) {
    case 'battle':
      return `遭遇 ${currentRoom.value.enemies?.length || 1} 只地牢守卫怪兽`
    case 'elite':
      return `遭遇强力精英怪兽: ${currentRoom.value.enemies[0]?.name || '黑魔导士'}`
    case 'boss':
      return `终极 Boss 决斗: ${currentRoom.value.enemies[0]?.name || '欧西里斯的天空龙'}`
    case 'event':
      return '你在神秘的地下石室中遭遇了命运抉择...'
    case 'shop':
      return '地牢商人摆好了珍稀怪兽卡牌与圣水'
    case 'rest':
      return '古圣光祭坛能够滋养并恢复全体出战怪兽的生命值'
    default:
      return ''
  }
})

onMounted(() => {
  if (!dungeonStore.isInDungeon) {
    dungeonStore.startDungeon(parseInt(props.chapter) || 1)
  }
})

function enterBattle() {
  router.push(`/battle/${currentRoom.value.id || 1}`)
}

function healTeam() {
  gameStore.team.forEach(m => {
    m.hp = Math.min(m.maxHp, Math.floor(m.hp + m.maxHp * 0.5))
  })
  alert('💖 圣光洗礼！全队怪兽成功恢复了 50% 生命值！')
  dungeonStore.completeCurrentRoom()
}

function openShop() {
  showShopModal.value = true
}

function closeShop() {
  showShopModal.value = false
  dungeonStore.completeCurrentRoom()
}

function triggerEvent() {
  showEventModal.value = true
}

function closeEvent() {
  showEventModal.value = false
  dungeonStore.completeCurrentRoom()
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
  background: radial-gradient(circle at 50% 20%, #1a1228 0%, #0a0812 100%);
  color: #fff;
  padding-bottom: 80px;
}

.dungeon-header {
  margin-bottom: 20px;
  background: rgba(18, 14, 28, 0.95);
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid var(--ygo-dark-gold);
}

.dungeon-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.dungeon-header h1 {
  font-size: 22px;
  color: var(--ygo-gold-bright);
}

.leave-dungeon-btn {
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.1);
  color: #ff4d4d;
  border: 1px solid #ff4d4d;
  border-radius: 12px;
  cursor: pointer;
  font-size: 12px;
}

.floor-info {
  font-size: 13px;
  color: #b0a8ba;
  margin-bottom: 8px;
}

.progress-bar {
  height: 8px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid rgba(243, 210, 96, 0.3);
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #f3d260, #8a6414);
  transition: width 0.3s ease;
}

.dungeon-map-section {
  background: rgba(18, 14, 28, 0.9);
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
}

.map-title {
  font-size: 13px;
  color: var(--ygo-gold);
  margin-bottom: 12px;
}

.map-nodes-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 6px;
}

.map-node {
  font-size: 11px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 15px;
  white-space: nowrap;
  color: #aaa;
}

.node-done {
  border-color: #10b981;
  color: #10b981;
}

.node-current {
  border-color: var(--ygo-gold-bright);
  color: var(--ygo-gold-bright);
  box-shadow: 0 0 10px rgba(243, 210, 96, 0.5);
  font-weight: bold;
}

.node-boss {
  border-color: #ff4d4d;
}

.node-arrow {
  color: var(--ygo-gold);
  font-size: 12px;
}

.room-container {
  background: rgba(18, 14, 28, 0.95);
  border-radius: 12px;
  padding: 24px;
  border: 1px solid var(--ygo-dark-gold);
  margin-bottom: 20px;
}

.room-info h2 {
  font-size: 20px;
  color: var(--ygo-gold-bright);
  margin-bottom: 10px;
}

.room-info p {
  font-size: 14px;
  color: #b0a8ba;
  margin-bottom: 20px;
}

.room-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.action-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 15px;
  font-weight: bold;
  color: #000;
  transition: transform 0.2s;
}

.action-btn:hover {
  transform: scale(1.05);
}

.action-btn.battle { background: linear-gradient(135deg, #ff4d4d, #990000); color: #fff; }
.action-btn.heal { background: linear-gradient(135deg, #10b981, #059669); color: #fff; }
.action-btn.shop { background: linear-gradient(135deg, #f3d260, #8a6414); color: #000; }
.action-btn.event { background: linear-gradient(135deg, #c040ff, #7e22ce); color: #fff; }

.dungeon-complete {
  text-align: center;
  padding: 40px;
  background: rgba(18, 14, 28, 0.95);
  border-radius: 12px;
  border: 1px solid var(--ygo-gold);
}

.dungeon-complete h2 {
  color: var(--ygo-gold-bright);
  margin-bottom: 20px;
}
</style>
