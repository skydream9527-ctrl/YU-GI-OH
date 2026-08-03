<template>
  <div class="battle-ui">
    <!-- 决斗竞技场 -->
    <div class="battle-header">
      <div class="turn-badge">第 {{ battleStore.turn }} 回合</div>
      <h2 class="duel-title">⚡ 天梯决斗竞技场 ⚡</h2>
      <div class="energy-badge">
        <span class="energy-icon">⚡</span>
        能量: {{ battleStore.playerEnergy }} / {{ battleStore.maxEnergy }}
      </div>
    </div>

    <div class="battle-field">
      <!-- 敌方区域 -->
      <div class="field-label enemy-label">⚔️ 敌方怪兽卡组 ⚔️</div>
      <div class="enemy-side">
        <div 
          v-for="(enemy, index) in battleStore.enemyTeam" 
          :key="enemy.id"
          class="monster-slot enemy"
          :class="{ active: index === battleStore.currentEnemyIndex, defeated: enemy.hp <= 0 }"
        >
          <div class="monster-avatar">
            <span class="avatar-icon">{{ getRaceIcon(enemy.race) }}</span>
          </div>
          <div class="monster-info">
            <div class="monster-name">{{ enemy.name }}</div>
            <div class="hp-bar">
              <div class="hp-fill" :style="{ width: Math.max(0, (enemy.hp / enemy.maxHp * 100)) + '%' }"></div>
            </div>
            <div class="hp-text">{{ Math.max(0, enemy.hp) }} / {{ enemy.maxHp }}</div>
            <div class="monster-stats">ATK {{ enemy.atk }} | DEF {{ enemy.def }}</div>
          </div>
        </div>
      </div>

      <!-- 我方区域 -->
      <div class="field-label player-label">🛡️ 我方怪兽卡组 (点击可切换上阵) 🛡️</div>
      <div class="player-side">
        <div 
          v-for="(monster, index) in battleStore.playerTeam" 
          :key="monster.id"
          class="monster-slot player"
          :class="{ active: index === battleStore.currentPlayerIndex, defeated: monster.hp <= 0 }"
          @click="switchToMonster(index)"
        >
          <div class="monster-avatar">
            <span class="avatar-icon">{{ getRaceIcon(monster.race) }}</span>
          </div>
          <div class="monster-info">
            <div class="monster-name">{{ monster.name }}</div>
            <div class="hp-bar">
              <div class="hp-fill" :style="{ width: Math.max(0, (monster.hp / monster.maxHp * 100)) + '%' }"></div>
            </div>
            <div class="hp-text">{{ Math.max(0, monster.hp) }} / {{ monster.maxHp }}</div>
            <div class="monster-stats">ATK {{ monster.atk }} | DEF {{ monster.def }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 技能操控面板 -->
    <div class="battle-controls">
      <div v-if="battleStore.isPlayerTurn && battleStore.battleStatus === 'active'" class="skill-panel">
        <h3 class="panel-subtitle">选择本回合释放的发动卡 / 秘技：</h3>
        <div class="skill-list">
          <button
            v-for="skillId in battleStore.availableSkills"
            :key="skillId"
            class="skill-btn"
            :disabled="!canUseSkill(skillId)"
            @click="useSkill(skillId)"
          >
            <span class="skill-name">{{ getSkillName(skillId) }}</span>
            <span class="skill-desc">{{ getSkillDesc(skillId) }}</span>
            <span class="skill-cost">消耗 {{ getSkillCost(skillId) }} ⚡</span>
          </button>
        </div>
      </div>
      
      <div v-else-if="battleStore.battleStatus === 'active'" class="waiting">
        <span class="waiting-pulse">⚔️ 敌方思考计算中...</span>
      </div>
    </div>

    <!-- 埃及使者 Exodia 终极胜利全屏弹窗 -->
    <div v-if="battleStore.battleStatus === 'exodia_victory'" class="battle-result-overlay exodia-theme">
      <div class="battle-result-panel exodia-panel">
        <div class="god-rays"></div>
        <h2 class="exodia-gold-title">🔥 黑暗游戏 · 终极秒杀胜利！ 🔥</h2>
        <div class="exodia-five-parts">
          <div class="part-badge">集齐 5 张封印部件</div>
          <div class="parts-row">
            <span>🖐️ 封印左手</span>
            <span>🦶 封印左脚</span>
            <span>👑 埃及使者</span>
            <span>🦶 封印右脚</span>
            <span>🖐️ 封印右手</span>
          </div>
        </div>
        <p class="exodia-desc">【被封印的埃及使者】神威显现！直接获得判定胜利！</p>
        <div v-if="battleStore.rewards" class="rewards">
          <p>🎖️ 埃及使者超越经验: +{{ battleStore.rewards.exp }}</p>
          <p>💰 终极决斗金币: +{{ battleStore.rewards.gold }}</p>
        </div>
        <button class="action-btn exodia-btn" @click="finishBattle">
          收下终极战果并返回
        </button>
      </div>
    </div>

    <!-- 常规 胜利/失败 结算弹窗 -->
    <div v-else-if="battleStore.battleStatus !== 'active' && battleStore.battleStatus !== 'idle'" class="battle-result-overlay">
      <div class="battle-result-panel" :class="battleStore.battleStatus">
        <h2>{{ battleStore.battleStatus === 'victory' ? '🏆 决斗胜利 VICTORY!' : '☠️ 决斗失败 DEFEAT...' }}</h2>
        <div v-if="battleStore.rewards" class="rewards">
          <p>🎖️ 决斗经验: +{{ battleStore.rewards.exp }}</p>
          <p>💰 获得金币: +{{ battleStore.rewards.gold }}</p>
        </div>
        <button class="action-btn" @click="finishBattle">
          {{ battleStore.battleStatus === 'victory' ? '领取奖励并返回' : '重新整备' }}
        </button>
      </div>
    </div>

    <!-- 决斗战报日志 -->
    <div class="battle-log">
      <div class="log-title">📜 实时决斗战报 (Battle Log)</div>
      <div v-for="(log, index) in battleStore.battleLog.slice(-5)" :key="index" class="log-entry">
        <span class="log-turn">[T{{ log.turn }}]</span>
        <span class="log-actor">{{ log.actor }}</span>
        <span class="log-skill">发动《{{ log.skill }}》</span>
        <span v-if="log.result?.damage" class="log-damage">-[{{ log.result.damage }}] 伤害</span>
        <span v-if="log.result?.healAmount" class="log-heal">+[{{ log.result.healAmount }}] 回复</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useBattleStore } from '@/stores/battleStore.js'

