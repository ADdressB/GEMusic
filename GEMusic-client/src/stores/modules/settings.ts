import { defineStore } from 'pinia'
import piniaPersistConfig from '@/stores/helper/persist'
import localStorageService from '@/services/localStorageService'
import type { UserSettings } from '@/services/localStorageService'
import type { MusicSource } from '@/services/musicService'

export const useSettingsStore = defineStore('SettingsStore', {
  state: (): UserSettings => ({
    theme: 'light',
    musicSource: 'all',
    defaultQuality: 'high',
    playMode: 'order',
    volume: 50,
  }),
  actions: {
    init() {
      const settings = localStorageService.getSettings()
      this.theme = settings.theme
      this.musicSource = settings.musicSource
      this.defaultQuality = settings.defaultQuality
      this.playMode = settings.playMode
      this.volume = settings.volume
    },
    
    setTheme(theme: 'light' | 'dark' | 'auto') {
      this.theme = theme
      localStorageService.updateSettings({ theme })
    },
    
    setMusicSource(source: MusicSource | 'all') {
      this.musicSource = source
      localStorageService.updateSettings({ musicSource: source })
    },
    
    setDefaultQuality(quality: 'standard' | 'high' | 'lossless') {
      this.defaultQuality = quality
      localStorageService.updateSettings({ defaultQuality: quality })
    },
    
    setPlayMode(mode: 'order' | 'loop' | 'single' | 'shuffle') {
      this.playMode = mode
      localStorageService.updateSettings({ playMode: mode })
    },
    
    setVolume(volume: number) {
      this.volume = volume
      localStorageService.updateSettings({ volume })
    },
    
    resetSettings() {
      const defaults = localStorageService.resetSettings()
      this.theme = defaults.theme
      this.musicSource = defaults.musicSource
      this.defaultQuality = defaults.defaultQuality
      this.playMode = defaults.playMode
      this.volume = defaults.volume
    },
  },
  persist: piniaPersistConfig('SettingsStore'),
})
