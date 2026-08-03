const ATTRIBUTE_COUNTERS = {
  fire: 'water',
  light: 'dark',
  earth: 'wind'
}

const EXODIA_PARTS = [
  'exodia_head',
  'exodia_left_arm',
  'exodia_right_arm',
  'exodia_left_leg',
  'exodia_right_leg'
]

export function calculateDamage(attacker, defender, multiplier = 1.0) {
  const baseDamage = attacker.atk * multiplier
  const defVal = attacker.attribute === 'divine' ? defender.def * 0.5 : defender.def
  const finalDamage = Math.max(1, Math.floor(baseDamage - defVal))
  return finalDamage
}

export function checkAttributeBonus(attackerAttr, defenderAttr) {
  if (attackerAttr === 'divine') {
    return 0.25
  }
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
      if (skill.effect?.targetAll) {
        return {
          type: 'heal_all',
          healPercent: skill.effect.healPercent,
          actor: actor
        }
      }
      const healPercent = skill.effect?.healPercent || 0.25
      const healAmount = Math.floor(actor.maxHp * healPercent)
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
          defBoost: skill.effect?.defBoost || 0.3,
          boostDuration: skill.effect?.duration || 3
        }
      }
    }

    case 'buff': {
      return {
        type: 'buff',
        actor: {
          ...actor,
          atkBoost: skill.effect?.atkBoost || 0.5,
          boostDuration: skill.effect?.duration || 2
        }
      }
    }

    case 'debuff': {
      return {
        type: 'debuff',
        target: {
          ...target,
          atkReduction: skill.effect?.atkReduction || 0.3,
          debuffDuration: skill.effect?.duration || 2
        }
      }
    }

    case 'control': {
      return {
        type: 'control',
        target: {
          ...target,
          stunDuration: skill.effect?.stunDuration || 2
        }
      }
    }

    default:
      return null
  }
}

export function createBattleMonster(monsterTemplate, level = 1) {
  const growthRates = { N: 0.02, R: 0.025, SR: 0.03, SSR: 0.035, UR: 0.04 }
  const growthRate = growthRates[monsterTemplate.rarity] || 0.02
  const levelMultiplier = 1 + (level - 1) * growthRate

  return {
    id: monsterTemplate.id + '_' + Math.random().toString(36).substring(2, 7),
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
    skills: monsterTemplate.skills || ['fire_ball'],
    energy: 0,
    statusEffects: []
  }
}

export function processTurn(battleState, skill, actorType) {
  const state = { ...battleState }
  if (actorType === 'player') {
    state.playerEnergy = Math.max(0, state.playerEnergy - (skill?.energyCost || 0))
  }
  return state
}

export function checkBattleEndConditions(state) {
  // 1. Exodia Ultimate Assembly Victory Check
  const playerMonsterTemplateIds = (state.playerTeam || []).map(p => p.templateId || p.id)
  const hasExodia = EXODIA_PARTS.every(partId => playerMonsterTemplateIds.includes(partId))
  if (hasExodia) return 'exodia_victory'

  // 2. Standard Defeat & Victory
  const allEnemiesDefeated = state.enemyTeam.every(e => e.hp <= 0)
  const allPlayersDefeated = state.playerTeam.every(p => p.hp <= 0)

  if (allEnemiesDefeated) return 'victory'
  if (allPlayersDefeated) return 'defeat'

  // 3. Deck Out Loss Check
  if (state.deckSize !== undefined && state.deckSize <= 0 && state.isDrawing) {
    return 'deck_out_loss'
  }

  // 4. Turn 30 Limit Timeout Judgment
  if (state.turn >= 30) {
    const enemyScore = state.enemyTeam.reduce((sum, e) => sum + Math.max(0, e.hp), 0)
    const playerScore = state.playerTeam.reduce((sum, p) => sum + Math.max(0, p.hp), 0)
    return playerScore >= enemyScore ? 'victory' : 'defeat'
  }

  return null
}

export function checkBattleEnd(state) {
  return checkBattleEndConditions(state)
}

export function recoverEnergy(currentEnergy, amount = 2, maxEnergy = 5) {
  return Math.min(maxEnergy, currentEnergy + amount)
}

export function selectEnemyAction(enemy, playerTeam) {
  const availableSkills = enemy.skills || ['fire_ball']
  const randomSkillId = availableSkills[Math.floor(Math.random() * availableSkills.length)]

  const alivePlayers = playerTeam.filter(p => p.hp > 0)
  const target = alivePlayers.length > 0 ? alivePlayers[Math.floor(Math.random() * alivePlayers.length)] : playerTeam[0]

  return {
    skill: { id: randomSkillId, name: '怪兽攻击', type: 'attack', damageMultiplier: 1.2, energyCost: 1 },
    target
  }
}

export function calculateExperience(enemyLevel = 1, enemyRarity = 'R') {
  const baseExp = 30 + enemyLevel * 10
  const rarityMultiplier = { N: 1, R: 1.5, SR: 2, SSR: 3, UR: 5 }
  return Math.floor(baseExp * (rarityMultiplier[enemyRarity] || 1))
}