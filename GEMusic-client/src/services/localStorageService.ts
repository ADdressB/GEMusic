import type { Song, Playlist, Artist } from './musicService'

const STORAGE_KEYS = {
  FAVORITE_SONGS: 'gemusic_favorite_songs',
  FAVORITE_PLAYLISTS: 'gemusic_favorite_playlists',
  FAVORITE_ARTISTS: 'gemusic_favorite_artists',
  RECENT_PLAYED: 'gemusic_recent_played',
  USER_SETTINGS: 'gemusic_user_settings',
}

interface UserSettings {
  theme: 'light' | 'dark' | 'auto'
  musicSource: 'netease' | 'qq' | 'kugou' | 'all'
  defaultQuality: 'standard' | 'high' | 'lossless'
  playMode: 'order' | 'loop' | 'single' | 'shuffle'
  volume: number
}

const defaultSettings: UserSettings = {
  theme: 'light',
  musicSource: 'all',
  defaultQuality: 'high',
  playMode: 'order',
  volume: 50,
}

class LocalStorageService {
  private getFromStorage<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key)
      return data ? JSON.parse(data) : defaultValue
    } catch {
      return defaultValue
    }
  }

  private saveToStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('保存到本地存储失败:', error)
    }
  }

  private removeFromStorage(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('从本地存储删除失败:', error)
    }
  }

  getFavoriteSongs(): Song[] {
    return this.getFromStorage<Song[]>(STORAGE_KEYS.FAVORITE_SONGS, [])
  }

  addFavoriteSong(song: Song): void {
    const favorites = this.getFavoriteSongs()
    if (!favorites.find((s) => s.id === song.id)) {
      favorites.unshift(song)
      this.saveToStorage(STORAGE_KEYS.FAVORITE_SONGS, favorites)
    }
  }

  removeFavoriteSong(songId: string): void {
    const favorites = this.getFavoriteSongs()
    const filtered = favorites.filter((s) => s.id !== songId)
    this.saveToStorage(STORAGE_KEYS.FAVORITE_SONGS, filtered)
  }

  isFavoriteSong(songId: string): boolean {
    const favorites = this.getFavoriteSongs()
    return favorites.some((s) => s.id === songId)
  }

  toggleFavoriteSong(song: Song): boolean {
    if (this.isFavoriteSong(song.id)) {
      this.removeFavoriteSong(song.id)
      return false
    } else {
      this.addFavoriteSong(song)
      return true
    }
  }

  getFavoritePlaylists(): Playlist[] {
    return this.getFromStorage<Playlist[]>(STORAGE_KEYS.FAVORITE_PLAYLISTS, [])
  }

  addFavoritePlaylist(playlist: Playlist): void {
    const favorites = this.getFavoritePlaylists()
    if (!favorites.find((p) => p.id === playlist.id)) {
      favorites.unshift(playlist)
      this.saveToStorage(STORAGE_KEYS.FAVORITE_PLAYLISTS, favorites)
    }
  }

  removeFavoritePlaylist(playlistId: string): void {
    const favorites = this.getFavoritePlaylists()
    const filtered = favorites.filter((p) => p.id !== playlistId)
    this.saveToStorage(STORAGE_KEYS.FAVORITE_PLAYLISTS, filtered)
  }

  isFavoritePlaylist(playlistId: string): boolean {
    const favorites = this.getFavoritePlaylists()
    return favorites.some((p) => p.id === playlistId)
  }

  toggleFavoritePlaylist(playlist: Playlist): boolean {
    if (this.isFavoritePlaylist(playlist.id)) {
      this.removeFavoritePlaylist(playlist.id)
      return false
    } else {
      this.addFavoritePlaylist(playlist)
      return true
    }
  }

  getFavoriteArtists(): Artist[] {
    return this.getFromStorage<Artist[]>(STORAGE_KEYS.FAVORITE_ARTISTS, [])
  }

  addFavoriteArtist(artist: Artist): void {
    const favorites = this.getFavoriteArtists()
    if (!favorites.find((a) => a.id === artist.id)) {
      favorites.unshift(artist)
      this.saveToStorage(STORAGE_KEYS.FAVORITE_ARTISTS, favorites)
    }
  }

  removeFavoriteArtist(artistId: string): void {
    const favorites = this.getFavoriteArtists()
    const filtered = favorites.filter((a) => a.id !== artistId)
    this.saveToStorage(STORAGE_KEYS.FAVORITE_ARTISTS, filtered)
  }

  isFavoriteArtist(artistId: string): boolean {
    const favorites = this.getFavoriteArtists()
    return favorites.some((a) => a.id === artistId)
  }

  toggleFavoriteArtist(artist: Artist): boolean {
    if (this.isFavoriteArtist(artist.id)) {
      this.removeFavoriteArtist(artist.id)
      return false
    } else {
      this.addFavoriteArtist(artist)
      return true
    }
  }

  getRecentPlayed(): Song[] {
    return this.getFromStorage<Song[]>(STORAGE_KEYS.RECENT_PLAYED, [])
  }

  addRecentPlayed(song: Song, maxCount: number = 100): void {
    let recent = this.getRecentPlayed()
    recent = recent.filter((s) => s.id !== song.id)
    recent.unshift(song)
    if (recent.length > maxCount) {
      recent = recent.slice(0, maxCount)
    }
    this.saveToStorage(STORAGE_KEYS.RECENT_PLAYED, recent)
  }

  clearRecentPlayed(): void {
    this.removeFromStorage(STORAGE_KEYS.RECENT_PLAYED)
  }

  getSettings(): UserSettings {
    return this.getFromStorage<UserSettings>(STORAGE_KEYS.USER_SETTINGS, defaultSettings)
  }

  updateSettings(settings: Partial<UserSettings>): UserSettings {
    const current = this.getSettings()
    const updated = { ...current, ...settings }
    this.saveToStorage(STORAGE_KEYS.USER_SETTINGS, updated)
    return updated
  }

  resetSettings(): UserSettings {
    this.saveToStorage(STORAGE_KEYS.USER_SETTINGS, defaultSettings)
    return defaultSettings
  }

  clearAllData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      this.removeFromStorage(key)
    })
  }

  exportData(): string {
    const data = {
      favoriteSongs: this.getFavoriteSongs(),
      favoritePlaylists: this.getFavoritePlaylists(),
      favoriteArtists: this.getFavoriteArtists(),
      recentPlayed: this.getRecentPlayed(),
      settings: this.getSettings(),
      exportedAt: new Date().toISOString(),
    }
    return JSON.stringify(data, null, 2)
  }

  importData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString)
      
      if (data.favoriteSongs) {
        this.saveToStorage(STORAGE_KEYS.FAVORITE_SONGS, data.favoriteSongs)
      }
      if (data.favoritePlaylists) {
        this.saveToStorage(STORAGE_KEYS.FAVORITE_PLAYLISTS, data.favoritePlaylists)
      }
      if (data.favoriteArtists) {
        this.saveToStorage(STORAGE_KEYS.FAVORITE_ARTISTS, data.favoriteArtists)
      }
      if (data.recentPlayed) {
        this.saveToStorage(STORAGE_KEYS.RECENT_PLAYED, data.recentPlayed)
      }
      if (data.settings) {
        this.saveToStorage(STORAGE_KEYS.USER_SETTINGS, data.settings)
      }
      
      return true
    } catch (error) {
      console.error('导入数据失败:', error)
      return false
    }
  }
}

export const localStorageService = new LocalStorageService()
export type { UserSettings }
export default localStorageService