const battleStore = useBattleStore()
const emit = defineEmits(['finish'])

const RACE_ICONS = {
  dragon: '🐉',
  spellcaster: '🧙‍♂️',
  fiend: '😈',
  'divine-beast': '👁️',
  elf: '🌿',
  spirit: '👻',
  bird: '⚡',
  demon: '🔥'
}

function getRaceIcon(race) {
  return RACE_ICONS[race] || '🐉'
}

function canUseSkill(skillId) {
  const skillData = battleStore.getSkillData(skillId)
  if (!skillData) return false
  return battleStore.playerEnergy >= (skillData.energyCost || 0)
}

function getSkillName(skillId) {
  const skillData = battleStore.getSkillData(skillId)
  return skillData?.name || skillId
}

function getSkillDesc(skillId) {
  const skillData = battleStore.getSkillData(skillId)
  return skillData?.description || ''
}

function getSkillCost(skillId) {
  const skillData = battleStore.getSkillData(skillId)
  return skillData?.energyCost || 0
}

function useSkill(skillId) {
  battleStore.executePlayerSkill(skillId)
}

function switchToMonster(index) {
  battleStore.switchMonster(index)
}

function finishBattle() {
  if (battleStore.battleStatus === 'victory' || battleStore.battleStatus === 'exodia_victory') {
    battleStore.collectRewards()
  }
  emit('finish')
}
</script>

<style scoped>
.battle-ui {
  padding: 20px;
  min-height: 100vh;
  background: radial-gradient(circle at 50% 20%, #1c142c 0%, #0a0812 100%);
  color: #f3d260;
  padding-bottom: 80px;
}

.battle-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: rgba(18, 14, 28, 0.9);
  padding: 12px 20px;
  border-radius: 12px;
  border: 1px solid var(--ygo-dark-gold);
  box-shadow: 0 0 15px rgba(243, 210, 96, 0.2);
}

.duel-title {
  font-size: 20px;
  color: var(--ygo-gold-bright);
  text-shadow: 0 0 10px rgba(243, 210, 96, 0.6);
}

.turn-badge, .energy-badge {
  font-family: 'Orbitron', monospace;
  font-size: 14px;
  font-weight: 700;
  background: rgba(0, 0, 0, 0.6);
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid var(--ygo-gold);
}

.battle-field {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 25px;
}

.field-label {
  font-size: 12px;
  text-align: center;
  letter-spacing: 2px;
  color: #b0a8ba;
}

