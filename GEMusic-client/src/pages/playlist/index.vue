<script setup lang="ts">
import { getRecommendedPlaylists } from '@/api/music'
import coverImg from '@/assets/cover.png'
import { ElNotification } from 'element-plus'

const router = useRouter()

const playlists = ref([])
const loading = ref(false)

const playTags = ref<{ name: string }[]>([])
const selectedTag = ref('全部')

const currentPage = ref(1)
const pageSize = ref(12)

const state = reactive({
  size: 'default',
  disabled: false,
  background: false,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0,
  pageSizes: [12, 24, 36, 48],
})

const handleSizeChange = () => {
  getPlaylists()
}

const handleCurrentChange = () => {
  getPlaylists()
}

const getPlaylists = async () => {
  loading.value = true
  try {
    const res = await getRecommendedPlaylists(50)
    
    if (res.code === 0 && res.data) {
      playlists.value = res.data.map(item => ({
        id: item.id,
        name: item.name,
        coverImgUrl: item.cover || coverImg,
        creator: {
          nickname: 'GEMusic',
          avatarUrl: coverImg
        },
        playCount: item.playCount || 0,
        subscribedCount: 0
      }))
      state.total = playlists.value.length
    } else {
      ElNotification({
        type: 'error',
        message: '获取歌单列表失败',
        duration: 2000,
      })
    }
  } catch (error) {
    ElNotification({
      type: 'error',
      message: '获取歌单列表失败',
      duration: 2000,
    })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  playTags.value = [
    { name: '全部' },
    { name: '华语' },
    { name: '粤语' },
    { name: 'R&B' },
    { name: '摇滚' },
    { name: '电子' },
    { name: '欧美' },
    { name: '日语' },
    { name: '古典' },
    { name: '轻音乐' },
  ]
  getPlaylists()
})
</script>
<template>
  <div class="playlist-container">
    <div class="tags-container">
      <div class="tags-wrapper">
        <button 
          v-for="item in playTags" 
          :key="item.name" 
          @click="() => { selectedTag = item.name; getPlaylists() }"
          :class="{ 'tag--active': selectedTag === item.name }"
          class="tag-item"
        >
          {{ item.name }}
        </button>
      </div>
    </div>
    
    <div class="playlists-content">
      <div class="playlist-tabs-container">
      </div>
      
      <div class="playlists-grid-container">
        <div class="playlists-grid">
          <div v-for="playlist in playlists" :key="playlist.id" @click="router.push('/playlist/' + playlist.id)"
            class="playlist-item">
            <div class="playlist-item-content">
              <div class="playlist-cover-container">
                <el-image lazy :alt="playlist.name" class="playlist-cover"
                  :src="playlist.coverImgUrl + '?param=330y330'" />
                <button class="play-button">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                    class="play-icon">
                    <polygon points="6 3 20 12 6 21 6 3"></polygon>
                  </svg>
                </button>
              </div>
            </div>
            
            <div class="playlist-info">
              <h3 class="playlist-title">
                {{ playlist.name }}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <nav class="pagination-container">
      <el-pagination v-model:page-size="pageSize" v-model:currentPage="currentPage" v-bind="state"
        @size-change="handleSizeChange" @current-change="handleCurrentChange" class="pagination" />
    </nav>
  </div>
</template>

<style>
:root {
  --bg-background: #ffffff;
  --bg-muted: #f3f4f6;
  --bg-activeMenuBg: #e5e7eb;
  --bg-card: #ffffff;
  --bg-secondary: #f3f4f6;
  --border-color: #e5e7eb;
  --border-input: #d1d5db;
  --text-foreground: #111827;
  --text-muted-foreground: #6b7280;
  --text-secondary-foreground: #4b5563;
  --ring-primary: rgb(106,0,95);
  --ring-ring: #9ca3af;
  --ring-offset-background: #ffffff;
}

