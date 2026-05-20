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
