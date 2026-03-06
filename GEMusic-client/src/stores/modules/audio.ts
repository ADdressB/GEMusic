import { defineStore } from 'pinia'
import piniaPersistConfig from '@/stores/helper/persist'
import type { AudioState, TrackModel } from '@/stores/interface'
import type { Song, MusicSource } from '@/services/musicService'
import { musicService } from '@/services/musicService'
import { useFavoriteStore } from './favorite'

const defaultTrack: TrackModel = {
  id: '',
  title: '未播放歌曲',
  artist: '未知歌手',
  album: '',
  cover: '',
  url: '',
  duration: 0,
  source: 'netease',
  isFavorite: false,
}

export const AudioStore = defineStore('AudioStore', {
  state: (): AudioState => ({
    trackList: [],
    currentSongIndex: 0,
    volume: 50,
    quality: 'high',
    currentPageSongs: [],
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    playMode: 'order',
    currentSource: 'netease',
  }),
  
  getters: {
    currentTrack(state): TrackModel {
      return state.trackList[state.currentSongIndex] || defaultTrack
    },
    
    trackCount(state): number {
      return state.trackList.length
    },
  },
  
  actions: {
    setAudioStore<K extends keyof AudioState>(key: K, value: AudioState[K]) {
      this[key] = value
    },
    
    songToTrack(song: Song): TrackModel {
      const favoriteStore = useFavoriteStore()
      return {
        id: song.id,
        title: song.name,
        artist: song.artist,
        artistId: song.artistId,
        album: song.album,
        albumId: song.albumId,
        cover: song.cover,
        url: song.url || '',
        duration: song.duration,
        source: song.source,
        isFavorite: favoriteStore.isSongFavorite(song.id),
      }
    },
    
    addTracks(songs: Song | Song[], playIndex?: number) {
      const tracks = (Array.isArray(songs) ? songs : [songs]).map((s) => this.songToTrack(s))
      
      if (playIndex !== undefined) {
        const existingIndex = this.trackList.findIndex((t) => t.id === tracks[0]?.id)
        
        if (existingIndex !== -1) {
          this.currentSongIndex = existingIndex
        } else {
          tracks.forEach((track) => {
            if (!this.trackList.find((t) => t.id === track.id)) {
              this.trackList.push(track)
            }
          })
          this.currentSongIndex = this.trackList.length - tracks.length + (playIndex || 0)
        }
      } else {
        tracks.forEach((track) => {
          if (!this.trackList.find((t) => t.id === track.id)) {
            this.trackList.push(track)
          }
        })
      }
    },
    
    setTrackList(songs: Song[], startIndex: number = 0) {
      this.trackList = songs.map((s) => this.songToTrack(s))
      this.currentSongIndex = startIndex
    },
    
    deleteTrack(id: string) {
      const index = this.trackList.findIndex((t) => t.id === id)
      if (index === -1) return
      
      this.trackList.splice(index, 1)
      
      if (this.currentSongIndex >= this.trackList.length) {
        this.currentSongIndex = Math.max(0, this.trackList.length - 1)
      } else if (this.currentSongIndex > index) {
        this.currentSongIndex--
      }
    },
    
    clearTrackList() {
      this.trackList = []
      this.currentSongIndex = 0
      this.isPlaying = false
      this.currentTime = 0
      this.duration = 0
    },
    
    setCurrentPageSongs(songs: Song[]) {
      this.currentPageSongs = songs
    },
    
    async loadCurrentTrackUrl(): Promise<string | null> {
      const track = this.currentTrack
      if (!track || !track.id) return null
      
      if (track.url) return track.url
      
      try {
        const url = await musicService.getSongUrl({
          id: track.id,
          name: track.title,
          artist: track.artist,
          album: track.album,
          cover: track.cover,
          duration: track.duration,
          source: track.source,
        })
        
        if (url) {
          const index = this.trackList.findIndex((t) => t.id === track.id)
          if (index !== -1) {
            this.trackList[index].url = url
          }
          return url
        }
      } catch (error) {
        console.error('加载歌曲URL失败:', error)
      }
      
      return null
    },
    
    updateTrackFavorite(id: string, isFavorite: boolean) {
      const index = this.trackList.findIndex((t) => t.id === id)
      if (index !== -1) {
        this.trackList[index].isFavorite = isFavorite
      }
    },
    
    refreshAllTracksFavorite() {
      const favoriteStore = useFavoriteStore()
      this.trackList.forEach((track) => {
        track.isFavorite = favoriteStore.isSongFavorite(track.id)
      })
    },
    
    nextTrack() {
      if (this.trackList.length === 0) return
      
      switch (this.playMode) {
        case 'shuffle':
          this.currentSongIndex = Math.floor(Math.random() * this.trackList.length)
          break
        case 'single':
          break
        case 'loop':
        case 'order':
        default:
          if (this.currentSongIndex < this.trackList.length - 1) {
            this.currentSongIndex++
          } else {
            this.currentSongIndex = 0
          }
          break
      }
    },
    
    prevTrack() {
      if (this.trackList.length === 0) return
      
      switch (this.playMode) {
        case 'shuffle':
          this.currentSongIndex = Math.floor(Math.random() * this.trackList.length)
          break
        case 'single':
          break
        case 'loop':
        case 'order':
        default:
          if (this.currentSongIndex > 0) {
            this.currentSongIndex--
          } else {
            this.currentSongIndex = this.trackList.length - 1
          }
          break
      }
    },
  },
  
  persist: piniaPersistConfig('AudioStore'),
})