.playlist-container {
  display: flex;
  flex-direction: column;
  flex: 1;
  background: linear-gradient(135deg, #f8f5ff 0%, #f0ebf5 50%, #e6e0f2 100%);
  padding: 1.5rem 2rem;
  min-height: 100vh;
}

.tags-container {
  padding: 1.5rem 0 2rem 0;
  position: sticky;
  top: 0;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  z-index: 10;
  border-bottom: 1px solid rgba(165, 102, 191, 0.1);
}

.tags-wrapper {
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  padding-bottom: 0.5rem;
  scrollbar-width: thin;
}

.tag-item {
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.9);
  color: #6b7280;
  font-size: 0.875rem;
  font-weight: 500;
  border: 1px solid rgba(165, 102, 191, 0.2);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(165, 102, 191, 0.05);
}

.tag-item:hover {
  background: rgba(165, 102, 191, 0.1);
  color: rgb(165, 102, 191);
  border-color: rgba(165, 102, 191, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(165, 102, 191, 0.1);
}

.tag--active {
  background: rgb(165, 102, 191);
  color: white;
  border-color: rgb(165, 102, 191);
  box-shadow: 0 4px 16px rgba(165, 102, 191, 0.2);
}

.playlists-grid-container {
  flex-grow: 1;
  overflow-x: hidden;
  margin-top: 0.5rem;
  margin-bottom: 2rem;
}

.playlists-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 2rem;
}

.playlist-item {
  border-radius: 16px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(165, 102, 191, 0.1);
  box-shadow: 0 4px 20px rgba(165, 102, 191, 0.08);
  overflow: hidden;
  cursor: pointer;
  position: relative;
}

.playlist-item:hover {
  background: rgba(255, 255, 255, 1);
  box-shadow: 0 8px 32px rgba(165, 102, 191, 0.15);
  transform: translateY(-4px);
  border-color: rgba(165, 102, 191, 0.2);
}

.playlist-item-content {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0;
}

.playlist-cover-container {
  position: relative;
  overflow: hidden;
  border-radius: 12px 12px 0 0;
}

.playlist-cover {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.playlist-item:hover .playlist-cover {
  transform: scale(1.05);
}

.play-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  font-weight: 500;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.95);
  color: rgb(165, 102, 191);
  height: 48px;
  width: 48px;
  position: absolute;
  bottom: 1rem;
  right: 1rem;
  border-radius: 50%;
  border: 2px solid rgba(165, 102, 191, 0.2);
  cursor: pointer;
  opacity: 0;
  transform: scale(0.8);
}

.playlist-item:hover .play-button {
  opacity: 1;
  transform: scale(1);
}

.play-button:hover {
  background: rgb(165, 102, 191);
  color: white;
  border-color: rgb(165, 102, 191);
  transform: scale(1.1);
}

.play-button svg {
  pointer-events: none;
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.playlist-info {
  padding: 1.25rem 1.25rem 1.5rem 1.25rem;
}

.playlist-title {
  font-weight: 600;
  letter-spacing: -0.025em;
  font-size: 1.1rem;
  line-height: 1.4;
  color: #1f2937;
  margin-bottom: 0.5rem;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.3s ease;
}

.playlist-item:hover .playlist-title {
  color: rgb(165, 102, 191);
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin: 2rem 0;
  padding: 1.5rem 0;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  backdrop-filter: blur(8px);
}

@media (max-width: 1024px) {
  .playlist-container {
    padding: 1rem 1.5rem;
  }
  
  .playlists-grid {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 1.5rem;
  }
}

@media (max-width: 768px) {
  .playlist-container {
    padding: 1rem;
  }
  
  .playlists-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 1rem;
  }
  
  .tags-container {
    padding: 1rem 0;
  }
  
  .tag-item {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
  }
}

.playlists-content {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  cursor: pointer;
}

.playlist-tabs-container {
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 0.25rem;
}

.pagination {
  margin-bottom: 0.75rem;
}
</style>
