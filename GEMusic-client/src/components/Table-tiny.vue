<script setup lang="ts">
import type { Song } from '@/api/music'
import { PropType, watch } from 'vue'
import { formatTime } from '@/utils'
import default_album from '@/assets/default_album.jpg'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { AudioStore } from '@/stores/modules/audio'
import { ElMessage } from 'element-plus'

const audio = AudioStore()
const favoriteStore = useFavoriteStore()
const { loadTrack, play } = useAudioPlayer()

const props = defineProps({
  data: {
    type: Array as PropType<Song[]>,
    default: () => [],
  },
  playlistCover: {
    type: String,
    default: '',
  },
})

watch(() => props.data, (newData) => {
  audio.setCurrentPageSongs(newData)
}, { immediate: true })

const handlePlay = async (row: Song) => {
  const selectedIndex = props.data.findIndex(song => song.id === row.id)
  audio.setTrackList(props.data, selectedIndex)
  await loadTrack()
  play()
}

const handleLike = async (row: Song, e: Event) => {
  e.stopPropagation()
  favoriteStore.toggleSong(row)
}

const isCurrentPlaying = (songId: string) => {
  const currentTrack = audio.currentTrack
  return currentTrack && currentTrack.id === songId
}

const getTrackDuration = (song: Song) => {
  return Math.floor((song.duration || 0) / 1000)
}
</script>

<template>
  <el-table 
    :data="data"
    :row-class-name="({ row, $index }) => {
      const classes = [];
      if ($index % 2 === 0) classes.push('even-row');
      else classes.push('odd-row');
      if (isCurrentPlaying(row.id)) classes.push('current-playing');
      return classes.join(' ');
    }"
    class="table-container customer-table"
  >
    <el-table-column>
      <template #header>
        <div class="table-header">
          <div class="header-title">标题</div>
          <div class="header-album">专辑</div>
          <div class="header-like">喜欢</div>
          <div class="header-duration">时长</div>
        </div>
      </template>
      <template #default="{ row }">
        <div class="table-row" @click="handlePlay(row)">
          <div class="row-title"><div class="single-line">{{ row.name }}</div></div>
          <div class="row-album"><div class="single-line">{{ row.album }}</div></div>
          <div class="row-like">
            <el-button text circle @click="handleLike(row, $event)">
              <icon-mdi:cards-heart-outline v-if="!favoriteStore.isSongFavorite(row.id)" class="like-icon" />
              <icon-mdi:cards-heart v-else class="like-icon liked" />
            </el-button>
          </div>
          <div class="row-duration">{{ formatTime(getTrackDuration(row)) }}</div>
        </div>
      </template>
    </el-table-column>
  </el-table>
</template>

<style scoped>
.table-container {
  border-radius: 12px;
  height: 100%;
  border: none !important;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(165, 102, 191, 0.1);
}

.customer-table th,
.customer-table td,
.customer-table th.is-leaf,
.el-table--border,
.el-table--group {
  border: none !important;
}

.el-table--border::after,
.el-table--group::after,
.customer-table::before,
.customer-table .el-table__fixed-right::before,
.customer-table .el-table__fixed::before {
  width: 0;
}

.el-table--border th.gutter:last-of-type {
  border: none !important;
}

.table-header {
  display: grid;
  grid-template-columns: 6fr 3fr 1fr 1fr;
  align-items: center;
  gap: 1.5rem;
  width: 100%;
  text-align: left;
  background: linear-gradient(135deg, rgb(160, 74, 179) 0%, rgb(147, 4, 147) 100%);
  height: 48px;
  color: white;
  border-radius: 12px 12px 0 0;
  font-weight: 600;
  font-size: 14px;
}

:deep(.el-table__header-wrapper) {
  border-radius: 12px 12px 0 0 !important;
  overflow: hidden !important;
}

:deep(.el-table__header) {
  border-collapse: separate !important;
  border-spacing: 0 !important;
  border-radius: 12px 12px 0 0 !important;
}

:deep(.el-table__header th.el-table__cell) {
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
}

:deep(.el-table__header .el-table__cell > .cell) {
  padding: 0 !important;
  margin: 0 !important;
  height: 48px !important;
  display: flex !important;
  align-items: center !important;
}

:deep(.el-table__header tr) {
  background: linear-gradient(135deg, rgb(160, 74, 179) 0%, rgb(147, 4, 147) 100%) !important;
  border-radius: 12px 12px 0 0 !important;
}

.header-title {
  margin-left: 1rem;
}

.table-row {
  display: grid;
  grid-template-columns: 6fr 3fr 1fr 1fr;
  align-items: center;
  gap: 1.5rem;
  width: 100%;
  padding: 0.75rem 1rem;
  cursor: pointer;
  background: transparent !important;
  transition: all 0.3s ease;
  border-radius: 8px;
  margin: 2px 0;
}

.table-row:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(165, 102, 191, 0.15);
}

.single-line {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  color: #374151;
  transition: color 0.3s ease;
}

.table-row:hover .single-line {
  color: rgb(165, 102, 191);
}

.like-icon {
  font-size: 1.25rem;
  transition: all 0.3s ease;
}

.like-icon:hover {
  transform: scale(1.1);
}

.like-icon.liked {
  color: #ef4444;
}

:deep(.el-table__row.even-row td) {
  background-color: #ffffff !important;
}

:deep(.el-table__row.odd-row td) {
  background-color: rgba(242, 235, 247, 0.8) !important;
}

:deep(.el-table__row:hover td) {
  background: linear-gradient(135deg, rgba(165, 102, 191, 0.05) 0%, rgba(147, 4, 147, 0.03) 100%) !important;
}

:deep(.el-table__row.current-playing td) {
  background: linear-gradient(135deg, rgba(165, 102, 191, 0.1) 0%, rgba(147, 4, 147, 0.08) 100%) !important;
  position: relative;
}

:deep(.el-table__row.current-playing td::before) {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background: rgb(165, 102, 191);
  border-radius: 0 2px 2px 0;
}

:deep(.el-table) {
  --el-table-border-color: transparent !important;
  border: none !important;
}

:deep(.el-table__header th.el-table__cell),
:deep(.el-table__body td.el-table__cell) {
  border: none !important;
  border-bottom: none !important;
  padding: 0 !important;
}

.row-album {
  min-width: 0;
}

.row-album .single-line {
  max-width: 100%;
  padding-right: 0.5rem;
}

.row-like {
  min-width: 40px;
}

.row-duration {
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

.table-row:hover .row-duration {
  color: rgb(165, 102, 191);
}
</style>
