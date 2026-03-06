<script setup lang="ts">
import { searchSongs, type Song } from '@/api/music'
import { AudioStore } from '@/stores/modules/audio'
import { useFavoriteStore } from '@/stores/modules/favorite'

const route = useRoute()
const audio = AudioStore()
const favoriteStore = useFavoriteStore()
const { loadTrack, play } = useAudioPlayer()

const props = defineProps({
  selected: {
    type: String,
    default: '1',
  },
})

const tableData = ref<Song[]>([])

const currentPage = ref(1)
const pageSize = ref(20)

const state = reactive({
  size: 'default',
  disabled: false,
  background: false,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0,
  pageSizes: [20, 30, 50],
})

const handleSizeChange = () => {
  getSongs()
}

const handleCurrentChange = () => {
  getSongs()
}

const getSongs = async () => {
  const query = route.query.query as string || ''
  if (!query) {
    tableData.value = []
    return
  }
  
  const res = await searchSongs(query, pageSize.value)
  if (res.code === 0 && res.data) {
    tableData.value = res.data
    state.total = res.data.length
  }
}

watch(
  () => [route.query.query, props.selected],
  (val) => {
    if (!val[1] || val[1] != '1') return
    setTimeout(() => {
      getSongs()
    }, 100)
  },
  {
    immediate: true,
  }
)
</script>

<template>
  <div class="container">
    <Table :data="tableData" class="song-table" />
    <nav class="pagination-nav">
      <el-pagination v-model:page-size="pageSize" v-model:currentPage="currentPage" v-bind="state"
        @size-change="handleSizeChange" @current-change="handleCurrentChange" class="pagination" />
    </nav>
  </div>
</template>

<style>
.container {
  flex: 1 1 0%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.song-table {
  flex: 1 1 0%;
  overflow-x: hidden;
}
.pagination-nav {
  margin-left: auto;
  margin-right: auto;
  display: flex;
  width: 100%;
  justify-content: center;
  margin-top: 0.75rem;
}
.pagination {
  margin-bottom: 0.75rem;
}
</style>
