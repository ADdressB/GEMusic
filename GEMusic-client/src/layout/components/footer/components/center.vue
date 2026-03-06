<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { formatTime } from '@/utils'
import { AudioStore } from '@/stores/modules/audio'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { ElMessage } from 'element-plus'
import { computed } from 'vue'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'

const audioStore = AudioStore()
const favoriteStore = useFavoriteStore()

const {
  isPlaying,
  currentTime,
  duration,
  nextTrack,
  prevTrack,
  togglePlayPause,
  seek,
} = useAudioPlayer()

const isCurrentFavorite = computed(() => {
  const currentTrack = audioStore.currentTrack
  return currentTrack ? favoriteStore.isSongFavorite(currentTrack.id) : false
})

const handleLike = () => {
  const currentTrack = audioStore.currentTrack
  if (!currentTrack) return
  
  favoriteStore.toggleSong(currentTrack)
  if (favoriteStore.isSongFavorite(currentTrack.id)) {
    ElMessage.success('已添加到收藏')
  } else {
    ElMessage.success('已取消收藏')
  }
}
</script>

<template>
  <div class="audio-player-container">
    <div class="control-buttons">
      <button @click="prevTrack" class="control-btn">
        <Icon icon="solar:skip-previous-bold" class="icon-lg" />
      </button>
      <button @click="togglePlayPause" class="control-btn">
        <Icon
          :icon="isPlaying ? 'ic:round-pause-circle' : 'material-symbols:play-circle'"
          class="icon-5xl"
        />
      </button>
      <button @click="nextTrack" class="control-btn">
        <Icon icon="solar:skip-previous-bold" class="icon-lg flip-x" />
      </button>
      <button class="control-btn" @click="handleLike">
        <Icon v-if="!isCurrentFavorite" icon="mdi:cards-heart-outline" class="icon-lg heart-default" />
        <Icon v-else icon="mdi:cards-heart" class="icon-lg heart-purple" />
      </button>
    </div>
    <div class="progress-container">
      <el-slider
        v-model="currentTime"
        :step="1"
        :show-tooltip="false"
        @change="seek"
        :max="duration"
        class="slider-full"
        size="small"
      />
      <span class="time-text">{{ formatTime(currentTime) }}</span>
      <span> / </span>
      <span class="time-text">{{ formatTime(duration) }}</span>
    </div>
  </div>
</template>

<style>
.audio-player-container {
  display: flex;
  align-items: center;
  flex: 1;
}

.control-buttons {
  display: flex;
  align-items: center;
  margin-right: 0.5rem;
}

.control-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.78rem;
  height: 2.78rem;
  padding: 0;
  border-radius: 50%;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.control-btn:hover {
  background-color: rgba(106, 0, 95, 0.1);
  transform: scale(1.05);
}

.icon-lg {
  font-size: 1.125rem;
  color: rgba(106, 0, 95, 0.8);
  transition: all 0.3s ease;
}

.icon-5xl {
  font-size: 3rem;
  color: rgb(106, 0, 95);
  transition: all 0.3s ease;
}

.flip-x {
  transform: scaleX(-1);
}

.heart-default {
  color: rgba(106, 0, 95, 0.6);
}

.heart-purple {
  color: rgb(106, 0, 95);
}

.progress-container {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.slider-full {
  width: 100%;
}

.el-slider__bar {
  background-color: rgb(106, 0, 95) !important;
}

.el-slider__runway {
  background-color: rgba(106, 0, 95, 0.2) !important;
}

.el-slider__button-wrapper {
  display: none !important;
}

.time-text {
  font-size: 0.875rem;
  color: rgba(106, 0, 95, 0.7);
  font-weight: 500;
  min-width: 3.5rem;
  text-align: center;
}
</style>