.enemy-side, .player-side {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.monster-slot {
  position: relative;
  padding: 12px;
  background: linear-gradient(135deg, rgba(28, 24, 36, 0.9), rgba(12, 10, 18, 0.9));
  border-radius: 10px;
  min-width: 140px;
  cursor: pointer;
  border: 2px solid #5a4614;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.monster-slot.active {
  border-color: var(--ygo-gold-bright);
  box-shadow: 0 0 20px rgba(243, 210, 96, 0.6);
  transform: scale(1.05);
}

.monster-slot.defeated {
  opacity: 0.35;
  filter: grayscale(100%);
  cursor: not-allowed;
}

.monster-slot.enemy { border-color: #ff4d4d; }
.monster-slot.player { border-color: #00f0ff; }

.avatar-icon { font-size: 36px; }

.monster-name {
  font-weight: bold;
  font-size: 13px;
  color: var(--ygo-gold-bright);
  margin: 4px 0;
}

.hp-bar {
  width: 100%;
  height: 8px;
  background: rgba(0, 0, 0, 0.8);
  border-radius: 4px;
  overflow: hidden;
  margin: 4px 0;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.hp-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #34d399);
  transition: width 0.4s ease;
}

.enemy .hp-fill {
  background: linear-gradient(90deg, #ef4444, #f87171);
}

.hp-text {
  font-size: 11px;
  font-family: 'Orbitron', monospace;
  color: #fff;
}

.monster-stats {
  font-size: 10px;
  color: var(--ygo-gold);
  font-weight: bold;
  margin-top: 2px;
}

.battle-controls {
  background: rgba(18, 14, 28, 0.95);
  border-radius: 12px;
  padding: 16px;
  border: 1px solid var(--ygo-dark-gold);
  margin-bottom: 20px;
}

.panel-subtitle {
  font-size: 13px;
  color: var(--ygo-gold);
  margin-bottom: 12px;
}

.skill-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

.skill-btn {
  display: flex;
  flex-direction: column;
  padding: 12px;
  background: linear-gradient(135deg, #2b2040, #171124);
  color: var(--ygo-gold-bright);
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.skill-btn:hover:not(:disabled) {
  border-color: var(--ygo-gold);
  background: linear-gradient(135deg, #3d2d5c, #231936);
  box-shadow: 0 0 12px rgba(243, 210, 96, 0.3);
}

.skill-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.skill-name {
  font-weight: bold;
  font-size: 14px;
}

.skill-desc {
  font-size: 11px;
  color: #b0a8ba;
  margin: 4px 0;
}

.skill-cost {
  font-size: 11px;
  color: #00f0ff;
  font-weight: bold;
}

.waiting {
  text-align: center;
  padding: 20px;
  font-size: 16px;
  color: #c040ff;
}

.battle-result-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.battle-result-panel {
  background: linear-gradient(135deg, #1c142c, #0a0812);
  border: 2px solid var(--ygo-gold);
  padding: 30px 40px;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 0 40px rgba(243, 210, 96, 0.5);
}

.exodia-panel {
  border: 3px solid #ffd700;
  box-shadow: 0 0 60px rgba(255, 215, 0, 0.8);
}

.exodia-gold-title {
  font-size: 24px;
  color: #fff2a1;
  text-shadow: 0 0 20px #ffd700;
}

.exodia-five-parts {
  margin: 15px 0;
  padding: 12px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 10px;
  border: 1px dashed #ffd700;
}

.part-badge {
  font-size: 12px;
  color: #ffd700;
  margin-bottom: 8px;
}

.parts-row {
  display: flex;
  gap: 10px;
  justify-content: center;
  font-size: 12px;
  color: #fff;
}

.exodia-desc {
  font-size: 13px;
  color: #00f0ff;
  margin-bottom: 15px;
}

.action-btn {
  margin-top: 20px;
  padding: 12px 30px;
  background: linear-gradient(135deg, #f3d260, #8a6414);
  color: #000;
  font-weight: 900;
  font-size: 15px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
}

.exodia-btn {
  background: linear-gradient(135deg, #ffd700, #ff8800);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.6);
}

.battle-log {
  background: rgba(10, 8, 16, 0.9);
  border-radius: 8px;
  padding: 12px;
  border: 1px solid rgba(243, 210, 96, 0.3);
}

.log-title {
  font-size: 12px;
  color: var(--ygo-gold);
  margin-bottom: 8px;
}

.log-entry {
  font-size: 12px;
  padding: 4px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.log-turn { color: #888; margin-right: 6px; }
.log-actor { color: var(--ygo-gold-bright); font-weight: bold; margin-right: 6px; }
.log-skill { color: #00f0ff; }
.log-damage { color: #ff4d4d; font-weight: bold; margin-left: 6px; }
.log-heal { color: #10b981; font-weight: bold; margin-left: 6px; }
</style>
