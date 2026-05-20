<template>
  <div class="battle-ui">
    <div class="battle-field">
      <div class="enemy-side">
        <div 
          v-for="(enemy, index) in battleStore.enemyTeam" 
          :key="enemy.id"
          class="monster-slot enemy"
          :class="{ active: index === battleStore.currentEnemyIndex, defeated: enemy.hp <= 0 }"
        >
          <div class="monster-info">
            <div class="monster-name">{{ enemy.name }}</div>
            <div class="hp-bar">
              <div class="hp-fill" :style="{ width: (enemy.hp / enemy.maxHp * 100) + '%' }"></div>
            </div>
            <div class="hp-text">{{ enemy.hp }}/{{ enemy.maxHp }}</div>
          </div>
        </div>
      </div>

      <div class="player-side">
        <div 
          v-for="(monster, index) in battleStore.playerTeam" 
          :key="monster.id"
          class="monster-slot player"
          :class="{ active: index === battleStore.currentPlayerIndex, defeated: monster.hp <= 0 }"
          @click="switchToMonster(index)"
        >
          <div class="monster-info">
            <div class="monster-name">{{ monster.name }}</div>
            <div class="hp-bar">
              <div class="hp-fill" :style="{ width: (monster.hp / monster.maxHp * 100) + '%' }"></div>
            </div>
            <div class="hp-text">{{ monster.hp }}/{{ monster.maxHp }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="battle-controls">
      <div class="energy-display">
        能量: {{ battleStore.playerEnergy }}/{{ battleStore.maxEnergy }}
      </div>
      <div class="turn-display">
        回合: {{ battleStore.turn }}
      </div>
      
      <div v-if="battleStore.isPlayerTurn && battleStore.battleStatus === 'active'" class="skill-panel">
        <button
          v-for="skillId in battleStore.availableSkills"
          :key="skillId"
          class="skill-btn"
          :disabled="!canUseSkill(skillId)"
          @click="useSkill(skillId)"
        >
          {{ getSkillName(skillId) }}
          <span class="skill-cost">{{ getSkillCost(skillId) }}能量</span>
        </button>
      </div>
      
      <div v-else-if="battleStore.battleStatus === 'active'" class="waiting">
        敌方回合...
      </div>
    </div>

    <div v-if="battleStore.battleStatus !== 'active' && battleStore.battleStatus !== 'idle'" class="battle-result">
      <h2>{{ battleStore.battleStatus === 'victory' ? '胜利!' : '失败...' }}</h2>
      <div v-if="battleStore.rewards" class="rewards">
        <p>经验: +{{ battleStore.rewards.exp }}</p>
        <p>金币: +{{ battleStore.rewards.gold }}</p>
      </div>
      <button class="action-btn" @click="finishBattle">
        {{ battleStore.battleStatus === 'victory' ? '领取奖励' : '返回' }}
      </button>
    </div>

    <div class="battle-log">
      <div v-for="(log, index) in battleStore.battleLog.slice(-5)" :key="index" class="log-entry">
        <span class="log-actor">{{ log.actor }}</span>
        <span class="log-skill">{{ log.skill }}</span>
        <span v-if="log.result?.damage" class="log-damage">-{{ log.result.damage }}</span>
        <span v-if="log.result?.healAmount" class="log-heal">+{{ log.result.healAmount }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useBattleStore } from '@/stores/battleStore.js'

const battleStore = useBattleStore()

const emit = defineEmits(['finish'])

function canUseSkill(skillId) {
  const skillData = battleStore.getSkillData(skillId)
  if (!skillData) return false
  return battleStore.playerEnergy >= (skillData.energyCost || 0)
}

function getSkillName(skillId) {
  const skillData = battleStore.getSkillData(skillId)
  return skillData?.name || skillId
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
  if (battleStore.battleStatus === 'victory') {
    battleStore.collectRewards()
  }
  emit('finish')
}
</script>

<style scoped>
.battle-ui {
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.battle-field {
  display: flex;
  flex-direction: column;
  gap: 40px;
  margin-bottom: 30px;
}

.enemy-side, .player-side {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.monster-slot {
  padding: 15px;
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  min-width: 120px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.monster-slot.active {
  box-shadow: 0 0 15px rgba(52, 152, 219, 0.5);
  transform: scale(1.05);
}

.monster-slot.defeated {
  opacity: 0.5;
  cursor: not-allowed;
}

.monster-slot.enemy {
  border: 2px solid #e74c3c;
}

.monster-slot.player {
  border: 2px solid #3498db;
}

.monster-info {
  text-align: center;
}

.monster-name {
  font-weight: bold;
  margin-bottom: 10px;
}

.hp-bar {
  height: 8px;
  background: rgba(255,255,255,0.2);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 5px;
}

.hp-fill {
  height: 100%;
  background: #2ecc71;
  transition: width 0.3s ease;
}

.hp-text {
  font-size: 12px;
  opacity: 0.8;
}

.battle-controls {
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 20px;
}

.energy-display, .turn-display {
  margin-bottom: 15px;
  font-size: 18px;
}

.skill-panel {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.skill-btn {
  padding: 12px 20px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.skill-btn:hover:not(:disabled) {
  background: #2980b9;
}

.skill-btn:disabled {
  background: #7f8c8d;
  cursor: not-allowed;
}

.skill-cost {
  display: block;
  font-size: 12px;
  opacity: 0.8;
}

.waiting {
  text-align: center;
  font-size: 18px;
  opacity: 0.8;
}

.battle-result {
  text-align: center;
  padding: 30px;
  background: rgba(0,0,0,0.5);
  border-radius: 12px;
  margin-top: 20px;
}

.battle-result h2 {
  color: #ffd700;
  margin-bottom: 20px;
}

.rewards {
  margin-bottom: 20px;
}

.action-btn {
  padding: 15px 30px;
  background: #2ecc71;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
}

.battle-log {
  margin-top: 20px;
  padding: 15px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
}

.log-entry {
  padding: 5px 0;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.log-actor {
  font-weight: bold;
  margin-right: 10px;
}

.log-damage {
  color: #e74c3c;
  margin-left: 10px;
}

.log-heal {
  color: #2ecc71;
  margin-left: 10px;
}
</style>
