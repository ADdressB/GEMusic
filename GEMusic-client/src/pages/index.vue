<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getRecommendedSongs, getRecommendedPlaylists, type Song, type Playlist } from '@/api/music'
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

const recommendedPlaylist = ref<Playlist[]>([])
const recommendedSongList = ref<Song[]>([])
const loading = ref(false)

const getRecommendedData = async () => {
  loading.value = true
  try {
    const [playlistResult, songResult] = await Promise.all([
      getRecommendedPlaylists(10),
      getRecommendedSongs(20),
    ])

    if (playlistResult.code === 0 && playlistResult.data) {
      recommendedPlaylist.value = playlistResult.data
    }

    if (songResult.code === 0 && songResult.data) {
      recommendedSongList.value = songResult.data.sort(() => Math.random() - 0.5)
    }
  } catch (error) {
    ElNotification({
      type: 'error',
      message: '获取推荐数据失败',
      duration: 2000,
    })
  } finally {
    loading.value = false
  }
}

const handleRefreshSongs = async () => {
  const result = await getRecommendedSongs(20)
  if (result.code === 0 && result.data) {
    recommendedSongList.value = result.data.sort(() => Math.random() - 0.5)
    ElNotification({
      type: 'success',
      message: '已刷新推荐歌曲',
      duration: 1500,
    })
  }
}

const handlePlaySong = async (song: Song, index: number) => {
  audioStore.setTrackList(recommendedSongList.value, index)
  await loadTrack()
  play()
}

const handleToggleFavorite = (song: Song) => {
  favoriteStore.toggleSong(song)
}

const isFavorite = (songId: string) => {
  return favoriteStore.isSongFavorite(songId)
}

const currentPlayingSongId = computed(() => {
  const currentTrack = audioStore.currentTrack
  return currentTrack?.id || null
})

const isCurrentPlaying = (songId: string) => {
  return currentPlayingSongId.value === songId
}

const getSourceIcon = (source: string) => {
  switch (source) {
    case 'netease': return '🎵'
    case 'qq': return '🎶'
    case 'kugou': return '🎤'
    default: return '🎵'
  }
}

onMounted(() => {
  getRecommendedData()
  favoriteStore.init()
})
</script>

<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div class="section-container">
        <div class="playlist-recommend">
          <div class="playlist-header">
            <h2 class="playlist-title-main">< - 歌 单 推 荐 - ></h2>
            <button @click="router.push('/playlist')" class="playlist-more-btn">
              查看全部歌单
            </button>
          </div>
          <div class="playlist-grid">
            <div
              class="playlist-item"
              v-for="playlist in recommendedPlaylist.slice(0, 5)"
              :key="playlist.id"
              @click="router.push(`/playlist/${playlist.id}`)"
            >
              <div class="playlist-item-inner">
                <div class="playlist-img-container">
                  <img
                    :alt="playlist.name"
                    loading="lazy"
                    class="playlist-img"
                    :src="playlist.cover || coverImg"
                  />
                  <i class="img-mask"></i>
                </div>
                <div class="playlist-info">
                  <h3 class="playlist-title">{{ playlist.name }}</h3>
                  <p class="playlist-count" v-if="playlist.trackCount">{{ playlist.trackCount }} 首</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="song-recommendation-container">
        <div class="song-recommendation-header">
          <h2 class="song-recommendation-title">< - 歌 曲 推 荐 - ></h2>
          <button @click="handleRefreshSongs" class="refresh-btn">
            刷新
          </button>
        </div>
        <el-scrollbar class="song-scrollbar">
          <div class="song-grid">
            <button
              v-for="(item, index) in recommendedSongList"
              :key="item.id"
              class="song-item"
              :class="{ 'song-item--current': isCurrentPlaying(item.id) }"
              @click.stop="handlePlaySong(item, index)"
            >
              <div class="album-cover">
                <el-image :alt="item.name" class="album-img" :src="item.cover || coverImg" />
                <button class="play-btn">
                  <icon-tabler:player-play-filled class="play-icon" />
                </button>
              </div>

              <div class="song-info">
                <h3 class="song-name">
                  {{ item.name }}
                  <span class="source-tag">{{ getSourceIcon(item.source) }}</span>
                </h3>
                <p class="song-artist">{{ item.artist }}</p>
              </div>

              <div class="song-duration">
                <p class="duration-text">{{ formatTime(item.duration) }}</p>
              </div>

              <div class="song-actions">
                <button
                  class="favorite-btn"
                  :class="{ 'is-favorite': isFavorite(item.id) }"
                  @click.stop="handleToggleFavorite(item)"
                >
                  <icon-mdi:heart v-if="!isFavorite(item.id)" />
                  <icon-mdi:heart v-else />
                </button>
              </div>
            </button>
          </div>
        </el-scrollbar>
      </div>

      <div class="search-entry">
        <el-button type="primary" size="large" @click="router.push('/search')">
          <icon-mdi:magnify /> 搜索更多音乐
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.main-container {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding: 24px;
  width: 100%;
  min-height: 100vh;
  box-sizing: border-box;
  background: linear-gradient(135deg, #f8f5ff 0%, #f0ebf5 50%, #e6e0f2 100%);
  background-attachment: fixed;
}

.content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 32px;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

.section-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-bottom: 0;
}

