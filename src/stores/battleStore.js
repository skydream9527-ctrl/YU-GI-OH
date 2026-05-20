import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  applySkill, 
  recoverEnergy, 
  checkBattleEnd, 
  selectEnemyAction,
  calculateExperience 
} from '@/utils/battle.js'
import { useGameStore } from './gameStore.js'

export const useBattleStore = defineStore('battle', () => {
  const playerTeam = ref([])
  const enemyTeam = ref([])
  const currentPlayerIndex = ref(0)
  const currentEnemyIndex = ref(0)
  const playerEnergy = ref(5)
  const maxEnergy = ref(5)
  const turn = ref(1)
  const isPlayerTurn = ref(true)
  const battleLog = ref([])
  const battleStatus = ref('idle')
  const rewards = ref(null)

  const currentPlayer = computed(() => playerTeam.value[currentPlayerIndex.value])
  const currentEnemy = computed(() => enemyTeam.value[currentEnemyIndex.value])

  const availableSkills = computed(() => {
    if (!currentPlayer.value) return []
    return currentPlayer.value.skills || []
  })

  function initializeBattle(playerMonsters, enemyMonsters) {
    playerTeam.value = playerMonsters.map(m => ({ ...m }))
    enemyTeam.value = enemyMonsters.map(m => ({ ...m }))
    currentPlayerIndex.value = 0
    currentEnemyIndex.value = 0
    playerEnergy.value = 5
    maxEnergy.value = 5
    turn.value = 1
    isPlayerTurn.value = true
    battleLog.value = []
    battleStatus.value = 'active'
    rewards.value = null
  }

  function executePlayerSkill(skillId, targetIndex) {
    if (!isPlayerTurn.value || battleStatus.value !== 'active') return false

    const player = currentPlayer.value
    if (!player || player.hp <= 0) return false

    const skill = player.skills.find(s => s === skillId)
    if (!skill) return false

    const skillData = getSkillData(skillId)
    if (!skillData) return false

    if (playerEnergy.value < (skillData.energyCost || 0)) return false

    const target = targetIndex !== undefined ? enemyTeam.value[targetIndex] : currentEnemy.value
    
    const result = applySkill(player, target, skillData)
    
    if (result) {
      playerEnergy.value -= skillData.energyCost || 0
      
      if (result.target) {
        const targetIdx = enemyTeam.value.findIndex(e => e.id === result.target.id)
        if (targetIdx !== -1) {
          enemyTeam.value[targetIdx] = result.target
        }
      }
      
      if (result.actor) {
        const playerIdx = playerTeam.value.findIndex(p => p.id === result.actor.id)
        if (playerIdx !== -1) {
          playerTeam.value[playerIdx] = result.actor
        }
      }

      addBattleLog('player', player.name, skillData.name, result)
      
      const battleEnd = checkBattleEnd({ playerTeam: playerTeam.value, enemyTeam: enemyTeam.value })
      if (battleEnd) {
        endBattle(battleEnd)
        return true
      }

      isPlayerTurn.value = false
      setTimeout(() => executeEnemyTurn(), 1000)
    }

    return true
  }

  function executeEnemyTurn() {
    if (battleStatus.value !== 'active') return

    const enemy = currentEnemy.value
    if (!enemy || enemy.hp <= 0) {
      nextTurn()
      return
    }

    const action = selectEnemyAction(enemy, playerTeam.value)
    const result = applySkill(enemy, action.target, action.skill)
    
    if (result) {
      if (result.target) {
        const targetIdx = playerTeam.value.findIndex(p => p.id === result.target.id)
        if (targetIdx !== -1) {
          playerTeam.value[targetIdx] = result.target
        }
      }

      addBattleLog('enemy', enemy.name, action.skill.name, result)
      
      const battleEnd = checkBattleEnd({ playerTeam: playerTeam.value, enemyTeam: enemyTeam.value })
      if (battleEnd) {
        endBattle(battleEnd)
        return
      }
    }

    nextTurn()
  }

  function nextTurn() {
    turn.value++
    playerEnergy.value = recoverEnergy(playerEnergy.value)
    isPlayerTurn.value = true
  }

  function switchMonster(index) {
    if (!isPlayerTurn.value || battleStatus.value !== 'active') return false
    
    const monster = playerTeam.value[index]
    if (!monster || monster.hp <= 0 || index === currentPlayerIndex.value) return false

    currentPlayerIndex.value = index
    addBattleLog('system', '', `${monster.name} 上场`)
    isPlayerTurn.value = false
    setTimeout(() => executeEnemyTurn(), 1000)
    return true
  }

  function addBattleLog(type, actor, skill, result) {
    battleLog.value.push({
      type,
      actor,
      skill,
      result,
      turn: turn.value
    })
  }

  function endBattle(status) {
    battleStatus.value = status
    
    if (status === 'victory') {
      const totalExp = enemyTeam.value.reduce((sum, e) => sum + calculateExperience(e.level, e.rarity), 0)
      const totalGold = enemyTeam.value.reduce((sum, e) => sum + e.level * 20, 0)
      
      rewards.value = {
        exp: totalExp,
        gold: totalGold
      }
    }
  }

  function getSkillData(skillId) {
    const skillsMap = {
      'fire_breath': { id: 'fire_breath', name: '龙之火焰', type: 'attack', damageMultiplier: 2.0, energyCost: 2 },
      'dragon_shield': { id: 'dragon_shield', name: '龙之护盾', type: 'defense', effect: { defBoost: 0.3, duration: 3 }, energyCost: 1 },
      'flame_armor': { id: 'flame_armor', name: '火焰铠甲', type: 'defense', effect: { defBoost: 0.2 }, energyCost: 2 },
      'root_bind': { id: 'root_bind', name: '根须束缚', type: 'control', effect: { stunDuration: 2 }, energyCost: 2 },
      'nature_heal': { id: 'nature_heal', name: '自然治愈', type: 'heal', effect: { healPercent: 0.25 }, energyCost: 2 },
      'shadow_strike': { id: 'shadow_strike', name: '暗影突袭', type: 'attack', damageMultiplier: 1.5, energyCost: 3 },
      'lightning_bolt': { id: 'lightning_bolt', name: '闪电突袭', type: 'attack', damageMultiplier: 1.8, energyCost: 2 },
      'fire_ball': { id: 'fire_ball', name: '火球术', type: 'attack', damageMultiplier: 1.2, energyCost: 1 },
      'power_blessing': { id: 'power_blessing', name: '力量祝福', type: 'buff', effect: { atkBoost: 0.5, duration: 2 }, energyCost: 2 },
      'weakness': { id: 'weakness', name: '虚弱', type: 'debuff', effect: { atkReduction: 0.3, duration: 2 }, energyCost: 2 },
      'energy_drain': { id: 'energy_drain', name: '能量吸取', type: 'attack', damageMultiplier: 1.0, energyCost: 2 },
      'group_heal': { id: 'group_heal', name: '群体治愈', type: 'heal', effect: { healPercent: 0.15, targetAll: true }, energyCost: 3 }
    }
    return skillsMap[skillId] || null
  }

  function collectRewards() {
    if (rewards.value) {
      const gameStore = useGameStore()
      gameStore.addExp(rewards.value.exp)
      gameStore.addGold(rewards.value.gold)
      rewards.value = null
    }
  }

  return {
    playerTeam,
    enemyTeam,
    currentPlayerIndex,
    currentEnemyIndex,
    playerEnergy,
    maxEnergy,
    turn,
    isPlayerTurn,
    battleLog,
    battleStatus,
    rewards,
    currentPlayer,
    currentEnemy,
    availableSkills,
    initializeBattle,
    executePlayerSkill,
    switchMonster,
    collectRewards,
    getSkillData
  }
})
