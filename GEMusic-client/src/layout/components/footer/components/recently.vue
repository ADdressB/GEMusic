<script setup lang="ts">
// 导入必要的工具和组件
import { formatTime } from '@/utils'  // 时间格式化工具
import { trackModel } from '@/stores/interface'  // 歌曲数据模型
import { AudioStore } from '@/stores/modules/audio'  // 音频状态管理
import { useAudioPlayer } from '@/hooks/useAudioPlayer'  // 音频播放器自定义hook
import { ref } from 'vue'  // Vue响应式API

// 初始化状态管理
const audio = AudioStore()  // 音频状态实例
const { loadTrack, play, audioElement } = useAudioPlayer()  // 从hook中解构方法

// 鼠标悬停索引，用于显示删除按钮
const mouseOverIndex = ref(-1) 

/**
 * 播放指定歌曲
 * @param {trackModel} song - 要播放的歌曲对象
 */
const playMusic = async (song: trackModel) => {
  const allTracks = audio.trackList
  const selectedIndex = allTracks.findIndex(track => track.id === song.id)
  if (selectedIndex === -1) {
    audio.setAudioStore('trackList', [...allTracks, song])
    audio.setAudioStore('currentSongIndex', allTracks.length)
  } else {
    audio.setAudioStore('currentSongIndex', selectedIndex)
  }
  await loadTrack()
  play()
}


/**
 * 获取歌曲时长
 */
const getTrackDuration = (song: trackModel) => {
  // 直接返回歌曲的duration字段
  return song.duration
}

/**
 * 清空播放列表
 * 1. 清空歌曲列表数据
 * 2. 重置音频元素源
 */
const handleClearAll = () => {
  audio.setAudioStore('trackList', []) // 清空播放列表
  if (audioElement.value) {
    audioElement.value.src = '' // 重置音频源
  }
}
</script>
<template>
  <!-- 播放列表弹出框组件 -->
  <el-popover :width="450" trigger="click" placement="top-end" popper-class="custom-popover">
    <!-- 触发按钮模板 -->
    <template #reference>
      <div class="reference-container">
        <button class="playlist-button">
          <icon-ri-play-list-2-fill class="icon-full" />
        </button>
      </div>
    </template>
    <!-- 弹出框内容 -->
    <div class="popover-content">
      <!-- 弹出框头部 -->
      <div class="popover-header">
        <span class="playlist-text">播放列表</span>
        <button class="clear-button" @click="handleClearAll">
          <icon-material-symbols:delete-outline-rounded class="clear-icon" />
        </button>
      </div>
      <!-- 歌曲列表容器 -->
      <div class="tracks-container">
        <el-scrollbar class="tracks-scrollbar">
          <!-- 遍历播放列表中的歌曲 -->
          <div v-for="(item, index) in audio.trackList" :key="index" @click="playMusic(item)"
            @mouseover="mouseOverIndex = index" @mouseleave="mouseOverIndex = -1"
            class="track-item"
            :class="audio.currentSongIndex == index ? 'track-item-active' : ''">
            <!-- 歌曲封面 -->
            <div class="track-image-container">
              <img :src="item.cover" alt="" />
              <div class="play-overlay">
                <icon-tabler:player-play-filled class="play-icon" />
              </div>
            </div>
            <!-- 歌曲信息 -->
            <div class="track-info">
              <div class="track-title">{{ item.title }}</div>
              <div class="track-artist">{{ item.artist }}</div>
            </div>
            <!-- 歌曲时长 -->
            <div class="track-duration">
              {{ formatTime(getTrackDuration(item)) }}
            </div>
            <!-- 删除按钮（鼠标悬停时显示） -->
            <el-button v-show="mouseOverIndex == index" type="primary" text circle @click.stop="audio.deleteTrack(item.id)">
              <icon-material-symbols:delete-outline-rounded class="delete-icon" />
            </el-button>
          </div>
        </el-scrollbar>
      </div>
    </div>
  </el-popover>