.playlist-recommend {
  background-color: #f8f5ff;
  border: 1px solid #e6e0f2;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(99, 6, 95, 0.08);
  transition: all 0.2s ease;
}

.playlist-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
  position: relative;
}

.playlist-title-main {
  font-size: 32px;
  font-weight: 700;
  height: 80px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0;
  color: rgb(99, 6, 95);
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: auto;
}

.playlist-more-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
  height: 44px;
  padding: 0 20px;
  color: rgb(99, 6, 95);
  border: 2px solid rgb(99, 6, 95);
  background: transparent;
  cursor: pointer;
}

.playlist-more-btn:hover {
  background-color: rgb(99, 6, 95);
  color: white;
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 20px;
  padding: 0;
}

@media (max-width: 1024px) {
  .playlist-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .playlist-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .playlist-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.playlist-item {
  border-radius: 12px;
  transition: all 0.2s ease;
  background-color: white;
  border: 1px solid #f0ebf5;
  box-shadow: 0 2px 8px rgba(99, 6, 95, 0.06);
  cursor: pointer;
  padding: 0;
  margin: 0;
  overflow: hidden;
}

.playlist-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(99, 6, 95, 0.15);
  border-color: rgb(99, 6, 95);
}

.playlist-img-container {
  position: relative;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: 12px 12px 0 0;
}

.playlist-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.playlist-item:hover .playlist-img {
  transform: scale(1.1);
}

.img-mask {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-color: rgb(99, 6, 95);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.playlist-item:hover .img-mask {
  opacity: 0.2;
}

.playlist-info {
  display: flex;
  flex-direction: column;
  padding: 12px;
  background: white;
  border-radius: 0 0 12px 12px;
}

.playlist-title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  text-align: left;
  min-height: 2.5em;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  font-weight: 500;
  color: #4a5568;
  margin: 0;
}

.playlist-count {
  font-size: 12px;
  color: #999;
  margin: 4px 0 0 0;
}

.song-recommendation-container {
  width: 100%;
  background-color: #f8f5ff;
  border: 1px solid #e6e0f2;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(99, 6, 95, 0.08);
}

.song-recommendation-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
  position: relative;
}

.song-recommendation-title {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 0;
  height: 80px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 0;
  color: rgb(99, 6, 95);
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: auto;
}

.refresh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
  height: 44px;
  padding: 0 20px;
  color: rgb(99, 6, 95);
  border: 2px solid rgb(99, 6, 95);
  background: transparent;
  cursor: pointer;
}

.refresh-btn:hover {
  background-color: rgb(99, 6, 95);
  color: white;
}

.song-scrollbar {
  height: 100%;
  overflow: auto;
  border-radius: 12px;
}

.song-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin: 0;
}

@media (max-width: 1024px) {
  .song-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .song-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .song-grid {
    grid-template-columns: 1fr;
  }
}

.song-item {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  align-items: center;
  gap: 12px;
  transition: all 0.2s ease;
  width: 100%;
  height: 80px;
  border: 1px solid #f0ebf5;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  padding: 12px 16px;
  margin: 0;
  box-shadow: 0 1px 4px rgba(99, 6, 95, 0.04);
}

.song-item:hover {
  background-color: #faf9ff;
  border-color: rgb(99, 6, 95);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(99, 6, 95, 0.12);
}

.song-item--current {
  background-color: #f3f0ff;
  border-color: rgb(99, 6, 95);
  box-shadow: 0 2px 8px rgba(99, 6, 95, 0.15);
}

.album-cover {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
}

.album-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.song-item:hover .album-img {
  transform: scale(1.1);
}

.play-btn {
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
  border: none;
  background: rgba(99, 6, 95, 0.8);
  cursor: pointer;
  border-radius: 8px;
}

.song-item:hover .play-btn {
  opacity: 1;
}

.play-icon {
  font-size: 16px;
}

.song-info {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left;
  margin-left: 0;
  min-width: 0;
}

.song-name {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 4px 0;
  color: #2d3748;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
}

.source-tag {
  font-size: 10px;
  opacity: 0.7;
}

.song-artist {
  font-size: 12px;
  color: #718096;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin: 0;
}

.song-duration {
  text-align: right;
  margin-right: 0;
  flex-shrink: 0;
}

.duration-text {
  font-size: 12px;
  font-weight: 500;
  color: #718096;
  margin: 0;
}

.song-actions {
  display: flex;
  gap: 8px;
}

.favorite-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #ccc;
  transition: all 0.2s;
}

.favorite-btn:hover {
  color: rgb(99, 6, 95);
}

.favorite-btn.is-favorite {
  color: rgb(99, 6, 95);
}

.search-entry {
  display: flex;
  justify-content: center;
  padding: 24px;
}

.search-entry .el-button {
  font-size: 16px;
  padding: 12px 32px;
  height: auto;
}
</style>
