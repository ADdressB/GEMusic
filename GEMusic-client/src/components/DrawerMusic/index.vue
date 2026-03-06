<script setup lang="ts">
import Downner from './down.vue'
import LyricDisplay from './LyricDisplay.vue'
import { ref, provide, watch, computed } from 'vue'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import { musicService } from '@/services/musicService'
import vinylImg from '@/assets/vinyl.png'

const showDrawer = defineModel<boolean>()
const { currentTrack, isPlaying } = useAudioPlayer()

const coverUrl = ref<string>('')
const lyric = ref<string>('')

const songDetail = computed(() => ({
  coverUrl: coverUrl.value || currentTrack.value?.cover || '',
  lyric: lyric.value
}))

watch(() => currentTrack.value?.id, async (newId) => {
  if (newId && currentTrack.value) {
    try {
      const song = currentTrack.value
      coverUrl.value = song.cover || ''
      
      if (song.source && song.id) {
        const lyricText = await musicService.getLyric(song.source, song.id)
        lyric.value = lyricText || ''
      }
    } catch (error) {
      console.error('获取歌曲详情失败:', error)
    }
  }
}, { immediate: true })

provide('songDetail', songDetail)
provide('lyric', lyric)

const handleClose = () => {
  showDrawer.value = false
}
</script>

<template>
  <div v-show="showDrawer" class="fullscreen-overlay" @click="handleClose">
    <div class="fullscreen-content" @click.stop>
      <div class="close-button-container">
        <el-button text circle @click="handleClose" class="close-button">
          <icon-uiw:down />
        </el-button>
      </div>
      
      <main class="fullscreen-main">
        <div class="content-wrapper">
          <div class="left-panel">
            <div class="album-container">
              <div :class="isPlaying ? 'is-playing' : ''">
                <div class="album">
                  <div class="album-art" :style="{
                    backgroundImage: `url(${songDetail.coverUrl})`
                  }"></div>
                  <div class="vinyl" :style="{
                    animationPlayState: isPlaying ? 'running' : 'paused',
                    backgroundImage: `url(${vinylImg}), url(${songDetail.coverUrl})`
                  }"></div>
                </div>
              </div>
            </div>
            
            <div class="control-section">
              <Downner />
            </div>
          </div>
          
          <div class="right-panel">
            <div class="lyric-section">
              <LyricDisplay />
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.fullscreen-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #f8f4ff 0%, #f0e8ff 100%);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  animation: slideIn 0.3s ease-out;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    z-index: -1;
  }
}

.fullscreen-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  position: relative;
  z-index: 1;
  overflow: hidden;
}

.close-button-container {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
}

.close-button {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(120, 81, 169, 0.1);
  border: 2px solid rgba(120, 81, 169, 0.2);
  color: #7851a9;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(120, 81, 169, 0.15);
    border-color: rgba(120, 81, 169, 0.4);
    transform: scale(1.05);
    box-shadow: 0 8px 25px rgba(120, 81, 169, 0.2);
    border-radius: 50%;
  }
}

.fullscreen-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-top: 0;
}

.content-wrapper {
  display: flex;
  height: 100%;
  gap: 30px;
  overflow: hidden;
}

.left-panel {
  flex: 0 0 45%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 0;
  gap: 30px;
}

.album-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  flex: 1;
}

.album {
  box-shadow: 0 25px 50px rgba(120, 81, 169, 0.2);
  height: 400px;
  width: 400px;
  position: relative;
  z-index: 10;
  border-radius: 24px;
  overflow: hidden;
  border: 4px solid rgba(255, 255, 255, 0.95);
  transition: all 0.3s ease;
  cursor: pointer;
}

.control-section {
  width: 400px;
  display: flex;
  justify-content: center;
}

.album:hover {
    transform: scale(1.15);
    box-shadow: 0 25px 50px rgba(120, 81, 169, 0.3);
    animation: shake 0.5s ease-in-out;
  }

@keyframes shake {
  0%, 100% {
    transform: scale(1.15) rotate(0deg);
  }
  25% {
    transform: scale(1.15) rotate(-2deg);
  }
  50% {
    transform: scale(1.15) rotate(2deg);
  }
  75% {
    transform: scale(1.15) rotate(-1deg);
  }
}

.album-art {
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  height: 100%;
  width: 100%;
  position: relative;
  z-index: 10;
}

.vinyl {
  animation: spin 2s linear infinite;
  animation-play-state: paused;
  transition: all 500ms;
  background-position: center, center;
  background-size: cover, 40% auto;
  background-repeat: no-repeat;
  border-radius: 100%;
  box-shadow: 0 0 15px rgba(120, 81, 169, 0.4);
  height: 380px;
  left: 5%;
  position: absolute;
  top: 10px;
  width: 380px;
  z-index: 5;
  will-change: transform, left;
}

.is-playing .vinyl {
  animation-play-state: running;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.lyric-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 500px;
  overflow: hidden;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(120, 81, 169, 0.1);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1024px) {
  .content-wrapper {
    gap: 20px;
  }
  
  .album {
    height: 350px;
    width: 350px;
  }
  
  .vinyl {
    height: 330px;
    width: 330px;
  }
}

@media (max-width: 768px) {
  .fullscreen-content {
    padding: 15px;
  }
  
  .close-button {
    top: 15px;
    right: 15px;
    width: 40px;
    height: 40px;
    font-size: 20px;
  }
  
  .fullscreen-main {
    margin-top: 50px;
  }
  
  .content-wrapper {
    flex-direction: column;
    gap: 20px;
  }
  
  .left-panel {
    flex: 0 0 auto;
    gap: 20px;
  }
  
  .album {
    height: 280px;
    width: 280px;
  }
  
  .vinyl {
    height: 260px;
    width: 260px;
  }
  
  .lyric-section {
    min-height: 300px;
  }
}

@media (max-height: 700px) {
  .album {
    height: 300px;
    width: 300px;
  }
  
  .vinyl {
    height: 280px;
    width: 280px;
  }
  
  .control-section {
    min-height: 250px;
  }
}
</style>
