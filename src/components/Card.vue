<template>
  <div
    class="card-container"
    :class="cardRarityClass"
    @click="$emit('click', card)"
  >
    <div class="card-image">
      <div class="card-icon">{{ icon }}</div>
    </div>
    <div class="card-info">
      <div class="card-name">{{ card.name }}</div>
      <div class="card-meta">
        {{ attributeText }} / {{ raceText }}
      </div>
      <div class="card-level">Lv.{{ card.level }}</div>
    </div>
    <div class="card-stats">
      <div>ATK: {{ card.atk }}</div>
      <div>DEF: {{ card.def }}</div>
    </div>
    <div v-if="card.rarity !== 'N'" class="card-rarity">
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

const cardRarityClass = computed(() => {
  return `card-${props.card.rarity.toLowerCase()}`
})

const attributeText = computed(() => {
  const attrs = {
    light: '光',
    dark: '暗',
    fire: '火',
    water: '水',
    earth: '地',
    wind: '风'
  }
  return attrs[props.card.attribute] || props.card.attribute
})

const raceText = computed(() => {
  const races = {
    dragon: '龙族',
    elf: '精灵族',
    spirit: '灵魂族',
    bird: '鸟族',
    demon: '恶魔族'
  }
  return races[props.card.race] || props.card.race
})

const icon = computed(() => {
  const icons = {
    dragon: '🐉',
    elf: '🌿',
    spirit: '👻',
    bird: '⚡',
    demon: '🔥'
  }
  return icons[props.card.race] || '⭐'
})
</script>

<style scoped>
.card-icon {
  font-size: 48px;
}

.card-name {
  font-weight: bold;
  font-size: 16px;
}

.card-meta {
  font-size: 12px;
  opacity: 0.8;
}

.card-level {
  font-size: 12px;
  margin-top: 5px;
}

.card-rarity {
  position: absolute;
  top: 5px;
  right: 5px;
  font-size: 10px;
  padding: 2px 6px;
  background: rgba(255,255,255,0.2);
  border-radius: 3px;
}
</style>