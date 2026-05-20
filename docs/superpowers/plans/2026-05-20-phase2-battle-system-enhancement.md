# Phase 2: 战斗系统增强 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现完整的回合制战斗系统，包括能量系统、技能系统、敌方AI、队伍切换

**Architecture:** 扩展现有battle.js工具函数，创建battleStore.js管理战斗状态，创建BattleView.vue和BattleUI.vue实现战斗界面

**Tech Stack:** Vue 3, Pinia, Vite

---

## 文件结构

### 新建文件
- `src/stores/battleStore.js` - 战斗状态管理
- `src/views/BattleView.vue` - 战斗页面
- `src/components/BattleUI.vue` - 战斗UI组件
- `tests/battle-system.test.js` - 战斗系统测试

### 修改文件
- `src/utils/battle.js` - 扩展技能系统
- `src/data/skills.json` - 补充完整技能数据

---

## Task 1: 扩展技能数据

**Files:**
- Modify: `src/data/skills.json`

- [ ] **Step 1: 补充完整技能数据**

修改 `src/data/skills.json`，添加控制、增益、减益类型技能：

```json
[
  {
    "id": "fire_breath",
    "name": "龙之火焰",
    "type": "attack",
    "damageMultiplier": 2.0,
    "energyCost": 2,
    "description": "造成200%攻击力伤害，火属性敌人额外50%"
  },
  {
    "id": "dragon_shield",
    "name": "龙之护盾",
    "type": "defense",
    "effect": { "defBoost": 0.3, "duration": 3 },
    "energyCost": 1,
    "description": "提升30%防御力，持续3回合"
  },
  {
    "id": "flame_armor",
    "name": "火焰铠甲",
    "type": "defense",
    "effect": { "defBoost": 0.2, "fireDamage": 100 },
    "energyCost": 2,
    "description": "提升20%防御力，攻击者受到100火焰伤害"
  },
  {
    "id": "root_bind",
    "name": "根须束缚",
    "type": "control",
    "effect": { "stunDuration": 2 },
    "energyCost": 2,
    "description": "束缚敌方2回合，无法行动"
  },
  {
    "id": "nature_heal",
    "name": "自然治愈",
    "type": "heal",
    "effect": { "healPercent": 0.25 },
    "energyCost": 2,
    "description": "恢复25%生命值"
  },
  {
    "id": "shadow_strike",
    "name": "暗影突袭",
    "type": "attack",
    "damageMultiplier": 1.5,
    "effect": { "ignoreDef": true },
    "energyCost": 3,
    "description": "造成150%攻击力伤害，无视防御"
  },
  {
    "id": "lightning_bolt",
    "name": "闪电突袭",
    "type": "attack",
    "damageMultiplier": 1.8,
    "energyCost": 2,
    "description": "造成180%攻击力伤害，速度快"
  },
  {
    "id": "fire_ball",
    "name": "火球术",
    "type": "attack",
    "damageMultiplier": 1.2,
    "energyCost": 1,
    "description": "造成120%攻击力伤害"
  },
  {
    "id": "power_blessing",
    "name": "力量祝福",
    "type": "buff",
    "effect": { "atkBoost": 0.5, "duration": 2 },
    "energyCost": 2,
    "description": "提升50%攻击力，持续2回合"
  },
  {
    "id": "weakness",
    "name": "虚弱",
    "type": "debuff",
    "effect": { "atkReduction": 0.3, "duration": 2 },
    "energyCost": 2,
    "description": "降低敌方30%攻击力，持续2回合"
  },
  {
    "id": "energy_drain",
    "name": "能量吸取",
    "type": "attack",
    "damageMultiplier": 1.0,
    "effect": { "energySteal": 1 },
    "energyCost": 2,
    "description": "造成100%攻击力伤害，窃取1点能量"
  },
  {
    "id": "group_heal",
    "name": "群体治愈",
    "type": "heal",
    "effect": { "healPercent": 0.15, "targetAll": true },
    "energyCost": 3,
    "description": "恢复全体15%生命值"
  }
]
```

