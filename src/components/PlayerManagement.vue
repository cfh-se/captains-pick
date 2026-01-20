<template>
  <div class="player-management">
    <div class="add-player-form">
      <h3>Add Player</h3>
      <div class="form-group">
        <label>Name</label>
        <input v-model="newPlayer.name" type="text" placeholder="Player name" />
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Handicap (optional)</label>
          <input v-model.number="newPlayer.handicap" type="number" placeholder="e.g. 12" />
        </div>
        <div class="form-group">
          <label>Last Tournament Ranking (optional)</label>
          <input v-model="newPlayer.lastRanking" type="text" placeholder="e.g. 3rd" />
        </div>
      </div>
      <div class="form-group">
        <label>Image (optional)</label>
        <input type="file" accept="image/*" @change="handleImageUpload" />
        <div v-if="imagePreview" class="image-preview">
          <img :src="imagePreview" alt="Preview" />
          <button @click="clearImage" class="clear-btn">Clear</button>
        </div>
      </div>
      <button @click="addPlayer" class="btn btn-primary" :disabled="!newPlayer.name">
        Add Player
      </button>
    </div>

    <div class="players-list">
      <h3>Players ({{ players.length }})</h3>
      <div v-if="players.length === 0" class="empty-state">
        No players added yet. Add players to get started.
      </div>
      <div v-else class="players-grid">
        <div v-for="player in players" :key="player.id" class="player-item">
          <PlayerCard :player="player" :is-available="true" />
          <button @click="removePlayer(player.id)" class="btn btn-danger btn-small">
            Remove
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDraftStore } from '../stores/draftStore.js'
import PlayerCard from './PlayerCard.vue'

const store = useDraftStore()
const players = computed(() => store.players)

const newPlayer = ref({
  name: '',
  handicap: null,
  lastRanking: '',
  image: null
})

const imagePreview = ref(null)

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
      newPlayer.value.image = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const clearImage = () => {
  imagePreview.value = null
  newPlayer.value.image = null
}

const addPlayer = () => {
  if (newPlayer.value.name.trim()) {
    store.addPlayer({
      name: newPlayer.value.name.trim(),
      handicap: newPlayer.value.handicap,
      lastRanking: newPlayer.value.lastRanking || null,
      image: newPlayer.value.image
    })
    
    // Reset form
    newPlayer.value = {
      name: '',
      handicap: null,
      lastRanking: '',
      image: null
    }
    imagePreview.value = null
  }
}

const removePlayer = (playerId) => {
  if (confirm('Are you sure you want to remove this player?')) {
    store.removePlayer(playerId)
  }
}
</script>

<style scoped>
.player-management {
  padding: 0.5rem;
}

.add-player-form {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.add-player-form h3 {
  margin: 0 0 0.75rem 0;
  font-size: 1rem;
}

.form-group {
  margin-bottom: 0.75rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
}

input[type="text"],
input[type="number"],
input[type="file"] {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.image-preview {
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.image-preview img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.clear-btn {
  padding: 0.5rem 1rem;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.players-list h3 {
  margin-bottom: 0.75rem;
  color: #2c3e50;
  font-size: 1rem;
}

.empty-state {
  text-align: center;
  padding: 1rem;
  color: #7f8c8d;
  background: white;
  border-radius: 8px;
  font-size: 0.9rem;
}

.players-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 1rem;
}

.player-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2980b9;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-danger:hover {
  background: #c0392b;
}

.btn-small {
  padding: 0.4rem 0.75rem;
  font-size: 0.85rem;
}
</style>
