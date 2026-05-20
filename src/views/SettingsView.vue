<template>
  <div class="settings-view">
    <h1>设置</h1>

    <section class="settings-section">
      <h2>音量设置</h2>
      <div class="setting-item">
        <label>音乐音量</label>
        <input
          type="range"
          v-model="volume"
          min="0"
          max="100"
        />
        <span>{{ volume }}%</span>
      </div>
    </section>

    <section class="settings-section">
      <h2>存档管理</h2>
      <button class="save-btn" @click="exportSave">导出存档</button>
      <input
        type="file"
        accept=".json"
        @change="importSave"
        ref="fileInput"
        style="display: none"
      />
      <button class="load-btn" @click="triggerImport">导入存档</button>
      <button class="clear-btn" @click="clearSave">清除存档</button>
    </section>

    <section class="settings-section">
      <h2>游戏信息</h2>
      <div class="info-item">
        <span>版本</span>
        <span>1.0.0</span>
      </div>
      <div class="info-item">
        <span>收藏数</span>
        <span>{{ gameStore.cards.length }}</span>
      </div>
      <div class="info-item">
        <span>通关关卡</span>
        <span>{{ gameStore.progress.completedLevels.length }}</span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import { exportGame, importGame, clearGame } from '@/utils/storage.js'

const gameStore = useGameStore()
const volume = ref(80)
const fileInput = ref(null)

function exportSave() {
  const data = {
    player: gameStore.player,
    cards: gameStore.cards,
    team: gameStore.team,
    materials: gameStore.materials,
    magicCards: gameStore.magicCards,
    progress: gameStore.progress
  }
  exportGame(data)
}

function triggerImport() {
  fileInput.value.click()
}

async function importSave(event) {
  const file = event.target.files[0]
  if (file) {
    try {
      const data = await importGame(file)
      gameStore.player = data.player
      gameStore.cards = data.cards
      gameStore.team = data.team
      gameStore.materials = data.materials
      gameStore.magicCards = data.magicCards
      gameStore.progress = data.progress
      gameStore.saveGameData()
      alert('存档导入成功！')
    } catch (err) {
      alert('存档导入失败：' + err.message)
    }
  }
}

function clearSave() {
  if (confirm('确定要清除所有存档吗？此操作不可恢复！')) {
    clearGame()
    gameStore.player = { name: '龙之使者', level: 1, gold: 1000, gems: 10 }
    gameStore.cards = []
    gameStore.team = []
    gameStore.materials = {}
    gameStore.magicCards = []
    gameStore.progress = { currentChapter: 1, completedLevels: [], achievements: [] }
    alert('存档已清除')
  }
}

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.settings-view {
  padding: 20px;
}

.settings-section {
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(255,255,255,0.1);
  border-radius: 8px;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.save-btn, .load-btn {
  background: #3498db;
  margin-right: 10px;
}

.clear-btn {
  background: #e74c3c;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
}
</style>