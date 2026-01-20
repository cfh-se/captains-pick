<template>
  <div class="draft-settings">
    <div class="settings-form">
      <div class="form-group">
        <label>Selection Time (seconds)</label>
        <input 
          v-model.number="settings.selectionTime" 
          type="number" 
          min="10" 
          max="300"
          @input="saveSettings"
        />
        <small>Time each captain has to make a pick</small>
      </div>

      <div class="form-group">
        <label>Pre-Draft Countdown (seconds)</label>
        <input 
          v-model.number="settings.countdownDuration" 
          type="number" 
          min="3" 
          max="60"
          @input="saveSettings"
        />
        <small>Countdown before draft starts</small>
      </div>

      <div class="form-group">
        <label>Draft Order</label>
        <select v-model="settings.draftOrder" @change="saveSettings">
          <option value="random">Random</option>
          <option value="manual">Manual (Team order)</option>
        </select>
        <small>How to determine pick order</small>
      </div>

      <div class="form-group">
        <label>Draft Type</label>
        <select v-model="settings.draftType" @change="saveSettings">
          <option value="snake">Snake Draft</option>
          <option value="linear">Linear Draft</option>
        </select>
        <small>Snake: order reverses each round. Linear: same order every round.</small>
      </div>

      <div class="settings-summary">
        <h3>Summary</h3>
        <ul>
          <li>Each captain has <strong>{{ settings.selectionTime }} seconds</strong> per pick</li>
          <li>Countdown of <strong>{{ settings.countdownDuration }} seconds</strong> before draft starts</li>
          <li>Draft order: <strong>{{ settings.draftOrder === 'random' ? 'Random' : 'Manual' }}</strong></li>
          <li>Draft type: <strong>{{ settings.draftType === 'snake' ? 'Snake Draft' : 'Linear Draft' }}</strong></li>
        </ul>
      </div>

      <button 
        @click="startDraft" 
        class="btn btn-primary btn-large"
        :disabled="!canStartDraft"
      >
        Start Draft
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useDraftStore } from '../stores/draftStore.js'

const store = useDraftStore()

const settings = ref({
  selectionTime: store.draftSettings.selectionTime,
  countdownDuration: store.draftSettings.countdownDuration,
  draftOrder: store.draftSettings.draftOrder,
  draftType: store.draftSettings.draftType
})

const canStartDraft = computed(() => {
  return store.players.length > 0 && 
         store.teams.length === 2 && 
         store.teams.every(t => t.name.trim() !== '' && t.captainId)
})

const saveSettings = () => {
  store.setDraftSettings(settings.value)
}

const startDraft = () => {
  if (store.initializeDraft()) {
    store.$patch({ draftState: { ...store.draftState, status: 'countdown' } })
    // Emit event to parent to show countdown
    emit('start-countdown')
  }
}

const emit = defineEmits(['start-countdown'])
</script>

<style scoped>
.draft-settings {
  padding: 0.5rem;
}

.settings-form {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-width: 600px;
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

input[type="number"],
select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

small {
  display: block;
  margin-top: 0.25rem;
  color: #7f8c8d;
  font-size: 0.85rem;
}

.settings-summary {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 0.75rem;
  margin: 1rem 0;
}

.settings-summary h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 0.95rem;
}

.settings-summary ul {
  margin: 0;
  padding-left: 1.25rem;
}

.settings-summary li {
  margin: 0.25rem 0;
  color: #34495e;
  font-size: 0.9rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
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

.btn-large {
  width: 100%;
  padding: 0.75rem;
  font-size: 1rem;
  font-weight: bold;
}
</style>
