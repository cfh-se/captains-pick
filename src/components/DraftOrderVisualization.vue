<template>
  <div class="draft-order">
    <h3>Draft Order</h3>
    <div class="order-list">
      <div 
        v-for="(pick, index) in fullOrder" 
        :key="index"
        class="order-item"
        :class="{ 
          'current': pick.pickNumber === currentPick + 1,
          'past': pick.pickNumber < currentPick + 1,
          'future': pick.pickNumber > currentPick + 1
        }"
      >
        <span class="pick-number">#{{ pick.pickNumber }}</span>
        <span class="team-name">{{ getTeamName(pick.teamId) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getFullPickOrder } from '../utils/draftLogic.js'

const props = defineProps({
  pickOrder: {
    type: Array,
    required: true
  },
  totalPicks: {
    type: Number,
    required: true
  },
  draftType: {
    type: String,
    required: true
  },
  currentPick: {
    type: Number,
    required: true
  },
  teams: {
    type: Array,
    required: true
  }
})

const fullOrder = computed(() => {
  return getFullPickOrder(props.pickOrder, props.totalPicks, props.draftType)
})

const getTeamName = (teamId) => {
  const team = props.teams.find(t => t.id === teamId)
  return team ? team.name : 'Unknown'
}
</script>

<style scoped>
.draft-order {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.draft-order h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

.order-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.5rem;
  max-height: 300px;
  overflow-y: auto;
}

.order-item {
  padding: 0.5rem;
  border-radius: 4px;
  border: 2px solid #ecf0f1;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.order-item.past {
  background: #f8f9fa;
  opacity: 0.7;
}

.order-item.current {
  background: #3498db;
  color: white;
  border-color: #2980b9;
  animation: highlight 1s ease-in-out infinite;
  font-weight: bold;
}

.order-item.future {
  background: white;
}

.pick-number {
  font-size: 0.85rem;
  font-weight: 600;
}

.team-name {
  font-size: 0.75rem;
}

@keyframes highlight {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(52, 152, 219, 0.7);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(52, 152, 219, 0);
  }
}
</style>
