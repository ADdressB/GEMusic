<script setup lang="ts">
import { getTopArtists, type Artist } from '@/api/music'
import { ElNotification } from 'element-plus'

const router = useRouter()
const artistList = ref<Artist[]>([])

const selectedGender = ref('-1')
const selectedArea = ref('-1')

const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)

const state = reactive({
  size: 'default',
  disabled: false,
  background: false,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0,
  pageSizes: [12, 24, 36, 48],
})

const categories = ref([
  {
    id: 'gender',
    name: '性别',
    subCategories: [
      { id: '-1', label: '全部', value: null },
      { id: 'male', label: '男', value: 'male' },
      { id: 'female', label: '女', value: 'female' },
      { id: 'group', label: '组合', value: 'group' },
    ]
  },
  {
    id: 'area',
    name: '地区',
    subCategories: [
      { id: '-1', label: '全部', value: null },
      { id: 'china', label: '华语', value: 'china' },
      { id: 'foreign', label: '欧美', value: 'foreign' },
      { id: 'japan', label: '日本', value: 'japan' },
      { id: 'korea', label: '韩国', value: 'korea' },
    ]
  }
])

const handleSizeChange = () => {
  currentPage.value = 1
  handleGetArtistList()
}

const handleCurrentChange = () => {
  handleGetArtistList()
}

const handleSubCategoryClick = (id: string, index: number) => {
  if (index === 0) {
    selectedGender.value = id
  } else {
    selectedArea.value = id
  }
  currentPage.value = 1
  handleGetArtistList()
}

const handleGetArtistList = async () => {
  try {
    const res = await getTopArtists(50)
    
    if (res.code === 0 && res.data) {
      artistList.value = res.data.map(item => ({
        id: item.id,
        name: item.name,
        avatar: item.avatar,
        albumCount: item.albumCount,
        source: item.source,
      }))
      total.value = artistList.value.length
      state.total = artistList.value.length
    } else {
      artistList.value = []
      total.value = 0
      state.total = 0
      ElNotification({
        type: 'error',
        message: '获取歌手列表失败',
        duration: 2000,
      })
    }
  } catch (error) {
    artistList.value = []
    total.value = 0
    state.total = 0
    ElNotification({
      type: 'error',
      message: '网络错误，获取歌手列表失败',
      duration: 2000,
    })
  }
}

onMounted(() => {
  handleGetArtistList()
})
</script>
<template>
  <div class="app-container">
    <div class="sidebar-top">
      <div class="sidebar-header">
        <h2 class="sidebar-title">歌手分类</h2>
      </div>

      <div class="sidebar-content">
        <div class="categories-wrapper">
          <div class="category-group">
            <div class="category-header">
              <h3 class="category-label">性别</h3>
            </div>
            <div class="subcategory-container">
              <button v-for="(subCategory, subIndex) in categories[0].subCategories" :key="subIndex"
                @click="handleSubCategoryClick(subCategory.id, 0)"
                class="subcategory-btn"
                :class="selectedGender === subCategory.id ? 'subcategory-btn-active' : ''">
                {{ subCategory.label }}
              </button>
            </div>
          </div>
          
          <div class="category-group">
            <div class="category-header">
              <h3 class="category-label">地区</h3>
            </div>
            <div class="subcategory-container">
              <button v-for="(subCategory, subIndex) in categories[1].subCategories" :key="subIndex"
                @click="handleSubCategoryClick(subCategory.id, 1)"
                class="subcategory-btn"
                :class="selectedArea === subCategory.id ? 'subcategory-btn-active' : ''">
                {{ subCategory.label }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <main class="main-content">
      <div class="content-wrapper">
        <div class="artist-grid">
          <div v-for="(artist) in artistList" :key="artist.id" class="artist-card">
            <button @click="router.push(`/artist/${artist.id}`)" class="artist-card-btn">
              <div class="artist-img-container">
                <el-image :alt="artist.name"
                  class="artist-img"
                  :src="artist.avatar + '?param=230y230'" />
                <div class="artist-info">
                  <h2 class="artist-name">{{ artist.name }}</h2>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
      <nav class="pagination-container">
        <el-pagination 
          v-model:page-size="pageSize" 
          v-model:currentPage="currentPage" 
          v-bind="state"
          @size-change="handleSizeChange" 
          @current-change="handleCurrentChange" 
        />
      </nav>
    </main>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 20px;
  gap: 20px;
  background-color: rgb(242, 235, 247);
}

.sidebar-top {
  width: 100%;
  background: hwb(300 89% 8%);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 16px rgba(106, 0, 95, 0.08);
  border: 1px solid rgba(106, 0, 95, 0.1);
}

.artist-card-btn{
  background-color: rgb(255, 255, 255);
  border: 1px solid rgba(106, 0, 95, 0.1);
  border-radius: 16px;
  padding: 0;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
}

.artist-card-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(106, 0, 95, 0.15);
  border-color: rgba(106, 0, 95, 0.3);
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.sidebar-title {
  font-size: 18px;
  margin: 0;
  color: rgb(106, 0, 95);
  font-weight: 600;
}

.main-content {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 40px);
  padding-bottom: 20px;
}

.artist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 24px;
}

.artist-card {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.artist-img-container {
  position: relative;
  width: 100%;
  aspect-ratio: 1/1;
  border-radius: 16px;
  overflow: hidden;
}

.artist-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.artist-card-btn:hover .artist-img {
  transform: scale(1.05);
}

.artist-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  color: white;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  border-radius: 0 0 16px 16px;
}

.artist-name {
  font-size: 16px;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 600;
}

.categories-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.category-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.category-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.category-label {
  font-size: 14px;
  font-weight: 600;
  color: rgb(106, 0, 95);
  margin: 0;
}

.subcategory-container {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  flex-wrap: wrap;
}

.subcategory-btn {
  padding: 10px 20px;
  border: 1px solid rgba(106, 0, 95, 0.2);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  font-size: 14px;
  color: rgb(106, 0, 95);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
}

.subcategory-btn:hover {
  background: rgba(106, 0, 95, 0.08);
  border-color: rgba(106, 0, 95, 0.4);
  transform: translateY(-1px);
}

.subcategory-btn-active {
  background: rgb(106, 0, 95);
  color: white;
  border-color: rgb(106, 0, 95);
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 40px;
  padding: 20px 0;
}
</style>
