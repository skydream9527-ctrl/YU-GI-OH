<template>
  <div v-if="card" class="card-detail-overlay" @click.self="$emit('close')">
    <div class="card-detail-panel">
      <button class="close-btn" @click="$emit('close')">✕</button>

      <div class="detail-header">
        <div class="detail-image">{{ icon }}</div>
        <div class="detail-info">
          <h2>{{ card.name }}</h2>
          <div class="detail-meta">
            {{ attributeText }} / {{ raceText }} / {{ card.rarity }}
          </div>
        </div>
      </div>

      <div class="detail-stats">
        <div class="stat-row">
          <span>等级</span>
          <span>Lv.{{ card.level }}</span>
        </div>
        <div class="stat-row">
          <span>攻击力</span>
          <span class="atk">{{ card.atk }}</span>
        </div>
        <div class="stat-row">
          <span>防御力</span>
          <span class="def">{{ card.def }}</span>
        </div>
        <div class="stat-row">
          <span>生命值</span>
          <span class="hp">{{ card.hp }}</span>
        </div>
      </div>

      <div class="detail-skills">
        <h3>技能列表</h3>
        <div class="skill-list">
          <div v-for="(skill, index) in card.skills" :key="index" class="skill-item">
            {{ skill }}
          </div>
        </div>
      </div>

      <div class="detail-actions">
        <button
          v-if="!inTeam"
          class="action-btn"
          @click="addToTeam"
        >
          加入队伍
        </button>
        <button
          v-if="inTeam"
          class="action-btn remove"
          @click="removeFromTeam"
        >
          移出队伍
        </button>
        <button
          v-if="canEvolve"
          class="action-btn evolve"
          @click="evolveCard"
        >
          进化
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'

const props = defineProps({
  card: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'evolve'])

const gameStore = useGameStore()

const icon = computed(() => {
  const icons = {
    dragon: '🐉',
    elf: '🌿',
    spirit: '👻',
    bird: '⚡',
    demon: '🔥'
  }
  return icons[props.card?.race] || '⭐'
})

const attributeText = computed(() => {
  const attrs = {
    light: '光属性',
    dark: '暗属性',
    fire: '火属性',
    water: '水属性',
    earth: '地属性',
    wind: '风属性'
  }
  return attrs[props.card?.attribute] || ''
})

const raceText = computed(() => {
  const races = {
    dragon: '龙族',
    elf: '精灵族',
    spirit: '灵魂族',
    bird: '鸟族',
    demon: '恶魔族'
  }
  return races[props.card?.race] || ''
})

const inTeam = computed(() => {
  return gameStore.team.some(c => c.id === props.card?.id)
})

const canEvolve = computed(() => {
  // TODO: 检查进化条件
  return props.card?.level >= 30
})

function addToTeam() {
  gameStore.addToTeam(props.card.id)
  emit('close')
}

function removeFromTeam() {
  gameStore.removeFromTeam(props.card.id)
  emit('close')
}

function evolveCard() {
  emit('evolve', props.card)
}
</script>

<style scoped>
.card-detail-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-detail-panel {
  background: #2c3e50;
  padding: 30px;
  border-radius: 12px;
  max-width: 400px;
  width: 90%;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: transparent;
  color: white;
  font-size: 20px;
  cursor: pointer;
  border: none;
}

.detail-image {
  font-size: 64px;
  text-align: center;
}

.detail-stats {
  margin-top: 20px;
  padding: 15px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.atk { color: #ff6b6b; }
.def { color: #4ecdc4; }
.hp { color: #95e1d3; }

.detail-skills {
  margin-top: 20px;
}

.detail-skills h3 {
  margin-bottom: 10px;
}

.skill-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skill-item {
  padding: 10px;
  background: rgba(255,255,255,0.1);
  border-radius: 5px;
}

.detail-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

.action-btn {
  flex: 1;
  padding: 10px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.action-btn.remove {
  background: #e74c3c;
}

.action-btn.evolve {
  background: #ffd700;
  color: #333;
}
</style>