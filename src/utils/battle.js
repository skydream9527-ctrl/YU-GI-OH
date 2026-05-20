const ATTRIBUTE_COUNTERS = {
  fire: 'water',    // fire counters water
  light: 'dark',    // light counters dark
  earth: 'wind'     // earth counters wind
}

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
    case 'attack':
      return applyDamage(actor, target, skill)

    case 'heal':
      const healAmount = Math.floor(actor.maxHp * skill.effect.healPercent)
      const newHp = Math.min(actor.maxHp, actor.hp + healAmount)
      return {
        healAmount,
        actor: { ...actor, hp: newHp }
      }

    case 'defense':
      return {
        boosted: true,
        actor: {
          ...actor,
          defBoost: skill.effect.defBoost,
          boostDuration: skill.effect.duration
        }
      }

    default:
      return null
  }
}

export function createBattleMonster(monsterTemplate, level) {
  const levelMultiplier = 1 + (level - 1) * 0.05
  return {
    id: monsterTemplate.id + '_' + level,
    name: monsterTemplate.name,
    attribute: monsterTemplate.attribute,
    race: monsterTemplate.race,
    rarity: monsterTemplate.rarity,
    level,
    atk: Math.floor(monsterTemplate.baseAtk * levelMultiplier),
    def: Math.floor(monsterTemplate.baseDef * levelMultiplier),
    hp: Math.floor(monsterTemplate.baseHp * levelMultiplier),
    maxHp: Math.floor(monsterTemplate.baseHp * levelMultiplier),
    skills: monsterTemplate.skills
  }
}