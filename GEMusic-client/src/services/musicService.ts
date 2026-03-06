import axios from 'axios'

export type MusicSource = 'netease' | 'qq' | 'kugou'

export interface Song {
  id: string
  name: string
  artist: string
  artistId?: string
  album: string
  albumId?: string
  cover: string
  duration: number
  source: MusicSource
  url?: string
}

export interface Playlist {
  id: string
  name: string
  cover: string
  description?: string
  playCount?: number
  trackCount?: number
  source: MusicSource
}

export interface Artist {
  id: string
  name: string
  avatar: string
  albumCount?: number
  source: MusicSource
}

export interface Lyric {
  lyric: string
  tlyric?: string
}

const API_BASE = '/api/meting'

const NETEASE_API = '/api/netease'

const extractIdFromUrl = (url: string): string | null => {
  if (!url) return null
  const match = url.match(/[?&]id=(\d+)/)
  return match ? match[1] : null
}

const formatImageUrl = (url: string): string => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    if (url.includes('music.126.net')) {
      return url.replace('http://', 'https://')
    }
    return url
  }
  return url
}

const formatCoverUrl = (id: string): string => {
  if (!id) return ''
  return `/api/pic/?server=netease&type=pic&id=${id}`
}

const extractSongId = (item: any): string => {
  if (item.id) return String(item.id)
  if (item.id_3) return String(item.id_3)
  if (item.songid) return String(item.songid)
  if (item.url) {
    const idFromUrl = extractIdFromUrl(item.url)
    if (idFromUrl) return idFromUrl
  }
  if (item.lrc) {
    const idFromLrc = extractIdFromUrl(item.lrc)
    if (idFromLrc) return idFromLrc
  }
  return String(Date.now())
}

class MusicService {
  private currentSource: MusicSource = 'netease'

  setSource(source: MusicSource) {
    this.currentSource = source
  }

  getSource(): MusicSource {
    return this.currentSource
  }

  async search(keyword: string, limit: number = 30): Promise<Song[]> {
    try {
      const response = await axios.get(API_BASE, {
        params: {
          type: 'search',
          id: keyword,
        },
        timeout: 15000,
      })

      const data = response.data
      if (!Array.isArray(data)) return []

      return data.slice(0, limit).map((item: any) => ({
        id: `netease_${extractSongId(item)}`,
        name: item.name || item.title || '未知歌曲',
        artist: item.artist || item.author || '未知歌手',
        album: item.album || '',
        cover: formatImageUrl(item.pic || item.pic_id || ''),
        duration: (item.duration || 0) * 1000,
        source: 'netease' as MusicSource,
        url: item.url || '',
      }))
    } catch (error) {
      console.error('搜索失败:', error)
      return []
    }
  }

  async getSongUrl(song: Song): Promise<string | null> {
    try {
      const id = song.id.replace(/^(netease_|qq_|kugou_)/, '')
      
      const response = await axios.get(NETEASE_API + '/song/url', {
        params: {
          id: id,
          br: 999000,
        },
        timeout: 15000,
      })

      const data = response.data
      let url = null
      
      if (data?.data && Array.isArray(data.data) && data.data[0]?.url) {
        url = data.data[0].url
      } else if (data?.data?.url) {
        url = data.data.url
      } else if (data?.url) {
        url = data.url
      }
      
      if (url) {
        return url
      }
      
      if (song.url) {
        return song.url
      }
      
      return null
    } catch (error) {
      console.error('获取歌曲URL失败:', error)
      if (song.url) {
        return song.url
      }
      return null
    }
  }

  async getLyric(song: Song): Promise<Lyric> {
    try {
      if (!song?.id) {
        console.warn('getLyric: 歌曲ID为空')
        return { lyric: '[00:00.00]暂无歌词' }
      }
      
      const id = song.id.replace(/^(netease_|qq_|kugou_)/, '')
      if (!id || id === 'undefined') {
        console.warn('getLyric: 解析后的ID无效:', id)
        return { lyric: '[00:00.00]暂无歌词' }
      }
      
      console.log('getLyric: 请求歌词, ID:', id)
      const response = await axios.get(API_BASE, {
        params: {
          type: 'lrc',
          id: id,
        },
        timeout: 15000,
      })

      const data = response.data
      console.log('getLyric: API返回数据:', data, '类型:', typeof data)
      
      if (typeof data === 'string') {
        if (data.includes('[') && data.includes(']')) {
          return { lyric: data }
        }
        return { lyric: '[00:00.00]暂无歌词' }
      }
      
      if (Array.isArray(data) && data[0]?.lrc) {
        return { lyric: data[0].lrc }
      }
      
      if (data?.lrc) {
        return { lyric: data.lrc }
      }
      
      if (data?.lyric) {
        return { lyric: data.lyric }
      }
      
      console.warn('getLyric: 无法识别的数据格式')
      return { lyric: '[00:00.00]暂无歌词' }
    } catch (error) {
      console.error('获取歌词失败:', error)
      return { lyric: '[00:00.00]暂无歌词' }
    }
  }

