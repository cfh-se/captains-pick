<template>
  <div class="countdown-timer" :class="{ urgent: timeLeft <= 10, pulsing: timeLeft <= 10 }">
    <div class="timer-display">
      <span class="time-value">{{ formattedTime }}</span>
    </div>
    <div v-if="label" class="timer-label">{{ label }}</div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'

const props = defineProps({
  timeLeft: {
    type: Number,
    required: true
  },
  label: {
    type: String,
    default: ''
  }
})

const formattedTime = computed(() => {
  const minutes = Math.floor(props.timeLeft / 60)
  const seconds = props.timeLeft % 60
  if (minutes > 0) {
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }
  return seconds.toString()
})
</script>

<style scoped>
.countdown-timer {
  text-align: center;
  transition: all 0.3s ease;
}

.timer-display {
  font-size: 2rem;
  font-weight: bold;
  color: #2c3e50;
  transition: all 0.3s ease;
}

.countdown-timer.urgent .timer-display {
  color: #e74c3c;
}

.timer-label {
  font-size: 0.85rem;
  color: #7f8c8d;
  margin-top: 0.25rem;
}

.countdown-timer.pulsing .timer-display {
  animation: pulse 1s ease-in-out infinite;
}

.countdown-timer.urgent .timer-display {
  color: #e74c3c;
  animation: urgent-pulse 0.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes urgent-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}
</style>
