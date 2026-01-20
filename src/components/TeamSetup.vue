<template>
  <div class="team-setup">
    <div class="teams-list">
      <div v-for="(team, index) in teams" :key="team.id" class="team-item">
        <div class="form-group">
          <label>Team {{ index + 1 }} Name</label>
          <input 
            v-model="team.name" 
            type="text" 
            :placeholder="`Team ${index + 1}`"
            @input="saveTeams"
          />
        </div>
        <div class="form-group">
          <label>Captain</label>
          <select 
            v-model="team.captainId" 
            @change="saveTeams"
            class="captain-select"
          >
            <option value="">Select a captain...</option>
            <option 
              v-for="player in availablePlayersForTeam(team.id)" 
              :key="player.id"
              :value="player.id"
            >
              {{ player.name }}
            </option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useDraftStore } from '../stores/draftStore.js'

const store = useDraftStore()

// Always ensure exactly 2 teams
const initializeTeams = () => {
  const existingTeams = store.teams.map(team => ({
    ...team,
    captainId: team.captainId || team.captain || '' // Support both old (captain name) and new (captainId) format
  }))
  
  // Ensure we have exactly 2 teams
  while (existingTeams.length < 2) {
    existingTeams.push({
      id: `team-${existingTeams.length + 1}`,
      name: `Team ${existingTeams.length + 1}`,
      captainId: '',
      players: []
    })
  }
  
  // If more than 2, keep only first 2
  return existingTeams.slice(0, 2)
}

const teams = ref(initializeTeams())

const players = computed(() => store.players)

function availablePlayersForTeam(teamId) {
  // Return all players, excluding those already selected as captains by other teams
  const otherTeamCaptainIds = teams.value
    .filter(t => t.id !== teamId && t.captainId)
    .map(t => t.captainId)
  
  return players.value.filter(p => !otherTeamCaptainIds.includes(p.id))
}

// No updateTeams needed - always exactly 2 teams

function saveTeams() {
  // Convert to format expected by store (captainId instead of captain)
  const teamsData = teams.value.map(team => ({
    id: team.id,
    name: team.name,
    captainId: team.captainId || '',
    players: team.players || []
  }))
  store.configureTeams(teamsData)
}
</script>

<style scoped>
.team-setup {
  padding: 0.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
}

input[type="text"],
input[type="number"],
select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.captain-select {
  background: white;
}

.teams-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.team-item {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