</template>

<style>
/* 自定义弹出框样式 */
.custom-popover {
  border-radius: 0.5rem !important;
  padding: 0 !important;
  box-shadow: 0 8px 32px rgba(168, 85, 247, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.18) !important;
}

/* 触发按钮容器 */
.reference-container {
  display: flex;
  align-items: center;
}

/* 播放列表按钮 */
.playlist-button {
  padding: 0.5rem;
  border-radius: 50%; /* 改为圆形，模仿播放模式按钮 */
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: 2.78rem; /* 固定宽度，确保按钮大小一致 */
  height: 2.78rem; /* 固定高度，确保按钮大小一致 */
  border: none;
  background: transparent; /* 透明背景 */
  cursor: pointer;
  color: rgb(136, 50, 126); /* 非悬停时显示为rgb(136, 50, 126)色 */
}

/* 播放列表按钮悬停效果 */
.playlist-button:hover {
  background-color: rgba(106, 0, 95, 0.1); /* 悬停背景色 */
  transform: scale(1.05); /* 轻微放大 */
  color: white; /* 悬停时显示为白色 */
}

/* 填充整个按钮的图标 */
.icon-full {
  width: 100%;
  height: 100%;
}

/* 弹出框内容样式 */
.popover-content {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(74, 222, 128, 0.1) 100%);
  backdrop-filter: blur(10px);
  border-radius: 0.5rem;
  padding: 0.5rem;
}

/* 弹出框头部 */
.popover-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

/* 播放列表标题文本 */
.playlist-text {
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(106, 0, 95); /* 修改为指定的紫色 */
}

/* 清空按钮 */
.clear-button {
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.1);
}

/* 清空按钮悬停效果 */
.clear-button:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

/* 清空图标 */
.clear-icon {
  font-size: 0.875rem;
  color: #718096;
}

/* 歌曲列表容器 */
.tracks-container {
  display: flex;
  flex-direction: column;
}

/* 滚动条样式 */
.tracks-scrollbar {
  height: 24rem;
}

/* 单首歌曲项 */
.track-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  margin: 0.25rem 0;
  border-radius: 0.5rem;
  transition: all 0.3s ease;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.05);
}

/* 歌曲项悬停效果 */
.track-item:hover {
  background: rgba(106, 0, 95, 0.2); /* 纯紫色悬停背景 */
  transform: translateX(4px);
}

/* 当前播放歌曲高亮 */
.track-item-active {
  background: rgba(106, 0, 95, 0.3); /* 纯紫色高亮背景 */
  border-left: 3px solid #6a005f; /* 纯紫色边框 */
}

/* 歌曲封面容器 */
.track-image-container {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  overflow: hidden;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.track-image-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 播放覆盖层 */
.play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: all 0.3s ease;
  z-index: 10;
  background: radial-gradient(circle, rgba(168, 85, 247, 0.8) 0%, rgba(74, 222, 128, 0.8) 100%);
}

/* 歌曲项悬停时显示播放图标 */
.track-item:hover .play-overlay {
  opacity: 1;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 0.25rem;
}

/* 播放图标 */
.play-icon {
  font-size: 1.125rem;
}

/* 歌曲信息容器 */
.track-info {
  flex: 1;
}

/* 歌曲标题 */
.track-title {
  font-size: 0.875rem;
  color: #6a005f; /* 纯紫色标题 */
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}

/* 歌曲艺术家 */
.track-artist {
  font-size: 0.75rem;
  color: #4a5568; /* 深灰色艺术家名，在白色背景下清晰可见 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}

/* 歌曲时长 */
.track-duration {
  font-size: 0.75rem;
  color: #6a005f; /* 纯紫色时长 */
  margin-right: 0.5rem;
}

/* 删除图标 */
.delete-icon {
  font-size: 1.125rem;
  color: #718096;
}
</style>
