<template>
  <div class="settings-view">
    <h1 class="page-title">⚙️ 设置与测试大厅</h1>

    <!-- 开发者 / 测试模式工具箱 -->
    <section class="settings-section test-section">
      <h2 class="section-title">⚡ 一键无限金币 & 解锁全 100 种卡牌 (God Test Mode)</h2>
      <p class="section-desc">测试专用：瞬间获得 999,999,999 无限金币、999,999 钻石，并一键解锁全 100 种怪兽卡牌！</p>
      <button class="unlock-btn" @click="unlockAllTest">
        🚀 一键获得无限金币/钻石 & 解锁全 100 种怪兽卡片
      </button>
    </section>

    <!-- 存档管理 -->
    <section class="settings-section">
      <h2 class="section-title">💾 存档管理</h2>
      <div class="btn-group">
        <button class="save-btn" @click="exportSave">导出本地存档</button>
        <input
          type="file"
          accept=".json"
          @change="importSave"
          ref="fileInput"
          style="display: none"
        />
        <button class="load-btn" @click="triggerImport">导入 JSON 存档</button>
        <button class="clear-btn" @click="clearSave">重置所有数据</button>
      </div>
    </section>

    <!-- 游戏信息 -->
    <section class="settings-section">
      <h2 class="section-title">📊 决斗者统计</h2>
      <div class="info-item">
        <span>当前版本</span>
        <span class="info-val">v2.0.0 (全 100 种怪兽测试版)</span>
      </div>
      <div class="info-item">
        <span>怪兽收藏数</span>
        <span class="info-val">{{ gameStore.cards.length }} 张</span>
      </div>
      <div class="info-item">
        <span>当前金币</span>
        <span class="info-val">💰 {{ gameStore.player.gold.toLocaleString() }}</span>
      </div>
      <div class="info-item">
        <span>当前钻石</span>
        <span class="info-val">💎 {{ gameStore.player.gems.toLocaleString() }}</span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import { exportGame, importGame, clearGame } from '@/utils/storage.js'

const gameStore = useGameStore()
const fileInput = ref(null)

function unlockAllTest() {
  gameStore.unlockAllCardsAndInfiniteResources()
  alert('🎉 已成功为您注入 999,999,999 无限金币、999,999 钻石，并解锁全 100 种怪兽卡牌！')
}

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
  max-width: 800px;
  margin: 0 auto;
  padding-bottom: 80px;
}

.page-title {
  font-size: 24px;
  color: var(--ygo-gold-bright);
  text-align: center;
  margin-bottom: 25px;
}

.settings-section {
  background: rgba(18, 14, 28, 0.95);
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 25px;
}

.test-section {
  border-color: #00f0ff;
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.3);
}

.section-title {
  font-size: 16px;
  color: var(--ygo-gold-bright);
  margin-bottom: 8px;
}

.section-desc {
  font-size: 12px;
  color: #b0a8ba;
  margin-bottom: 15px;
}

.unlock-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #00f0ff, #0077ff);
  color: #000;
  font-weight: 900;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.5);
  width: 100%;
}

.btn-group {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.save-btn, .load-btn, .clear-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  color: #fff;
}

.save-btn { background: #3498db; }
.load-btn { background: #9b59b6; }
.clear-btn { background: #e74c3c; }

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 14px;
}

.info-val {
  color: var(--ygo-gold);
  font-family: 'Orbitron', monospace;
}
</style>