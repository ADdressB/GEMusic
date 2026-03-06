import { defineStore } from 'pinia'
import piniaPersistConfig from '@/stores/helper/persist'
import { localStorageService } from '@/services/localStorageService'
import type { Song, Playlist, Artist } from '@/services/musicService'
import { ElMessage } from 'element-plus'

interface FavoriteState {
  songs: Song[]
  playlists: Playlist[]
  artists: Artist[]
  recentPlayed: Song[]
}

export const useFavoriteStore = defineStore('FavoriteStore', {
  state: (): FavoriteState => ({
    songs: [],
    playlists: [],
    artists: [],
    recentPlayed: [],
  }),
  
  actions: {
    init() {
      this.songs = localStorageService.getFavoriteSongs()
      this.playlists = localStorageService.getFavoritePlaylists()
      this.artists = localStorageService.getFavoriteArtists()
      this.recentPlayed = localStorageService.getRecentPlayed()
    },
    
    refreshSongs() {
      this.songs = localStorageService.getFavoriteSongs()
    },
    
    refreshPlaylists() {
      this.playlists = localStorageService.getFavoritePlaylists()
    },
    
    refreshArtists() {
      this.artists = localStorageService.getFavoriteArtists()
    },
    
    refreshRecentPlayed() {
      this.recentPlayed = localStorageService.getRecentPlayed()
    },
    
    toggleSong(song: Song): boolean {
      const isAdded = localStorageService.toggleFavoriteSong(song)
      this.refreshSongs()
      if (isAdded) {
        ElMessage.success('已添加到收藏')
      } else {
        ElMessage.info('已从收藏移除')
      }
      return isAdded
    },
    
    isSongFavorite(songId: string): boolean {
      return localStorageService.isFavoriteSong(songId)
    },
    
    togglePlaylist(playlist: Playlist): boolean {
      const isAdded = localStorageService.toggleFavoritePlaylist(playlist)
      this.refreshPlaylists()
      if (isAdded) {
        ElMessage.success('已收藏歌单')
      } else {
        ElMessage.info('已取消收藏')
      }
      return isAdded
    },
    
    isPlaylistFavorite(playlistId: string): boolean {
      return localStorageService.isFavoritePlaylist(playlistId)
    },
    
    toggleArtist(artist: Artist): boolean {
      const isAdded = localStorageService.toggleFavoriteArtist(artist)
      this.refreshArtists()
      if (isAdded) {
        ElMessage.success('已关注歌手')
      } else {
        ElMessage.info('已取消关注')
      }
      return isAdded
    },
    
    isArtistFavorite(artistId: string): boolean {
      return localStorageService.isFavoriteArtist(artistId)
    },
    
    addRecentPlayed(song: Song) {
      localStorageService.addRecentPlayed(song)
      this.refreshRecentPlayed()
    },
    
    clearRecentPlayed() {
      localStorageService.clearRecentPlayed()
      this.recentPlayed = []
      ElMessage.success('已清空播放记录')
    },
    
    exportData(): string {
      return localStorageService.exportData()
    },
    
    importData(jsonString: string): boolean {
      const success = localStorageService.importData(jsonString)
      if (success) {
        this.init()
        ElMessage.success('数据导入成功')
      } else {
        ElMessage.error('数据导入失败')
      }
      return success
    },
    
    clearAllData() {
      localStorageService.clearAllData()
      this.songs = []
      this.playlists = []
      this.artists = []
      this.recentPlayed = []
      ElMessage.success('已清空所有数据')
    },
  },
  persist: piniaPersistConfig('FavoriteStore'),
})
