<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { AudioStore } from '@/stores/modules/audio'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import { formatTime } from '@/utils'
import coverImg from '@/assets/cover.png'
import type { Song, Playlist } from '@/services/musicService'

const router = useRouter()
const favoriteStore = useFavoriteStore()
const audioStore = AudioStore()
const { loadTrack, play } = useAudioPlayer()

const activeView = ref<'songs' | 'playlists' | 'recent'>('songs')

const songs = computed(() => favoriteStore.songs)
const playlists = computed(() => favoriteStore.playlists)
const recentPlayed = computed(() => favoriteStore.recentPlayed)

const handlePlaySong = async (song: Song, songList: Song[], index: number) => {
  audioStore.setTrackList(songList, index)
  await loadTrack()
  play()
}

const handleToggleFavorite = (song: Song) => {
  favoriteStore.toggleSong(song)
}

const isCurrentPlaying = (songId: string) => {
  return audioStore.currentTrack?.id === songId
}

const getSourceIcon = (source: string) => {
  switch (source) {
    case 'netease': return '🎵'
    case 'qq': return '🎶'
    case 'kugou': return '🎤'
    default: return '🎵'
  }
}

const clearRecentPlayed = () => {
  favoriteStore.clearRecentPlayed()
}

onMounted(() => {
  favoriteStore.init()
})
</script>

<template>
  <div class="like-container">
    <div class="like-header">
      <h1 class="page-title">我的收藏</h1>
      <div class="view-tabs">
        <button
          :class="['tab-btn', activeView === 'songs' && 'active']"
          @click="activeView = 'songs'"
        >
          <icon-mdi:music-note /> 歌曲 ({{ songs.length }})
        </button>
        <button
          :class="['tab-btn', activeView === 'playlists' && 'active']"
          @click="activeView = 'playlists'"
        >
          <icon-mdi:playlist-music /> 歌单 ({{ playlists.length }})
        </button>
        <button
          :class="['tab-btn', activeView === 'recent' && 'active']"
          @click="activeView = 'recent'"
        >
          <icon-mdi:history /> 最近播放 ({{ recentPlayed.length }})
        </button>
      </div>
    </div>

    <div class="like-content">
      <div v-if="activeView === 'songs'" class="songs-view">
        <div v-if="songs.length > 0" class="song-list">
          <div
            v-for="(song, index) in songs"
            :key="song.id"
            class="song-item"
            :class="{ 'is-playing': isCurrentPlaying(song.id) }"
            @click="handlePlaySong(song, songs, index)"
          >
            <div class="song-cover">
              <el-image :src="song.cover || coverImg" fit="cover" />
            </div>
            <div class="song-info">
              <div class="song-name">
                {{ song.name }}
                <span class="source-tag">{{ getSourceIcon(song.source) }}</span>
              </div>
              <div class="song-meta">{{ song.artist }} - {{ song.album }}</div>
            </div>
            <div class="song-duration">{{ formatTime(song.duration) }}</div>
            <button class="remove-btn" @click.stop="handleToggleFavorite(song)">
              <icon-mdi:heart />
            </button>
          </div>
        </div>
        <div v-else class="empty-state">
          <icon-mdi:music-note-off class="empty-icon" />
          <p>还没有收藏的歌曲</p>
          <el-button type="primary" @click="router.push('/search')">去搜索歌曲</el-button>
        </div>
      </div>

      <div v-else-if="activeView === 'playlists'" class="playlists-view">
        <div v-if="playlists.length > 0" class="playlist-grid">
          <div
            v-for="playlist in playlists"
            :key="playlist.id"
            class="playlist-card"
            @click="router.push(`/playlist/${playlist.id}`)"
          >
            <div class="playlist-cover">
              <el-image :src="playlist.cover || coverImg" fit="cover" />
            </div>
            <div class="playlist-info">
              <div class="playlist-name">{{ playlist.name }}</div>
              <div class="playlist-count">{{ playlist.trackCount || 0 }} 首歌曲</div>
            </div>
          </div>
        </div>
        <div v-else class="empty-state">
          <icon-mdi:playlist-remove class="empty-icon" />
          <p>还没有收藏的歌单</p>
          <el-button type="primary" @click="router.push('/playlist')">去浏览歌单</el-button>
        </div>
      </div>

      <div v-else-if="activeView === 'recent'" class="recent-view">
        <div class="recent-header" v-if="recentPlayed.length > 0">
          <span>最近播放的 {{ recentPlayed.length }} 首歌曲</span>
          <el-button type="danger" size="small" @click="clearRecentPlayed">清空记录</el-button>
        </div>
        <div v-if="recentPlayed.length > 0" class="song-list">
          <div
            v-for="(song, index) in recentPlayed"
            :key="song.id"
            class="song-item"
            :class="{ 'is-playing': isCurrentPlaying(song.id) }"
            @click="handlePlaySong(song, recentPlayed, index)"
          >
            <div class="song-cover">
              <el-image :src="song.cover || coverImg" fit="cover" />
            </div>
            <div class="song-info">
              <div class="song-name">
                {{ song.name }}
                <span class="source-tag">{{ getSourceIcon(song.source) }}</span>
              </div>
              <div class="song-meta">{{ song.artist }} - {{ song.album }}</div>
            </div>
            <div class="song-duration">{{ formatTime(song.duration) }}</div>
          </div>
        </div>
        <div v-else class="empty-state">
          <icon-mdi:history class="empty-icon" />
          <p>还没有播放记录</p>
          <el-button type="primary" @click="router.push('/')">去发现音乐</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.like-container {
  padding: 24px;
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f5ff 0%, #f0ebf5 50%, #e6e0f2 100%);
}

