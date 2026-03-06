import { musicService, type Song, type Playlist, type Artist, type Lyric, type MusicSource } from '@/services/musicService'
import { localStorageService } from '@/services/localStorageService'

export type { Song, Playlist, Artist, Lyric, MusicSource }

export type Result<T = any> = {
  code: number
  message: string
  data?: T
}

export type ResultTable<T = any> = {
  code: number
  message: string
  data?: {
    items: T[]
    total?: number
    pageSize?: number
    currentPage?: number
  }
}

const success = <T>(data?: T): Result<T> => ({
  code: 0,
  message: 'success',
  data,
})

const error = (message: string): Result => ({
  code: -1,
  message,
})

export const searchSongs = async (keyword: string, limit: number = 30): Promise<Result<Song[]>> => {
  try {
    const songs = await musicService.search(keyword, limit)
    return success(songs)
  } catch (err) {
    return error('搜索失败')
  }
}

export const getRecommendedSongs = async (limit: number = 20): Promise<Result<Song[]>> => {
  try {
    const songs = await musicService.getRecommendedSongs(limit)
    return success(songs)
  } catch (err) {
    return error('获取推荐歌曲失败')
  }
}

export const getSongUrl = async (song: Song): Promise<Result<string>> => {
  try {
    const url = await musicService.getSongUrl(song)
    if (url) {
      return success(url)
    }
    return error('无法获取播放链接')
  } catch (err) {
    return error('获取播放链接失败')
  }
}

export const getLyric = async (song: Song): Promise<Result<Lyric>> => {
  try {
    const lyric = await musicService.getLyric(song)
    return success(lyric)
  } catch (err) {
    return error('获取歌词失败')
  }
}

export const getRecommendedPlaylists = async (limit: number = 10): Promise<Result<Playlist[]>> => {
  try {
    const playlists = await musicService.getRecommendedPlaylists(limit)
    return success(playlists)
  } catch (err) {
    return error('获取推荐歌单失败')
  }
}

export const getPlaylistDetail = async (playlistId: string): Promise<Result<Song[]>> => {
  try {
    const songs = await musicService.getPlaylistDetail(playlistId)
    return success(songs)
  } catch (err) {
    return error('获取歌单详情失败')
  }
}

export const getTopArtists = async (limit: number = 30): Promise<Result<Artist[]>> => {
  try {
    const artists = await musicService.getTopArtists(limit)
    return success(artists)
  } catch (err) {
    return error('获取热门歌手失败')
  }
}

export const getArtistSongs = async (artistId: string, limit: number = 50): Promise<Result<Song[]>> => {
  try {
    const songs = await musicService.getArtistSongs(artistId, limit)
    return success(songs)
  } catch (err) {
    return error('获取歌手歌曲失败')
  }
}

export const getFavoriteSongs = (): Result<Song[]> => {
  const songs = localStorageService.getFavoriteSongs()
  return success(songs)
}

export const addFavoriteSong = (song: Song): Result => {
  localStorageService.addFavoriteSong(song)
  return success()
}

export const removeFavoriteSong = (songId: string): Result => {
  localStorageService.removeFavoriteSong(songId)
  return success()
}

export const toggleFavoriteSong = (song: Song): Result<boolean> => {
  const isAdded = localStorageService.toggleFavoriteSong(song)
  return success(isAdded)
}

export const isFavoriteSong = (songId: string): boolean => {
  return localStorageService.isFavoriteSong(songId)
}

export const getFavoritePlaylists = (): Result<Playlist[]> => {
  const playlists = localStorageService.getFavoritePlaylists()
  return success(playlists)
}

export const addFavoritePlaylist = (playlist: Playlist): Result => {
  localStorageService.addFavoritePlaylist(playlist)
  return success()
}

export const removeFavoritePlaylist = (playlistId: string): Result => {
  localStorageService.removeFavoritePlaylist(playlistId)
  return success()
}

export const toggleFavoritePlaylist = (playlist: Playlist): Result<boolean> => {
  const isAdded = localStorageService.toggleFavoritePlaylist(playlist)
  return success(isAdded)
}

export const isFavoritePlaylist = (playlistId: string): boolean => {
  return localStorageService.isFavoritePlaylist(playlistId)
}

export const getFavoriteArtists = (): Result<Artist[]> => {
  const artists = localStorageService.getFavoriteArtists()
  return success(artists)
}

export const addFavoriteArtist = (artist: Artist): Result => {
  localStorageService.addFavoriteArtist(artist)
  return success()
}

export const removeFavoriteArtist = (artistId: string): Result => {
  localStorageService.removeFavoriteArtist(artistId)
  return success()
}

export const toggleFavoriteArtist = (artist: Artist): Result<boolean> => {
  const isAdded = localStorageService.toggleFavoriteArtist(artist)
  return success(isAdded)
}

export const isFavoriteArtist = (artistId: string): boolean => {
  return localStorageService.isFavoriteArtist(artistId)
}

export const getRecentPlayed = (): Result<Song[]> => {
  const songs = localStorageService.getRecentPlayed()
  return success(songs)
}

export const addRecentPlayed = (song: Song): Result => {
  localStorageService.addRecentPlayed(song)
  return success()
}

export const clearRecentPlayed = (): Result => {
  localStorageService.clearRecentPlayed()
  return success()
}

export const getSettings = () => {
  return localStorageService.getSettings()
}

export const updateSettings = (settings: Parameters<typeof localStorageService.updateSettings>[0]) => {
  return localStorageService.updateSettings(settings)
}

export const exportUserData = (): string => {
  return localStorageService.exportData()
}

export const importUserData = (jsonString: string): Result => {
  const success = localStorageService.importData(jsonString)
  if (success) {
    return { code: 0, message: '导入成功' }
  }
  return error('导入失败，请检查数据格式')
}

export const clearAllData = (): Result => {
  localStorageService.clearAllData()
  return success()
}

export const setMusicSource = (source: MusicSource) => {
  musicService.setSource(source)
}

export const getMusicSource = (): MusicSource => {
  return musicService.getSource()
}
