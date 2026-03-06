<script setup lang="ts">
import { ref, watch } from 'vue'
import { searchSongs, type Song } from '@/api/music'
import { AudioStore } from '@/stores/modules/audio'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import { ElNotification } from 'element-plus'
import { formatTime } from '@/utils'
import coverImg from '@/assets/cover.png'

const router = useRouter()
const audioStore = AudioStore()
const favoriteStore = useFavoriteStore()
const { loadTrack, play } = useAudioPlayer()

const searchKeyword = ref('')
const searchResults = ref<Song[]>([])
const loading = ref(false)
const currentSource = ref<'all' | 'netease' | 'qq' | 'kugou'>('all')

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    ElNotification({
      type: 'warning',
      message: '请输入搜索关键词',
      duration: 2000,
    })
    return
  }

  loading.value = true
  try {
    const result = await searchSongs(searchKeyword.value, 30)
    if (result.code === 0 && result.data) {
      searchResults.value = result.data
    } else {
      ElNotification({
        type: 'error',
        message: '搜索失败，请重试',
        duration: 2000,
      })
    }
  } catch (error) {
    ElNotification({
      type: 'error',
      message: '搜索出错',
      duration: 2000,
    })
  } finally {
    loading.value = false
  }
}

const handlePlaySong = async (song: Song, index: number) => {
  audioStore.setTrackList(searchResults.value, index)
  await loadTrack()
  play()
}

const handleToggleFavorite = (song: Song) => {
  favoriteStore.toggleSong(song)
}

const isFavorite = (songId: string) => {
  return favoriteStore.isSongFavorite(songId)
}

const isCurrentPlaying = (songId: string) => {
  const currentTrack = audioStore.currentTrack
  return currentTrack.id === songId
}

const getSourceIcon = (source: string) => {
  switch (source) {
    case 'netease':
      return '🎵'
    case 'qq':
      return '🎶'
    case 'kugou':
      return '🎤'
    default:
      return '🎵'
  }
}

const getSourceName = (source: string) => {
  switch (source) {
    case 'netease':
      return '网易云'
    case 'qq':
      return 'QQ音乐'
    case 'kugou':
      return '酷狗'
    default:
      return '未知'
  }
}

watch(searchKeyword, (newVal) => {
  if (!newVal) {
    searchResults.value = []
  }
})
</script>

<template>
  <div class="search-container">
    <div class="search-header">
      <h1 class="page-title">搜索音乐</h1>
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索歌曲、歌手、专辑..."
          size="large"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <icon-mdi:magnify />
          </template>
        </el-input>
        <el-button type="primary" size="large" @click="handleSearch" :loading="loading">
          搜索
        </el-button>
      </div>
    </div>

    <div class="search-results" v-if="searchResults.length > 0">
      <div class="results-header">
        <span class="results-count">找到 {{ searchResults.length }} 首歌曲</span>
      </div>
      
      <div class="song-list">
        <div
          v-for="(song, index) in searchResults"
          :key="song.id"
          class="song-item"
          :class="{ 'song-item--current': isCurrentPlaying(song.id) }"
          @click="handlePlaySong(song, index)"
        >
          <div class="song-cover">
            <el-image :src="song.cover || coverImg" fit="cover" />
            <div class="play-overlay">
              <icon-mdi:play-circle />
            </div>
          </div>
          
          <div class="song-info">
            <div class="song-name">
              {{ song.name }}
              <span class="source-badge">{{ getSourceIcon(song.source) }} {{ getSourceName(song.source) }}</span>
            </div>
            <div class="song-meta">
              <span class="artist">{{ song.artist }}</span>
              <span class="separator">-</span>
              <span class="album">{{ song.album }}</span>
            </div>
          </div>
          
          <div class="song-duration">
            {{ formatTime(song.duration) }}
          </div>
          
          <div class="song-actions">
            <el-button
              :type="isFavorite(song.id) ? 'danger' : 'default'"
              :icon="isFavorite(song.id) ? 'heart-filled' : 'heart'"
              circle
              size="small"
              @click.stop="handleToggleFavorite(song)"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="empty-state" v-else-if="!loading">
      <icon-mdi:music-note class="empty-icon" />
      <p>输入关键词搜索音乐</p>
      <p class="hint">支持网易云、QQ音乐、酷狗多源搜索</p>
    </div>
  </div>
</template>

<style scoped>
.search-container {
  padding: 24px;
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f5ff 0%, #f0ebf5 50%, #e6e0f2 100%);
}

.search-header {
  max-width: 800px;
  margin: 0 auto 32px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: rgb(99, 6, 95);
  text-align: center;
  margin-bottom: 24px;
}

.search-box {
  display: flex;
  gap: 12px;
}

.search-box .el-input {
  flex: 1;
}

.search-results {
  max-width: 1000px;
  margin: 0 auto;
}

.results-header {
  margin-bottom: 16px;
}

.results-count {
  color: #666;
  font-size: 14px;
}

.song-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.song-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #f0ebf5;
}

.song-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 6, 95, 0.1);
  border-color: rgb(99, 6, 95);
}

.song-item--current {
  background: #f3f0ff;
  border-color: rgb(99, 6, 95);
}

.song-cover {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
}

.song-cover .el-image {
  width: 100%;
  height: 100%;
}

.play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(99, 6, 95, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
  font-size: 24px;
  color: white;
}

.song-item:hover .play-overlay {
  opacity: 1;
}

.song-info {
  flex: 1;
  min-width: 0;
}

.song-name {
  font-size: 15px;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.source-badge {
  font-size: 11px;
  padding: 2px 6px;
  background: #f0ebf5;
  border-radius: 4px;
  color: #666;
  font-weight: normal;
}

.song-meta {
  font-size: 13px;
  color: #718096;
}

.separator {
  margin: 0 8px;
}

.song-duration {
  color: #718096;
  font-size: 13px;
  font-weight: 500;
}

.song-actions {
  display: flex;
  gap: 8px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 80px;
  color: #d4c5e8;
  margin-bottom: 16px;
}

.empty-state p {
  color: #666;
  margin-bottom: 8px;
}

.empty-state .hint {
  font-size: 14px;
  color: #999;
}
</style>
