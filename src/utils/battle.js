const ATTRIBUTE_COUNTERS = {
  fire: 'water',    // fire counters water
  light: 'dark',    // light counters dark
  earth: 'wind'     // earth counters wind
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
    return 0.5 // 克制敌方，伤害+50%
  }
  if (ATTRIBUTE_COUNTERS[defenderAttr] === attackerAttr) {
    return -0.5 // 被敌方克制，伤害-50%
  }
  return 0 // 无克制关系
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