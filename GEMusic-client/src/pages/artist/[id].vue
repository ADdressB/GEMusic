<script setup lang="ts">
import { getArtistSongs, type Song } from '@/api/music'
import Table from '@/components/Table.vue'
import coverImg from '@/assets/cover.png'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const artistInfo = ref<any>(null)
const songs = ref<Song[]>([])

const fetchArtistDetail = async () => {
  const id = route.params.id as string

  try {
    artistInfo.value = null
    songs.value = []
    
    const res = await getArtistSongs(id, 50)

    if (res.code === 0 && res.data) {
      songs.value = res.data
      
      artistInfo.value = {
        name: res.data[0]?.artist || '未知歌手',
        avatar: res.data[0]?.cover || coverImg,
        area: '未知',
        songCount: res.data.length,
      }
    } else {
      ElMessage.error('获取歌手信息失败')
    }
  } catch (error) {
    console.error('获取歌手详情失败:', error)
    ElMessage.error('获取歌手信息失败，请稍后重试')
  }
}

watch(
  () => route.params.id,
  () => {
    fetchArtistDetail()
  },
  { immediate: true }
)
</script>

<template>
  <div class="artist-container">
    <div class="artist-detail">
      <div class="artist-avatar-container">
        <img :src="artistInfo?.avatar" :alt="artistInfo?.name" class="artist-avatar" />
      </div>
      
      <div class="artist-info">
        <h1 class="artist-name">{{ artistInfo?.name }}</h1>
        
        <div class="artist-stats">
          <div class="stat-item">
            <span class="stat-value">{{ artistInfo?.songCount || 0 }}</span>
            <span class="stat-label">歌曲</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ artistInfo?.area || '未知' }}</span>
            <span class="stat-label">地区</span>
          </div>
        </div>
      </div>
    </div>

    <div class="artist-songs">
      <div class="songs-header">
        <h2 class="songs-title">所有歌曲</h2>
        <span class="songs-count">{{ artistInfo?.songCount || 0 }} 首歌曲</span>
      </div>
      
      <div class="table-container">
        <Table :data="songs" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.artist-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f5ff 0%, #f0ebf5 50%, #e6e0f2 100%);
  padding: 20px;
}

.artist-detail {
  display: flex;
  align-items: center;
  gap: 24px;
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(106, 0, 95, 0.1);
  border: 1px solid rgba(106, 0, 95, 0.1);
  margin-bottom: 24px;
  position: relative;
}

.artist-detail::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: rgb(106, 0, 95);
  border-radius: 16px 0 0 16px;
}

.artist-avatar-container {
  flex-shrink: 0;
}

.artist-avatar {
  width: 160px;
  height: 160px;
  border-radius: 12px;
  object-fit: cover;
  border: 3px solid white;
  box-shadow: 0 8px 24px rgba(106, 0, 95, 0.15);
}

.artist-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.artist-name {
  font-size: 32px;
  font-weight: 700;
  color: rgb(106, 0, 95);
  margin: 0;
  line-height: 1.2;
}

.artist-stats {
  display: flex;
  gap: 32px;
  align-items: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  background: rgba(106, 0, 95, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(106, 0, 95, 0.1);
  min-width: 80px;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: rgb(106, 0, 95);
}

.stat-label {
  font-size: 12px;
  color: rgba(106, 0, 95, 0.7);
  font-weight: 500;
}

.artist-songs {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(106, 0, 95, 0.1);
  border: 1px solid rgba(106, 0, 95, 0.1);
}

.songs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid rgba(106, 0, 95, 0.1);
}

.songs-title {
  font-size: 24px;
  font-weight: 600;
  color: rgb(106, 0, 95);
  margin: 0;
}

.songs-count {
  font-size: 14px;
  color: rgba(106, 0, 95, 0.7);
  background: rgba(106, 0, 95, 0.05);
  padding: 6px 12px;
  border-radius: 16px;
  font-weight: 500;
}

.table-container {
  border-radius: 8px;
  overflow: hidden;
}

@media (max-width: 768px) {
  .artist-container {
    padding: 16px;
  }
  
  .artist-detail {
    flex-direction: column;
    text-align: center;
    gap: 20px;
    padding: 20px;
  }
  
  .artist-detail::before {
    width: 100%;
    height: 4px;
    border-radius: 16px 16px 0 0;
  }
  
  .artist-avatar {
    width: 120px;
    height: 120px;
  }
  
  .artist-name {
    font-size: 24px;
  }
  
  .artist-stats {
    justify-content: center;
    gap: 16px;
  }
  
  .stat-item {
    min-width: 70px;
    padding: 10px 12px;
  }
  
  .stat-value {
    font-size: 18px;
  }
  
  .artist-songs {
    padding: 20px;
  }
  
  .songs-header {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}
</style>