.like-header {
  max-width: 1200px;
  margin: 0 auto 24px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: rgb(99, 6, 95);
  text-align: center;
  margin-bottom: 24px;
}

.view-tabs {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  border: 2px solid rgb(99, 6, 95);
  background: transparent;
  color: rgb(99, 6, 95);
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: rgba(99, 6, 95, 0.1);
}

.tab-btn.active {
  background: rgb(99, 6, 95);
  color: white;
}

.like-content {
  max-width: 1200px;
  margin: 0 auto;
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
  transition: all 0.2s;
  border: 1px solid #f0ebf5;
}

.song-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 6, 95, 0.1);
  border-color: rgb(99, 6, 95);
}

.song-item.is-playing {
  background: #f3f0ff;
  border-color: rgb(99, 6, 95);
}

.song-cover {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.song-cover .el-image {
  width: 100%;
  height: 100%;
}

.song-info {
  flex: 1;
  min-width: 0;
}

.song-name {
  font-size: 15px;
  font-weight: 600;
  color: #2d3748;
  display: flex;
  align-items: center;
  gap: 8px;
}

.source-tag {
  font-size: 10px;
  opacity: 0.7;
}

.song-meta {
  font-size: 13px;
  color: #718096;
  margin-top: 4px;
}

.song-duration {
  font-size: 13px;
  color: #718096;
  flex-shrink: 0;
}

.remove-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: rgb(99, 6, 95);
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.remove-btn:hover {
  background: rgba(99, 6, 95, 0.1);
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.playlist-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #f0ebf5;
}

.playlist-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(99, 6, 95, 0.15);
  border-color: rgb(99, 6, 95);
}

.playlist-cover {
  aspect-ratio: 1;
  overflow: hidden;
}

.playlist-cover .el-image {
  width: 100%;
  height: 100%;
  transition: transform 0.3s;
}

.playlist-card:hover .playlist-cover .el-image {
  transform: scale(1.1);
}

.playlist-info {
  padding: 12px;
}

.playlist-name {
  font-size: 14px;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.playlist-count {
  font-size: 12px;
  color: #718096;
}

.recent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  color: #666;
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
  margin-bottom: 24px;
}
</style>
