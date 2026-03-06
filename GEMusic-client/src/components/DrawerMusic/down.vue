<script setup lang="ts">
import { formatTime } from '@/utils'
import { Icon } from '@iconify/vue'
import { ref, inject, watch, type Ref, computed } from 'vue'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import Recently from '../../layout/components/footer/components/recently.vue'

const {
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  nextTrack,
  prevTrack,
  togglePlayPause,
  seek,
  setPlayMode,
} = useAudioPlayer()

const localCurrentTime = ref(0)

watch(currentTime, (newVal) => {
  localCurrentTime.value = newVal
})

const handleSeek = (val: number) => {
  seek(val)
}

interface SongDetail {
  coverUrl: string
  lyric: string
}

const songDetail = inject<Ref<SongDetail | null>>('songDetail')

const playModes = {
  order: {
    icon: 'ri:order-play-line',
    next: 'shuffle',
    tooltip: '顺序播放'
  },
  shuffle: {
    icon: 'ri:shuffle-line',
    next: 'loop',
    tooltip: '随机播放'
  },
  loop: {
    icon: 'ri:repeat-2-line',
    next: 'single',
    tooltip: '列表循环'
  },
  single: {
    icon: 'ri:repeat-one-line',
    next: 'order',
    tooltip: '单曲循环'
  }
}

const currentMode = ref('order')

const togglePlayMode = () => {
  const nextMode = playModes[currentMode.value].next
  currentMode.value = nextMode
  setPlayMode(nextMode)
}

const displayTitle = computed(() => currentTrack.value?.name || currentTrack.value?.title || '未知歌曲')
const displayArtist = computed(() => currentTrack.value?.artist || '未知歌手')
const displayCover = computed(() => songDetail?.value?.coverUrl || currentTrack.value?.cover || '')
</script>

<template>
  <div class="player-container">
    <div class="player-content">
      <div class="song-info">
        <h2 class="song-title">{{ displayTitle }}</h2>
        <p class="song-artist">{{ displayArtist }}</p>
      </div>
      
      <div class="progress-container">
        <div class="progress-wrapper">
          <span class="time-display">{{ formatTime(currentTime) }}</span>
          <el-slider v-model="localCurrentTime" :show-tooltip="false" @change="handleSeek" :max="duration" class="slider-flex"
            size="small" />
          <span class="time-display">{{ formatTime(duration) }}</span>
        </div>
      </div>
      
      <div class="controls-container">
        <el-tooltip :content="playModes[currentMode].tooltip" placement="top" effect="dark">
          <el-button class="btn-icon" @click.stop="togglePlayMode">
            <Icon :icon="playModes[currentMode].icon" class="icon-2xl" />
          </el-button>
        </el-tooltip>
        <el-button class="btn-icon" @click.stop="prevTrack">
          <Icon icon="ic:round-skip-previous" class="icon-2xl" />
        </el-button>
        <el-button class="btn-icon btn-play" @click.stop="togglePlayPause">
          <Icon
            :icon="isPlaying ? 'ic:round-pause-circle' : 'material-symbols:play-circle'"
            class="icon-2xl"
          />
        </el-button>
        <el-button class="btn-icon" @click.stop="nextTrack">
          <Icon icon="ic:round-skip-next" class="icon-2xl" />
        </el-button>
        <el-button class="btn-icon" @click.stop>
          <Recently />
        </el-button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
:root {
  --primary-color: #7851a9;
  --primary-hover: #8a6bb8;
  --primary-light: rgba(120, 81, 169, 0.1);
  --primary-shadow: rgba(120, 81, 169, 0.15);
  --primary-shadow-dark: rgba(120, 81, 169, 0.3);
}

.player-container {
  width: 100%;
  min-height: 250px;
  height: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(120, 81, 169, 0.1);
  box-shadow: 0 15px 35px rgba(120, 81, 169, 0.08);
  padding: 20px;
  box-sizing: border-box;
}

.player-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  width: 100%;
  max-width: 500px;
}

.song-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
  width: 100%;
}

.song-title {
  font-weight: 700;
  font-size: 1.5rem;
  color: #4a3b76;
  margin: 0;
  line-height: 1.2;
  word-wrap: break-word;
}

.song-artist {
  font-size: 1rem;
  color: #7851a9;
  margin: 0;
  font-weight: 500;
}

.progress-container {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 400px;
}

.time-display {
  font-size: 0.9rem;
  width: 45px;
  color: #6b7280;
  text-align: center;
  font-weight: 500;
  flex-shrink: 0;
}

.slider-flex {
  flex: 1;
}

:deep(.el-slider__bar) {
  background-color: var(--primary-color);
  height: 6px;
}

:deep(.el-slider__button) {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  width: 16px;
  height: 16px;

  &:hover {
    box-shadow: 0 0 0 8px var(--primary-shadow);
  }
}

:deep(.el-slider__rail) {
  background-color: var(--primary-light);
  height: 6px;
}

.controls-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  width: 100%;
  max-width: 400px;
}

.btn-icon {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 6px;
  color: rgb(136, 50, 126);
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: auto;
  min-height: auto;

  &:hover {
    background: rgba(136, 50, 126, 0.1);
    border-radius: 8px;
    transform: scale(1.1);
    box-shadow: 0 4px 12px rgba(136, 50, 126, 0.2);
    color: rgb(136, 50, 126);
  }

  &.btn-play {
    padding: 8px;
    
    &:hover {
      background: rgba(136, 50, 126, 0.15);
      transform: scale(1.15);
      color: rgb(136, 50, 126);
    }
  }
}

.icon-2xl {
  font-size: 1.4rem;
}

.play-button {
  font-size: 2rem;
  color: var(--primary-color);
  transition: all 0.3s ease;
}

@media (max-width: 768px) {
  .player-container {
    padding: 20px;
  }
  
  .player-content {
    gap: 20px;
  }
  
  .song-title {
    font-size: 1.5rem;
  }

  .song-artist {
    font-size: 1rem;
  }

  .progress-wrapper {
    gap: 10px;
  }

  .controls-container {
    gap: 15px;
  }

  .btn-icon {
    padding: 6px;
    
    &.btn-play {
      padding: 8px;
    }
  }

  .play-button {
    font-size: 2rem;
  }

  .icon-2xl {
    font-size: 1.4rem;
  }
}

@media (max-height: 600px) {
  .player-content {
    gap: 15px;
  }

  .song-title {
    font-size: 1.4rem;
  }

  .song-artist {
    font-size: 0.9rem;
  }
  
  .play-button {
    font-size: 1.8rem;
  }
}
</style>