  async getRecommendedSongs(limit: number = 20): Promise<Song[]> {
    try {
      const response = await axios.get(API_BASE, {
        params: {
          type: 'playlist',
          id: '3778678',
        },
        timeout: 15000,
      })

      const data = response.data
      if (!Array.isArray(data)) {
        console.warn('推荐歌曲API返回非数组数据:', data)
        return []
      }

      return data.slice(0, limit).map((item: any) => ({
        id: `netease_${extractSongId(item)}`,
        name: item.name || item.title || '未知歌曲',
        artist: item.artist || item.author || '未知歌手',
        album: item.album || '',
        cover: formatImageUrl(item.pic || ''),
        duration: (item.duration || 0) * 1000,
        source: 'netease' as MusicSource,
        url: item.url || '',
      }))
    } catch (error) {
      console.error('获取推荐歌曲失败:', error)
      return []
    }
  }

  async getRecommendedPlaylists(limit: number = 10): Promise<Playlist[]> {
    const defaultPlaylists = [
      { id: '3778678', name: '热歌榜', coverId: '109951169709029003' },
      { id: '3779629', name: '新歌榜', coverId: '109951169709029071' },
      { id: '2884035', name: '原创榜', coverId: '109951169709029045' },
      { id: '991319590', name: '抖音榜', coverId: '109951169709029021' },
      { id: '71385702', name: '古典音乐', coverId: '109951163404383402' },
      { id: '60198', name: '欧美热歌', coverId: '109951169709029087' },
      { id: '3832287', name: '抖音热歌', coverId: '109951169709029011' },
      { id: '112504', name: '华语金曲', coverId: '109951169709029055' },
    ]
    
    return defaultPlaylists.slice(0, limit).map(item => ({
      id: `netease_${item.id}`,
      name: item.name,
      cover: formatCoverUrl(item.coverId),
      description: '',
      playCount: 0,
      trackCount: 0,
      source: 'netease' as MusicSource,
    }))
  }

  async getPlaylistDetail(playlistId: string): Promise<Song[]> {
    try {
      const id = playlistId.replace('netease_', '')
      const response = await axios.get(API_BASE, {
        params: {
          type: 'playlist',
          id: id,
        },
        timeout: 15000,
      })

      const data = response.data
      if (!Array.isArray(data)) return []

      return data.map((item: any) => ({
        id: `netease_${extractSongId(item)}`,
        name: item.name || item.title || '未知歌曲',
        artist: item.artist || item.author || '未知歌手',
        album: item.album || '',
        cover: formatImageUrl(item.pic || ''),
        duration: (item.duration || 0) * 1000,
        source: 'netease' as MusicSource,
        url: item.url || '',
      }))
    } catch (error) {
      console.error('获取歌单详情失败:', error)
      return []
    }
  }

  async getTopArtists(limit: number = 30): Promise<Artist[]> {
    const defaultArtists = [
      { id: '6452', name: '周杰伦', avatarId: '109951165784006679' },
      { id: '5346', name: '张杰', avatarId: '109951166896680078' },
      { id: '5771', name: '陈奕迅', avatarId: '109951166240686939' },
      { id: '13193', name: '林俊杰', avatarId: '109951165788925460' },
      { id: '4558', name: '薛之谦', avatarId: '109951165784662337' },
      { id: '5347', name: '张碧晨', avatarId: '109951166167003722' },
      { id: '1050282', name: '邓紫棋', avatarId: '109951167535426033' },
      { id: '1045123', name: '李荣浩', avatarId: '18665310392636292' },
      { id: '12138269', name: '华晨宇', avatarId: '109951167993601634' },
      { id: '112220', name: '毛不易', avatarId: '109951167892065540' },
    ]
    
    return defaultArtists.slice(0, limit).map(item => ({
      id: `netease_${item.id}`,
      name: item.name,
      avatar: formatCoverUrl(item.avatarId),
      albumCount: 0,
      source: 'netease' as MusicSource,
    }))
  }

  async getArtistSongs(artistId: string, limit: number = 50): Promise<Song[]> {
    try {
      const id = artistId.replace('netease_', '')
      const response = await axios.get(API_BASE, {
        params: {
          type: 'artist',
          id: id,
        },
        timeout: 15000,
      })

      const data = response.data
      if (!Array.isArray(data)) return []

      return data.slice(0, limit).map((item: any) => ({
        id: `netease_${extractSongId(item)}`,
        name: item.name || item.title || '未知歌曲',
        artist: item.artist || item.author || '未知歌手',
        album: item.album || '',
        cover: formatImageUrl(item.pic || ''),
        duration: (item.duration || 0) * 1000,
        source: 'netease' as MusicSource,
        url: item.url || '',
      }))
    } catch (error) {
      console.error('获取歌手歌曲失败:', error)
      return []
    }
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }
}

export const musicService = new MusicService()
export default musicService