- [ ] **Step 2: 提交代码**

```bash
git add src/data/skills.json
git commit -m "feat: complete skills data with control, buff, debuff types"
```

---

## Task 2: 扩展战斗工具函数

**Files:**
- Modify: `src/utils/battle.js`
- Create: `tests/battle-system.test.js`

- [ ] **Step 1: 创建测试文件**

创建 `tests/battle-system.test.js`：

```javascript
import { describe, it, expect } from 'vitest'
import {
  calculateDamage,
  checkAttributeBonus,
  applySkill,
  createBattleMonster,
  processTurn,
  checkBattleEnd,
  selectEnemyAction
} from '../src/utils/battle.js'

describe('Battle System', () => {
  const mockMonster = {
    id: 'test_001',
    name: 'Test Monster',
    attribute: 'fire',
    race: 'dragon',
    rarity: 'R',
    level: 10,
    atk: 100,
    def: 50,
    hp: 500,
    maxHp: 500,
    skills: ['fire_ball', 'fire_breath']
  }

  const mockEnemy = {
    id: 'enemy_001',
    name: 'Enemy',
    attribute: 'water',
    race: 'elf',
    rarity: 'N',
    level: 5,
    atk: 80,
    def: 40,
    hp: 300,
    maxHp: 300,
    skills: ['fire_ball']
  }

  describe('calculateDamage', () => {
    it('should calculate basic damage', () => {
      const damage = calculateDamage(mockMonster, mockEnemy, 1.0)
      expect(damage).toBe(60) // 100 - 40
    })

    it('should ensure minimum damage of 1', () => {
      const weakAttacker = { atk: 10 }
      const strongDefender = { def: 100 }
      const damage = calculateDamage(weakAttacker, strongDefender, 1.0)
      expect(damage).toBe(1)
    })
  })

  describe('checkAttributeBonus', () => {
    it('should return 0.5 for countering attribute', () => {
      expect(checkAttributeBonus('fire', 'water')).toBe(0.5)
    })

    it('should return -0.5 for being countered', () => {
      expect(checkAttributeBonus('water', 'fire')).toBe(-0.5)
    })

    it('should return 0 for no counter relationship', () => {
      expect(checkAttributeBonus('fire', 'light')).toBe(0)
    })
  })

  describe('applySkill', () => {
    it('should apply attack skill', () => {
      const skill = { type: 'attack', damageMultiplier: 1.5, energyCost: 2 }
      const result = applySkill(mockMonster, mockEnemy, skill)
      expect(result.damage).toBeGreaterThan(0)
      expect(result.target.hp).toBeLessThan(mockEnemy.hp)
    })

    it('should apply heal skill', () => {
      const damagedMonster = { ...mockMonster, hp: 200 }
      const skill = { type: 'heal', effect: { healPercent: 0.25 }, energyCost: 2 }
      const result = applySkill(damagedMonster, null, skill)
      expect(result.actor.hp).toBe(325) // 200 + 500*0.25
    })

    it('should apply buff skill', () => {
      const skill = { type: 'buff', effect: { atkBoost: 0.5, duration: 2 }, energyCost: 2 }
      const result = applySkill(mockMonster, null, skill)
      expect(result.actor.atkBoost).toBe(0.5)
      expect(result.actor.boostDuration).toBe(2)
    })

    it('should apply debuff skill', () => {
      const skill = { type: 'debuff', effect: { atkReduction: 0.3, duration: 2 }, energyCost: 2 }
      const result = applySkill(mockMonster, mockEnemy, skill)
      expect(result.target.atkReduction).toBe(0.3)
    })

    it('should apply control skill', () => {
      const skill = { type: 'control', effect: { stunDuration: 2 }, energyCost: 2 }
      const result = applySkill(mockMonster, mockEnemy, skill)
      expect(result.target.stunDuration).toBe(2)
    })
  })

  describe('processTurn', () => {
    it('should process player turn', () => {
      const battleState = {
        playerTeam: [mockMonster],
        enemyTeam: [mockEnemy],
        currentPlayerIndex: 0,
        currentEnemyIndex: 0,
        playerEnergy: 5,
        turn: 1
      }
      const skill = { type: 'attack', damageMultiplier: 1.0, energyCost: 1 }
      const result = processTurn(battleState, skill, 'player')
      expect(result.playerEnergy).toBe(4)
    })
  })

  describe('checkBattleEnd', () => {
    it('should return victory when all enemies defeated', () => {
      const state = {
        playerTeam: [{ ...mockMonster, hp: 100 }],
        enemyTeam: [{ ...mockEnemy, hp: 0 }]
      }
      expect(checkBattleEnd(state)).toBe('victory')
    })

    it('should return defeat when all player monsters defeated', () => {
      const state = {
        playerTeam: [{ ...mockMonster, hp: 0 }],
        enemyTeam: [{ ...mockEnemy, hp: 100 }]
      }
      expect(checkBattleEnd(state)).toBe('defeat')
    })

    it('should return null when battle continues', () => {
      const state = {
        playerTeam: [{ ...mockMonster, hp: 100 }],
        enemyTeam: [{ ...mockEnemy, hp: 100 }]
      }
      expect(checkBattleEnd(state)).toBeNull()
    })
  })

  describe('selectEnemyAction', () => {
    it('should select a valid skill', () => {
      const enemy = { ...mockEnemy, skills: ['fire_ball'] }
      const action = selectEnemyAction(enemy, [mockMonster])
      expect(action).toBeDefined()
      expect(action.skill).toBeDefined()
      expect(action.target).toBeDefined()
    })
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npm test tests/battle-system.test.js`
Expected: FAIL

