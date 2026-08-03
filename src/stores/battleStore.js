import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  applySkill, 
  recoverEnergy, 
  checkBattleEndConditions, 
  selectEnemyAction,
  calculateExperience 
} from '@/utils/battle.js'
import { useGameStore } from './gameStore.js'
import skillsData from '@/data/skills.json'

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

    // Check instant Exodia assembly on initialize
    const battleEnd = checkBattleEndConditions({ playerTeam: playerTeam.value, enemyTeam: enemyTeam.value, turn: turn.value })
    if (battleEnd) {
      endBattle(battleEnd)
    }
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
      
      const battleEnd = checkBattleEndConditions({ playerTeam: playerTeam.value, enemyTeam: enemyTeam.value, turn: turn.value })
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
      
      const battleEnd = checkBattleEndConditions({ playerTeam: playerTeam.value, enemyTeam: enemyTeam.value, turn: turn.value })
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

    const battleEnd = checkBattleEndConditions({ playerTeam: playerTeam.value, enemyTeam: enemyTeam.value, turn: turn.value })
    if (battleEnd) {
      endBattle(battleEnd)
    }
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
    
    if (status === 'victory' || status === 'exodia_victory') {
      const totalExp = enemyTeam.value.reduce((sum, e) => sum + calculateExperience(e.level, e.rarity), 0) + (status === 'exodia_victory' ? 500 : 0)
      const totalGold = enemyTeam.value.reduce((sum, e) => sum + (e.level || 1) * 20, 0) + (status === 'exodia_victory' ? 1000 : 0)
      
      rewards.value = {
        exp: totalExp,
        gold: totalGold
      }
    }
  }

  function getSkillData(skillId) {
    return skillsData.find(s => s.id === skillId) || null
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
