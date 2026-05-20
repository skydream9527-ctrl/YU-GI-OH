import { describe, it, expect } from 'vitest'
import { calculateDamage, applySkill, checkAttributeBonus, applyDamage, createBattleMonster } from '@/utils/battle.js'

describe('Battle Utils', () => {
  it('should calculate basic damage', () => {
    const attacker = { atk: 1000 }
    const defender = { def: 500 }
    const damage = calculateDamage(attacker, defender, 1.0)
    expect(damage).toBe(500)
  })

  it('should apply skill multiplier', () => {
    const attacker = { atk: 1000 }
    const defender = { def: 500 }
    const damage = calculateDamage(attacker, defender, 2.0)
    expect(damage).toBe(1500)
  })

  it('should check attribute bonus - fire countered by water', () => {
    expect(checkAttributeBonus('fire', 'water')).toBe(0.5)
  })

  it('should check attribute bonus - water counters fire', () => {
    expect(checkAttributeBonus('water', 'fire')).toBe(-0.5)
  })

  it('should check attribute bonus - light counters dark', () => {
    expect(checkAttributeBonus('light', 'dark')).toBe(0.5)
  })

  it('should check attribute bonus - no counter relationship', () => {
    expect(checkAttributeBonus('fire', 'earth')).toBe(0)
  })

  it('should apply damage with skill', () => {
    const attacker = { atk: 1000, attribute: 'fire' }
    const defender = { def: 500, hp: 2000, attribute: 'water' }
    const skill = { damageMultiplier: 1.5 }
    const result = applyDamage(attacker, defender, skill)
    expect(result.damage).toBeGreaterThan(0)
    expect(result.defender.hp).toBe(2000 - result.damage)
    expect(result.isDefeated).toBe(result.defender.hp <= 0)
    // Original defender should not be mutated
    expect(defender.hp).toBe(2000)
  })

  it('should create battle monster with level scaling', () => {
    const template = {
      id: 'dragon_001',
      name: '蓝眼幼龙',
      attribute: 'light',
      race: 'dragon',
      rarity: 'R',
      baseAtk: 1500,
      baseDef: 1200,
      baseHp: 2000,
      skills: ['fire_breath', 'dragon_shield']
    }
    const monster = createBattleMonster(template, 10)
    expect(monster.level).toBe(10)
    expect(monster.atk).toBeGreaterThan(template.baseAtk)
    expect(monster.hp).toBe(monster.maxHp)
  })

  it('should apply heal skill', () => {
    const actor = { hp: 100, maxHp: 200 }
    const skill = { type: 'heal', effect: { healPercent: 0.25 } }
    const result = applySkill(actor, null, skill)
    expect(result.healAmount).toBe(50)
    expect(result.actor.hp).toBe(150)
    // Original actor should not be mutated
    expect(actor.hp).toBe(100)
  })

  it('should apply defense boost skill', () => {
    const actor = { def: 100 }
    const skill = { type: 'defense', effect: { defBoost: 0.3, duration: 3 } }
    const result = applySkill(actor, null, skill)
    expect(result.boosted).toBe(true)
    expect(result.actor.defBoost).toBe(0.3)
    expect(result.actor.boostDuration).toBe(3)
    // Original actor should not be mutated
    expect(actor).not.toHaveProperty('defBoost')
    expect(actor).not.toHaveProperty('boostDuration')
  })
})