- [ ] **Step 3: 扩展战斗工具函数**

修改 `src/utils/battle.js`：

```javascript
const ATTRIBUTE_COUNTERS = {
  fire: 'water',
  light: 'dark',
  earth: 'wind'
}

const ENERGY_RECOVERY_PER_TURN = 2
const ENERGY_ON_KILL = 1
const MAX_ENERGY = 5

export function calculateDamage(attacker, defender, multiplier = 1.0) {
  const baseDamage = attacker.atk * multiplier
  const defenseReduction = defender.def
  const finalDamage = Math.max(1, Math.floor(baseDamage - defenseReduction))
  return finalDamage
}

export function checkAttributeBonus(attackerAttr, defenderAttr) {
  if (ATTRIBUTE_COUNTERS[attackerAttr] === defenderAttr) {
    return 0.5
  }
  if (ATTRIBUTE_COUNTERS[defenderAttr] === attackerAttr) {
    return -0.5
  }
  return 0
}

export function applyDamage(attacker, defender, skill) {
  const multiplier = skill.damageMultiplier || 1.0
  const attributeBonus = checkAttributeBonus(attacker.attribute, defender.attribute)
  const finalMultiplier = multiplier + attributeBonus

  const damage = calculateDamage(attacker, defender, finalMultiplier)
  const newHp = defender.hp - damage

  return {
    damage,
    defender: { ...defender, hp: newHp },
    isDefeated: newHp <= 0
  }
}

export function applySkill(actor, target, skill) {
  switch (skill.type) {
    case 'attack': {
      const result = applyDamage(actor, target, skill)
      return {
        ...result,
        target: result.defender,
        actor: actor
      }
    }

    case 'heal': {
      if (skill.effect.targetAll) {
        return {
          type: 'heal_all',
          healPercent: skill.effect.healPercent,
          actor: actor
        }
      }
      const healAmount = Math.floor(actor.maxHp * skill.effect.healPercent)
      const newHp = Math.min(actor.maxHp, actor.hp + healAmount)
      return {
        type: 'heal',
        healAmount,
        actor: { ...actor, hp: newHp }
      }
    }

    case 'defense': {
      return {
        type: 'defense',
        boosted: true,
        actor: {
          ...actor,
          defBoost: skill.effect.defBoost,
          boostDuration: skill.effect.duration
        }
      }
    }

    case 'buff': {
      return {
        type: 'buff',
        actor: {
          ...actor,
          atkBoost: skill.effect.atkBoost,
          boostDuration: skill.effect.duration
        }
      }
    }

    case 'debuff': {
      return {
        type: 'debuff',
        target: {
          ...target,
          atkReduction: skill.effect.atkReduction,
          debuffDuration: skill.effect.duration
        }
      }
    }

    case 'control': {
      return {
        type: 'control',
        target: {
          ...target,
          stunDuration: skill.effect.stunDuration
        }
      }
    }

    default:
      return null
  }
}

export function createBattleMonster(monsterTemplate, level) {
  const growthRates = { N: 0.02, R: 0.025, SR: 0.03, SSR: 0.035 }
  const growthRate = growthRates[monsterTemplate.rarity] || 0.02
  const levelMultiplier = 1 + (level - 1) * growthRate
  
  return {
    id: monsterTemplate.id + '_' + level,
    templateId: monsterTemplate.id,
    name: monsterTemplate.name,
    attribute: monsterTemplate.attribute,
    race: monsterTemplate.race,
    rarity: monsterTemplate.rarity,
    level,
    atk: Math.floor(monsterTemplate.baseAtk * levelMultiplier),
    def: Math.floor(monsterTemplate.baseDef * levelMultiplier),
    hp: Math.floor(monsterTemplate.baseHp * levelMultiplier),
    maxHp: Math.floor(monsterTemplate.baseHp * levelMultiplier),
    skills: monsterTemplate.skills,
    energy: 0,
    statusEffects: []
  }
}

export function processTurn(battleState, skill, actorType) {
  const state = { ...battleState }
  
  if (actorType === 'player') {
    state.playerEnergy = Math.max(0, state.playerEnergy - (skill.energyCost || 0))
  }
  
  return state
}

export function recoverEnergy(currentEnergy, amount = ENERGY_RECOVERY_PER_TURN) {
  return Math.min(MAX_ENERGY, currentEnergy + amount)
}

export function checkBattleEnd(state) {
  const allEnemiesDefeated = state.enemyTeam.every(e => e.hp <= 0)
  const allPlayersDefeated = state.playerTeam.every(p => p.hp <= 0)
  
  if (allEnemiesDefeated) return 'victory'
  if (allPlayersDefeated) return 'defeat'
  return null
}

export function selectEnemyAction(enemy, playerTeam) {
  const availableSkills = enemy.skills
    .map(skillId => getSkillById(skillId))
    .filter(s => s !== null)
  
  if (availableSkills.length === 0) {
    return { skill: { type: 'attack', damageMultiplier: 1.0, energyCost: 0 }, target: playerTeam[0] }
  }
  
  const skill = availableSkills[Math.floor(Math.random() * availableSkills.length)]
  
  let target
  if (skill.type === 'attack') {
    target = playerTeam
      .filter(p => p.hp > 0)
      .reduce((min, p) => p.hp < min.hp ? p : min, playerTeam[0])
  } else {
    target = playerTeam.find(p => p.hp > 0) || playerTeam[0]
  }
  
  return { skill, target }
}

function getSkillById(skillId) {
  try {
    const skillsData = require('@/data/skills.json')
    return skillsData.find(s => s.id === skillId) || null
  } catch {
    return null
  }
}

export function calculateExperience(enemyLevel, enemyRarity) {
  const baseExp = 30 + enemyLevel * 10
  const rarityMultiplier = { N: 1, R: 1.5, SR: 2, SSR: 3 }
  return Math.floor(baseExp * (rarityMultiplier[enemyRarity] || 1))
}
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npm test tests/battle-system.test.js`
Expected: PASS

