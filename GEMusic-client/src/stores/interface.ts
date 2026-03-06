import type { Song, MusicSource } from '@/services/musicService'

export type PlayMode = 'order' | 'shuffle' | 'loop' | 'single'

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

export interface AudioState {
  trackList: TrackModel[]
  currentSongIndex: number
  volume: number
  quality: 'low' | 'medium' | 'high'
  currentPageSongs: Song[]
  isPlaying: boolean
  currentTime: number
  duration: number
  playMode: PlayMode
  currentSource: MusicSource
}
