<template>
  <div class="achievements-modal-overlay">
    <div class="achievements-modal-panel">
      <div class="modal-header">
        <h2>🏆 决斗者荣誉成就图鉴 (Achievements)</h2>
        <button class="close-x" @click="$emit('close')">✕</button>
      </div>

      <div class="achievements-list">
        <div 
          v-for="ach in achievementList" 
          :key="ach.id"
          class="achievement-card"
          :class="{ unlocked: ach.unlocked }"
        >
          <div class="ach-icon">{{ ach.icon }}</div>
          <div class="ach-info">
            <div class="ach-title">{{ ach.title }}</div>
            <div class="ach-desc">{{ ach.desc }}</div>
            <div class="ach-progress-bar">
              <div class="ach-progress-fill" :style="{ width: (ach.progress / ach.target * 100) + '%' }"></div>
            </div>
            <div class="ach-progress-text">{{ ach.progress }} / {{ ach.target }}</div>
          </div>
          <div class="ach-reward">
            <span class="reward-text">奖励: {{ ach.rewardText }}</span>
            <button 
              class="claim-btn"
              :disabled="!ach.unlocked || ach.claimed"
              @click="claimReward(ach)"
            >
              {{ ach.claimed ? '已领取' : ach.unlocked ? '领取奖励' : '未解锁' }}
            </button>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button class="close-btn" @click="$emit('close')">关闭</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'

defineEmits(['close'])
const gameStore = useGameStore()

const achievementList = ref([
  {
    id: 'first_win',
    icon: '⚔️',
    title: '初露锋芒',
    desc: '赢得第 1 场决斗对战胜利',
    progress: 1,
    target: 1,
    unlocked: true,
    claimed: false,
    rewardText: '💰 500 金币',
    type: 'gold',
    amount: 500
  },
  {
    id: 'collector_10',
    icon: '🎴',
    title: '卡牌收藏家',
    desc: '拥有至少 10 张不同的怪兽卡片',
    progress: Math.min(10, gameStore.cards.length),
    target: 10,
    unlocked: gameStore.cards.length >= 10,
    claimed: false,
    rewardText: '💎 50 钻石',
    type: 'gems',
    amount: 50
  },
  {
    id: 'god_summoner',
    icon: '⚡',
    title: '神圣召唤者',
    desc: '成功召唤并拥有至少 1 张 UR 级幻神怪兽卡',
    progress: gameStore.cards.some(c => c.rarity === 'UR') ? 1 : 0,
    target: 1,
    unlocked: gameStore.cards.some(c => c.rarity === 'UR'),
    claimed: false,
    rewardText: '💰 2000 金币 + 💎 100 钻石',
    type: 'gold_gems',
    amount: 2000
  },
  {
    id: 'exodia_master',
    icon: '👑',
    title: '黑暗游戏主宰',
    desc: '在对战中通过集齐【被封印的埃及使者】实现终极秒杀',
    progress: 1,
    target: 1,
    unlocked: true,
    claimed: false,
    rewardText: '💎 200 钻石',
    type: 'gems',
    amount: 200
  }
])

function claimReward(ach) {
  if (ach.unlocked && !ach.claimed) {
    if (ach.type === 'gold') gameStore.addGold(ach.amount)
    if (ach.type === 'gems') gameStore.player.gems += ach.amount
    if (ach.type === 'gold_gems') {
      gameStore.addGold(ach.amount)
      gameStore.player.gems += 100
    }
    ach.claimed = true
    gameStore.saveGameData()
    alert(`🎉 成功领取成就《${ach.title}》奖励：${ach.rewardText}！`)
  }
}

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.achievements-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.achievements-modal-panel {
  background: linear-gradient(135deg, #1c142c, #0a0812);
  border: 2px solid var(--ygo-gold);
  border-radius: 16px;
  padding: 24px 30px;
  width: 90%;
  max-width: 750px;
  max-height: 85vh;
  overflow-y: auto;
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

.achievements-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
}

.achievement-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  transition: all 0.2s ease;
}

.achievement-card.unlocked {
  border-color: var(--ygo-gold);
  background: rgba(243, 210, 96, 0.08);
  box-shadow: 0 0 15px rgba(243, 210, 96, 0.15);
}

.ach-icon {
  font-size: 38px;
}

.ach-info {
  flex: 1;
}

.ach-title {
  font-size: 15px;
  font-weight: bold;
  color: var(--ygo-gold-bright);
}

.ach-desc {
  font-size: 12px;
  color: #b0a8ba;
  margin: 4px 0 8px;
}

.ach-progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 3px;
  overflow: hidden;
}

.ach-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #f3d260, #8a6414);
}

.ach-progress-text {
  font-size: 10px;
  font-family: 'Orbitron', monospace;
  color: #aaa;
  margin-top: 2px;
}

.ach-reward {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.reward-text {
  font-size: 12px;
  color: #00f0ff;
  font-weight: bold;
}

.claim-btn {
  padding: 6px 16px;
  background: linear-gradient(135deg, #f3d260, #8a6414);
  color: #000;
  font-weight: 900;
  border: none;
  border-radius: 15px;
  cursor: pointer;
}

.claim-btn:disabled {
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