- [ ] **Step 5: 提交代码**

```bash
git add src/utils/battle.js tests/battle-system.test.js
git commit -m "feat: extend battle system with energy, buffs, debuffs, control, AI"
```

---

## Task 3: 创建战斗状态管理Store

**Files:**
- Create: `src/stores/battleStore.js`

- [ ] **Step 1: 创建战斗Store**

创建 `src/stores/battleStore.js`：

```javascript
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
```

- [ ] **Step 2: 提交代码**

```bash
git add src/stores/battleStore.js
git commit -m "feat: add battle store for combat state management"
```

---

## Task 4: 创建战斗UI组件

**Files:**
- Create: `src/components/BattleUI.vue`

- [ ] **Step 1: 创建战斗UI组件**

创建 `src/components/BattleUI.vue`：

```vue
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
```

- [ ] **Step 2: 提交代码**

```bash
git add src/components/BattleUI.vue
git commit -m "feat: add battle UI component"
```

---

## Task 5: 创建战斗视图页面

**Files:**
- Create: `src/views/BattleView.vue`

- [ ] **Step 1: 创建战斗视图**

创建 `src/views/BattleView.vue`：

```vue
<template>
  <div class="battle-view">
    <BattleUI @finish="handleBattleFinish" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBattleStore } from '@/stores/battleStore.js'
import { useDungeonStore } from '@/stores/dungeonStore.js'
import { useGameStore } from '@/stores/gameStore.js'
import { createBattleMonster } from '@/utils/battle.js'
import BattleUI from '@/components/BattleUI.vue'
import monstersData from '@/data/monsters.json'

const router = useRouter()
const route = useRoute()
const battleStore = useBattleStore()
const dungeonStore = useDungeonStore()
const gameStore = useGameStore()

onMounted(() => {
  const roomId = route.params.roomId
  
  if (dungeonStore.isInDungeon && dungeonStore.currentRoom) {
    const room = dungeonStore.currentRoom
    if (room.enemies) {
      const playerMonsters = gameStore.team.map(card => ({
        ...card,
        hp: card.hp || card.maxHp,
        maxHp: card.maxHp || card.hp
      }))
      battleStore.initializeBattle(playerMonsters, room.enemies)
    }
  } else {
    const testEnemy = createBattleMonster(monstersData[0], 5)
    const playerMonsters = gameStore.team.length > 0 
      ? gameStore.team 
      : [createBattleMonster(monstersData[0], 1)]
    battleStore.initializeBattle(playerMonsters, [testEnemy])
  }
})

function handleBattleFinish() {
  if (dungeonStore.isInDungeon) {
    if (battleStore.battleStatus === 'victory') {
      dungeonStore.completeCurrentRoom()
    }
    router.push(`/dungeon/${dungeonStore.currentDungeon?.chapter || 1}`)
  } else {
    router.push('/adventure')
  }
}
</script>

<style scoped>
.battle-view {
  min-height: 100vh;
}
</style>
```

- [ ] **Step 2: 提交代码**

```bash
git add src/views/BattleView.vue
git commit -m "feat: add battle view page"
```

---

## Task 6: 运行完整测试

- [ ] **Step 1: 运行所有测试**

Run: `npm test`
Expected: 所有测试通过

- [ ] **Step 2: 提交最终代码**

```bash
git add .
git commit -m "feat: complete phase 2 - battle system enhancement"
```

---

## 总结

Phase 2 完成了以下功能：

1. ✅ 扩展技能数据（12种技能，包含控制、增益、减益）
2. ✅ 扩展战斗工具函数（能量系统、状态效果、AI）
3. ✅ 创建战斗状态管理Store
4. ✅ 创建战斗UI组件
5. ✅ 创建战斗视图页面
6. ✅ 运行完整测试

**下一步**: Phase 3 将实现召唤系统（抽卡、保底、碎片合成）
