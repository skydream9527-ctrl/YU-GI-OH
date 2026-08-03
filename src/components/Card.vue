<template>
  <div
    class="card-container"
    :class="cardRarityClass"
    @click="$emit('click', card)"
  >
    <div class="card-header">
      <span class="card-attribute-badge" :class="`attr-${card.attribute}`">
        {{ attributeText }}
      </span>
      <div class="card-stars">
        <span v-for="s in starCount" :key="s" class="star">★</span>
      </div>
    </div>
    <div class="card-image">
      <div class="card-icon">{{ icon }}</div>
    </div>
    <div class="card-info">
      <div class="card-name">{{ card.name }}</div>
      <div class="card-meta">
        {{ raceText }} / {{ card.rarity }}
      </div>
      <div class="card-level">Lv.{{ card.level || 1 }}</div>
    </div>
    <div class="card-stats">
      <span class="stat-atk">ATK / {{ card.atk }}</span>
      <span class="stat-def">DEF / {{ card.def }}</span>
    </div>
    <div v-if="card.rarity !== 'N'" class="card-rarity-badge">
      {{ card.rarity }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  card: {
    type: Object,
    required: true
  }
})

defineEmits(['click'])

// Translation constants
const ATTRIBUTE_TRANSLATIONS = {
  light: '光',
  dark: '暗',
  fire: '火',
  water: '水',
  earth: '地',
  wind: '风',
  divine: '神'
}

const RACE_TRANSLATIONS = {
  dragon: '龙族',
  spellcaster: '魔法师族',
  fiend: '恶魔族',
  'divine-beast': '幻神兽族',
  elf: '精灵族',
  spirit: '灵魂族',
  bird: '鸟族',
  demon: '恶魔族'
}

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

const cardRarityClass = computed(() => {
  return `card-${(props.card.rarity || 'n').toLowerCase()}`
})

const attributeText = computed(() => {
  return ATTRIBUTE_TRANSLATIONS[props.card.attribute] || props.card.attribute || '光'
})

const raceText = computed(() => {
  return RACE_TRANSLATIONS[props.card.race] || props.card.race || '怪兽'
})

const icon = computed(() => {
  return RACE_ICONS[props.card.race] || '⭐'
})

const starCount = computed(() => {
  const atk = props.card.atk || 1000
  if (atk >= 4000) return 10
  if (atk >= 3000) return 8
  if (atk >= 2000) return 7
  if (atk >= 1500) return 5
  return 4
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3px;
}

.card-attribute-badge {
  font-size: 9px;
  font-weight: 900;
  padding: 1px 4px;
  border-radius: 3px;
  color: #000;
}

.attr-light { background: #ffe600; }
.attr-dark { background: #c040ff; color: #fff; }
.attr-fire { background: #ff4d4d; color: #fff; }
.attr-water { background: #3b82f6; color: #fff; }
.attr-earth { background: #10b981; color: #fff; }
.attr-wind { background: #06b6d4; color: #fff; }
.attr-divine { background: #f59e0b; color: #fff; }

.card-stars {
  display: flex;
  font-size: 8px;
  color: #ffd700;
}

.stat-atk { color: #ff5555; }
.stat-def { color: #55aaff; }
</style>