import type { Song, MusicSource } from '@/services/musicService'

export interface AudioState {
  trackList: TrackModel[]
  currentSongIndex: number
  currentPageSongs: Song[]
  volume: number
  quality: 'standard' | 'high' | 'lossless'
  isPlaying: boolean
  currentTime: number
  duration: number
  playMode: 'order' | 'loop' | 'single' | 'shuffle'
  currentSource: MusicSource
}

export interface TrackModel {
  id: string
  title: string
  artist: string
  artistId?: string
  album: string
  albumId?: string
  cover: string
  url: string
  duration: number
  source: MusicSource
  isFavorite: boolean
}

export interface MenuState {
  menuIndex: string
}

export interface SettingState {
  isDrawerCover: boolean
  isOriginalParsed: boolean
  isRomaParsed: boolean
  isTranslatedParsed: boolean
  language: string | null
}

export interface ThemeState {
  isDark: boolean
  primary: string
}

export type { Song, MusicSource }
