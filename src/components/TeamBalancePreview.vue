<template>
  <div class="team-balance">
    <h3>Team Balance</h3>
    <div class="balance-list">
      <div 
        v-for="team in teamBalances" 
        :key="team.id"
        class="balance-item"
        :style="{ '--team-color': getTeamColor(team.id) }"
      >
        <div class="team-info">
          <span class="team-name">{{ team.name }}</span>
          <span class="team-count">{{ team.count }}</span>
        </div>
        <div class="balance-bar">
          <div 
            class="balance-fill" 
            :style="{ width: `${(team.count / maxPlayers) * 100}%` }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  teamBalances: {
    type: Array,
    required: true
  },
  totalPlayers: {
    type: Number,
    required: true
  }
})

const maxPlayers = computed(() => {
  return Math.max(...props.teamBalances.map(t => t.count), 1)
})

const teamColors = [
  '#3498db', '#e74c3c', '#2ecc71', '#f39c12',
  '#9b59b6', '#1abc9c', '#e67e22', '#34495e'
]

const getTeamColor = (teamId) => {
  const index = parseInt(teamId.split('-')[1]) - 1
  return teamColors[index % teamColors.length]
}
</script>

<style scoped>
.team-balance {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.team-balance h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

.balance-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.balance-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.team-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.team-name {
  font-weight: 600;
  color: #2c3e50;
}

.team-count {
  font-weight: bold;
  color: var(--team-color);
  font-size: 1.1rem;
}

.balance-bar {
  height: 8px;
  background: #ecf0f1;
  border-radius: 4px;
  overflow: hidden;
}

.balance-fill {
  height: 100%;
  background: var(--team-color);
  transition: width 0.5s ease;
  border-radius: 4px;
}
</style>
