<script setup lang="ts">

// 导入当前播放歌曲信息
import { useAudioPlayer } from '@/hooks/useAudioPlayer'

// 获取播放器状态
const { currentTrack } = useAudioPlayer()

// 从父组件注入的showDrawerMusic状态
import { inject, type Ref } from 'vue'
const showDrawerMusic = inject<Ref<boolean>>('showDrawerMusic')

// 切换歌曲详情抽屉显示状态
const toggleDrawerMusic = () => {
  if (showDrawerMusic) {
    showDrawerMusic.value = !showDrawerMusic.value
  }
}
</script>

<template>
  <!-- 左侧歌曲信息展示区域 -->
  <div class="track-info-container" @click="toggleDrawerMusic">
    <!-- 歌曲封面图片 -->
    <div class="track-cover">
      <img 
        v-if="currentTrack?.cover" 
        :src="currentTrack.cover" 
        :alt="currentTrack?.title || '歌曲封面'"
      />
      <img 
        v-else 
        src="@/assets/default_album.jpg" 
        alt="默认专辑封面"
      />
    </div>
    
    <!-- 歌曲信息区域 -->
    <div class="track-info">
      <div class="track-name">{{ currentTrack?.title || '未播放歌曲' }}</div>
      <div class="track-artist">{{ currentTrack?.artist || '未知艺术家' }}</div>
    </div>
  </div>
</template>

<style scoped>
/* 歌曲信息容器样式 */
.track-info-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0.5rem;
  border-radius: 0.5rem;
  flex: 0 0 auto;
  min-width: 200px;
}

.track-info-container:hover {
  background: rgba(106, 0, 95, 0.05);
  transform: translateY(-1px);
}

/* 歌曲封面样式 */
.track-cover {
  width: 3rem;
  height: 3rem;
  border-radius: 0.5rem;
  overflow: hidden;
  flex-shrink: 0;
}

.track-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 歌曲信息样式 */
.track-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.track-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-artist {
  font-size: 0.75rem;
  color: #666;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>