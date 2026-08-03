<template>
  <div class="home-view">
    <!-- 玩家状态顶栏 -->
    <header class="player-status">
      <div class="player-info">
        <span class="player-badge">决斗者</span>
        <span class="player-name">{{ gameStore.player.name }}</span>
        <span class="player-level">Lv.{{ gameStore.player.level }}</span>
      </div>
      <div class="header-right-actions">
        <button class="ach-shortcut-btn" @click="showAchievements = true">🏆 决斗成就</button>
        <div class="player-resources">
          <span class="res-item gold">💰 {{ gameStore.player.gold.toLocaleString() }}</span>
          <span class="res-item gems">💎 {{ gameStore.player.gems.toLocaleString() }}</span>
        </div>
      </div>
    </header>

    <main class="home-main">
      <!-- 游戏核心标题 -->
      <div class="title-banner">
        <h1 class="game-title">👑 天穹决斗者 · YU-GI-OH 👑</h1>
        <p class="game-subtitle">神圣怪兽召唤 · 融合降临 · 连锁博弈 · 天梯塔试炼</p>
      </div>

      <!-- 当前出战卡组 -->
      <section class="team-section">
        <div class="section-header">
          <h2 class="section-title">⚔️ 当前首发出战卡组 ⚔️</h2>
          <div class="team-power">
            总决斗战力: <span>{{ gameStore.teamPower.toLocaleString() }}</span>
          </div>
        </div>
        <div class="team-grid">
          <Card
            v-for="card in gameStore.team"
            :key="card.id"
            :card="card"
          />
          <div v-if="gameStore.team.length < 4" class="empty-slot">
            <span class="plus-icon">+</span>
            <span>前往“卡牌”添加出战怪兽</span>
          </div>
        </div>
      </section>

      <!-- 快速游戏入口 -->
      <section class="quick-nav-section">
        <h2 class="section-title">🎮 决斗模式选择 🎮</h2>
        <div class="nav-grid">
          <router-link to="/adventure" class="nav-card adventure">
            <div class="nav-card-icon">⚔️</div>
            <div class="nav-card-title">主线剧情关卡</div>
            <div class="nav-card-desc">挑战暗黑关卡，获取稀有卡牌与金币</div>
          </router-link>

          <router-link to="/spire" class="nav-card spire-nav">
            <div class="nav-card-icon">🗼</div>
            <div class="nav-card-title">无尽决斗天梯塔 (Spire)</div>
            <div class="nav-card-desc">100层强者试炼，挑战海马濑人与暗游戏宿敌</div>
          </router-link>

          <router-link to="/summon" class="nav-card summon">
            <div class="nav-card-icon">🔮</div>
            <div class="nav-card-title">神能卡包召唤 (10x)</div>
            <div class="nav-card-desc">十连抽爆出 青眼白龙、黑魔导士 与 幻神卡</div>
          </router-link>

          <router-link to="/cards" class="nav-card cards">
            <div class="nav-card-icon">🎴</div>
            <div class="nav-card-title">怪兽图鉴 · 进化 & 融合</div>
            <div class="nav-card-desc">融合神能降临，生成卡组分享码</div>
          </router-link>

          <router-link to="/dungeon/1" class="nav-card dungeon-nav">
            <div class="nav-card-icon">🏰</div>
            <div class="nav-card-title">暗黑地牢探索 (Roguelike)</div>
            <div class="nav-card-desc">商店购物、随机事件、休息恢复与 Boss 试炼</div>
          </router-link>
        </div>
      </section>
    </main>

    <!-- 成就 Modal -->
    <AchievementsModal
      v-if="showAchievements"
      @close="showAchievements = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'
import AchievementsModal from '@/components/AchievementsModal.vue'

const gameStore = useGameStore()
const showAchievements = ref(false)

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.home-view {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
  padding-bottom: 80px;
}

.player-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background: rgba(18, 14, 28, 0.95);
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 12px;
  box-shadow: 0 0 15px rgba(243, 210, 96, 0.2);
  margin-bottom: 25px;
}

.header-right-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.ach-shortcut-btn {
  padding: 6px 14px;
  background: rgba(243, 210, 96, 0.15);
  color: var(--ygo-gold-bright);
  border: 1px solid var(--ygo-gold);
  border-radius: 15px;
  cursor: pointer;
  font-size: 12px;
  font-weight: bold;
}

.player-badge {
  background: linear-gradient(135deg, #f3d260, #8a6414);
  color: #000;
  font-weight: 900;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  margin-right: 8px;
}

.player-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--ygo-gold-bright);
  margin-right: 8px;
}

.player-level {
  font-family: 'Orbitron', monospace;
  font-size: 13px;
  color: #00f0ff;
}

.player-resources {
  display: flex;
  gap: 12px;
}

.res-item {
  font-family: 'Orbitron', monospace;
  font-size: 13px;
  font-weight: 700;
  background: rgba(0, 0, 0, 0.6);
  padding: 4px 10px;
  border-radius: 15px;
  border: 1px solid rgba(243, 210, 96, 0.3);
}

.gold { color: var(--ygo-gold-bright); }
.gems { color: #c040ff; }

.title-banner {
  text-align: center;
  margin-bottom: 30px;
}

.game-title {
  font-size: 28px;
  font-weight: 900;
  color: var(--ygo-gold-bright);
  text-shadow: 0 0 15px rgba(243, 210, 96, 0.7);
  letter-spacing: 2px;
}

.game-subtitle {
  font-size: 13px;
  color: #b0a8ba;
  margin-top: 6px;
}

.team-section {
  background: rgba(18, 14, 28, 0.9);
  padding: 20px;
  border-radius: 12px;
  border: 1px solid var(--ygo-dark-gold);
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  color: var(--ygo-gold-bright);
}

.team-power {
  font-size: 14px;
  color: #b0a8ba;
}

.team-power span {
  font-family: 'Orbitron', monospace;
  font-weight: 900;
  font-size: 16px;
  color: var(--ygo-gold-bright);
  text-shadow: 0 0 8px var(--ygo-gold);
}

.team-grid {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.empty-slot {
  width: 145px;
  height: 215px;
  border: 2px dashed rgba(243, 210, 96, 0.4);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: rgba(243, 210, 96, 0.6);
  font-size: 12px;
  text-align: center;
  padding: 10px;
}

.plus-icon {
  font-size: 32px;
  margin-bottom: 6px;
}

.quick-nav-section {
  background: rgba(18, 14, 28, 0.9);
  padding: 20px;
  border-radius: 12px;
  border: 1px solid var(--ygo-dark-gold);
}

.nav-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.nav-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, rgba(35, 26, 54, 0.9), rgba(16, 12, 24, 0.9));
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 10px;
  text-decoration: none;
  color: #fff;
  transition: all 0.3s ease;
  text-align: center;
}

.nav-card:hover {
  transform: translateY(-4px);
  border-color: var(--ygo-gold-bright);
  box-shadow: 0 5px 20px rgba(243, 210, 96, 0.4);
}

.spire-nav { border-color: #00f0ff; }

.nav-card-icon {
  font-size: 36px;
  margin-bottom: 8px;
}

.nav-card-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--ygo-gold-bright);
  margin-bottom: 4px;
}

.nav-card-desc {
  font-size: 11px;
  color: #b0a8ba;
}
</style>