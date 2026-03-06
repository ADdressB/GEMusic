export interface Song {
  id: string
  name: string
  artist: string
  album: string
  cover: string
  url: string
  duration: number
  source: 'netease' | 'qq' | 'kugou'
  sourceId?: string
}

export interface Playlist {
  id: string
  name: string
  cover: string
  description?: string
  trackCount: number
  playCount?: number
  creator?: {
    name: string
    avatar: string
  }
  source: 'netease' | 'qq' | 'kugou'
}

export interface Artist {
  id: string
  name: string
  avatar: string
  description?: string
  songCount?: number
  albumCount?: number
  source: 'netease' | 'qq' | 'kugou'
}

export interface SearchResult {
  songs: Song[]
  hasMore: boolean
}

export type MusicSource = 'netease' | 'qq' | 'kugou'
