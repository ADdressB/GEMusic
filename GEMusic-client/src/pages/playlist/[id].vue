<script setup lang="ts">
import { getPlaylistDetail, type Song } from '@/api/music'
import coverImg from '@/assets/cover.png'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { AudioStore } from '@/stores/modules/audio'
import { ElMessage } from 'element-plus'

const route = useRoute()
const audio = AudioStore()
const favoriteStore = useFavoriteStore()

const playlist = ref<any>(null)
const songs = ref<Song[]>([])

const { loadTrack, play } = useAudioPlayer()

const isCollected = computed(() => {
  const playlistId = route.params.id as string
  return favoriteStore.isPlaylistFavorite(playlistId)
})

const toggleCollect = () => {
  if (!playlist.value) return
  
  const isAdded = favoriteStore.togglePlaylist({
    id: route.params.id as string,
    name: playlist.value.name,
    cover: playlist.value.coverImgUrl || coverImg,
    source: 'netease',
  })
  
  if (isAdded) {
    ElMessage.success('已收藏歌单')
  } else {
    ElMessage.info('已取消收藏')
  }
}

watch(
  () => route.params.id,
  async (id) => {
    if (id) {
      playlist.value = null
      songs.value = []
      
      const res = await getPlaylistDetail(id as string)
      
      if (res.code === 0 && res.data) {
        songs.value = res.data
        
        playlist.value = {
          name: '精选歌单',
          description: '来自网易云音乐',
          coverImgUrl: res.data[0]?.cover || coverImg,
          trackCount: res.data.length,
        }
      }
    }
  },
  { immediate: true }
)

const handlePlayAll = async () => {
  if (!songs.value.length) return

  audio.setTrackList(songs.value, 0)
  await loadTrack()
  play()
}
</script>
<template>
  <div class="playlist-container">
    <div class="playlist-header">
      <div class="playlist-cover">
        <img :alt="playlist?.name" class="cover-img" :src="(playlist?.coverImgUrl || coverImg) + '?param=500y500'" />
      </div>
      
      <div class="playlist-info">
        <div class="info-content">
          <h1 class="playlist-title">{{ playlist?.name }}</h1>
          <p class="playlist-desc" :title="playlist?.description">{{ playlist?.description }}</p>
          
          <div class="creator-info">
            <span class="separator">•</span>
            <span class="song-count">{{ playlist?.trackCount }} 首歌曲</span>
          </div>
        </div>
        
        <div class="operation-btns">
          <button @click="handlePlayAll" class="play-all-btn">
            <icon-solar:play-line-duotone />
            播放全部
          </button>
          <button @click="toggleCollect" class="collect-btn" :class="{ 'collected': isCollected }">
            <icon-ic:round-favorite v-if="isCollected" class="favorite-icon" />
            <icon-ic:round-favorite-border v-else class="favorite-icon" />
          </button>
        </div>
      </div>
    </div>

    <div class="songs-container">
      <Table :data="songs" :playlistCover="playlist?.coverImgUrl" />
    </div>
  </div>
</template>

<style scoped>
.playlist-container {
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f8f5ff 0%, #f0ebf5 50%, #e6e0f2 100%);
  flex: 1;
  min-height: 100vh;
}

.playlist-header {
  display: flex;
  flex-direction: column;
  padding: 2rem;
  gap: 2rem;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(165, 102, 191, 0.1);
}

@media (min-width: 768px) {
  .playlist-header {
    flex-direction: row;
    padding: 3rem 2rem;
  }
}

.playlist-cover {
  flex-shrink: 0;
  width: 280px;
  height: 280px;
  position: relative;
}

.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(165, 102, 191, 0.15);
  transition: transform 0.4s ease;
}

.playlist-cover:hover .cover-img {
  transform: scale(1.02);
}

.playlist-info {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
  gap: 1.5rem;
}

.info-content {
  margin-bottom: 0;
}

.playlist-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: #1f2937;
  letter-spacing: -0.025em;
  line-height: 1.2;
}

.playlist-desc {
  color: #6b7280;
  margin-bottom: 1.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 1.1rem;
  line-height: 1.6;
}

.creator-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1rem;
  color: #6b7280;
  margin-bottom: 1.5rem;
}

.separator {
  color: #9ca3af;
}

.operation-btns {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 0;
}

.play-all-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  white-space: nowrap;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
  border: none;
  background: rgb(165, 102, 191);
  color: white;
  height: 48px;
  border-radius: 12px;
  padding: 0 2rem;
  box-shadow: 0 4px 16px rgba(165, 102, 191, 0.2);
  cursor: pointer;
}

.play-all-btn:hover {
  background: rgb(160, 74, 179);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(165, 102, 191, 0.3);
}

.collect-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  white-space: nowrap;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.3s ease;
  outline: none;
  border: 2px solid rgba(165, 102, 191, 0.3);
  background: rgba(255, 255, 255, 0.9);
  color: rgb(165, 102, 191);
  height: 48px;
  width: 48px;
  cursor: pointer;
}

.collect-btn:hover {
  background: rgba(165, 102, 191, 0.1);
  border-color: rgb(165, 102, 191);
  transform: scale(1.05);
}

.collect-btn.collected {
  background: rgb(165, 102, 191);
  color: white;
  border-color: rgb(165, 102, 191);
}

.favorite-icon {
  font-size: 1.5rem;
  transition: transform 0.3s ease;
}

.collect-btn:hover .favorite-icon {
  transform: scale(1.1);
}

.songs-container {
  padding: 2rem;
  flex: 1;
}

@media (max-width: 1024px) {
  .playlist-header {
    padding: 1.5rem;
  }
  
  .playlist-cover {
    width: 240px;
    height: 240px;
  }
  
  .playlist-title {
    font-size: 2rem;
  }
  
  .songs-container {
    padding: 1.5rem;
  }
}

@media (max-width: 768px) {
  .playlist-header {
    padding: 1rem;
    gap: 1.5rem;
  }
  
  .playlist-cover {
    width: 200px;
    height: 200px;
    align-self: center;
  }
  
  .playlist-title {
    font-size: 1.75rem;
    text-align: center;
  }
  
  .playlist-desc {
    text-align: center;
  }
  
  .creator-info {
    justify-content: center;
  }
  
  .operation-btns {
    justify-content: center;
  }
  
  .songs-container {
    padding: 1rem;
  }
}
</style>
