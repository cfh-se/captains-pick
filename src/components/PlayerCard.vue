<template>
  <div 
    class="player-card" 
    :class="{ 
      'available': isAvailable, 
      'selected': isSelected,
      'clickable': isClickable,
      'captain': isCaptain
    }"
    @click="handleClick"
  >
    <div class="player-image" :class="{ 'captain-image': isCaptain }">
      <img v-if="player.image" :src="player.image" :alt="player.name" />
      <div v-else class="avatar-placeholder">{{ initials }}</div>
      <div v-if="isCaptain" class="captain-badge">C</div>
    </div>
    <div class="player-info">
      <div class="player-name">
        {{ player.name }}
        <span v-if="isCaptain" class="captain-label">Captain</span>
      </div>
      <div v-if="player.handicap !== null && player.handicap !== undefined" class="player-stat">
        Handicap: {{ player.handicap }}
      </div>
      <div v-if="player.lastRanking" class="player-stat">
        Last Ranking: {{ player.lastRanking }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  player: {
    type: Object,
    required: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  isSelected: {
    type: Boolean,
    default: false
  },
  isClickable: {
    type: Boolean,
    default: false
  },
  isCaptain: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const initials = computed(() => {
  const names = props.player.name.split(' ')
  if (names.length >= 2) {
    return (names[0][0] + names[names.length - 1][0]).toUpperCase()
  }
  return props.player.name.substring(0, 2).toUpperCase()
})

const handleClick = () => {
  if (props.isClickable && props.isAvailable) {
    emit('click', props.player.id)
  }
}
</script>

<style scoped>
.player-card {
  background: white;
  border-radius: 6px;
  padding: 0.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.player-card.clickable {
  cursor: pointer;
}

.player-card.clickable:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.player-card.selected {
  border: 2px solid #3498db;
  background: #ebf5fb;
}

.player-card.captain {
  border: 2px solid #f39c12;
  background: #fef5e7;
  position: relative;
}

.player-card.captain::before {
  content: '';
  position: absolute;
  top: -2px;
  right: -2px;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 0 20px 20px 0;
  border-color: transparent #f39c12 transparent transparent;
}

.player-card:not(.available) {
  opacity: 0.5;
  cursor: not-allowed;
}

.player-image {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: visible;
  background: #ecf0f1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.player-image.captain-image {
  border: 3px solid #f39c12;
  box-shadow: 0 0 0 2px #fef5e7;
}

.player-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  font-weight: bold;
  color: #7f8c8d;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.player-info {
  text-align: center;
  width: 100%;
}

.player-name {
  font-weight: 600;
  font-size: 0.85rem;
  margin-bottom: 0.15rem;
  color: #2c3e50;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  flex-wrap: wrap;
}

.captain-label {
  font-size: 0.75rem;
  background: #f39c12;
  color: white;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  font-weight: bold;
}

.captain-badge {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 18px;
  height: 18px;
  background: #f39c12;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.65rem;
  border: 1.5px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.player-stat {
  font-size: 0.7rem;
  color: #7f8c8d;
  margin-top: 0.15rem;
}
</style>
