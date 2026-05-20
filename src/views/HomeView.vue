<template>
  <div class="home-view">
    <header class="player-status">
      <div class="player-info">
        <span class="player-name">{{ gameStore.player.name }}</span>
        <span class="player-level">Lv.{{ gameStore.player.level }}</span>
      </div>
      <div class="player-resources">
        <span class="gold">💰 {{ gameStore.player.gold }}</span>
        <span class="gems">💎 {{ gameStore.player.gems }}</span>
      </div>
    </header>

    <main class="home-main">
      <h1 class="game-title">怪兽召唤师</h1>
      <p class="game-subtitle">收集 · 养成 · 进化</p>

      <section class="team-section">
        <h2>当前队伍</h2>
        <div class="team-grid">
          <Card
            v-for="card in gameStore.team"
            :key="card.id"
            :card="card"
            @click="showCardDetail"
          />
          <div v-if="gameStore.team.length < 4" class="empty-slot">
            点击"卡牌"添加怪兽
          </div>
        </div>
        <div class="team-power">
          队伍战力: {{ gameStore.teamPower }}
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'

const gameStore = useGameStore()

onMounted(() => {
  gameStore.initializeGame()
})

function showCardDetail(card) {
  // TODO: 显示卡牌详情弹窗
  console.log('卡牌详情:', card)
}
</script>

<style scoped>
.home-view {
  padding: 20px;
}

.player-status {
  display: flex;
  justify-content: space-between;
  padding: 15px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
  margin-bottom: 20px;
}

.game-title {
  text-align: center;
  font-size: 32px;
  margin-bottom: 10px;
}

.game-subtitle {
  text-align: center;
  opacity: 0.8;
  margin-bottom: 30px;
}

.team-section {
  background: rgba(255,255,255,0.1);
  padding: 20px;
  border-radius: 8px;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-top: 15px;
}

.empty-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 150px;
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  font-size: 12px;
  opacity: 0.6;
}

.team-power {
  text-align: center;
  margin-top: 15px;
  font-size: 14px;
  color: #ffd700;
}
</style>